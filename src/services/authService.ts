import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { AdminRecord, UserProfile, UserRole } from '../types/portal';
import { BOOTSTRAPPED_ADMIN_EMAILS } from '../utils/defaults';
import { clampText } from '../utils/urlSafety';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebase';

function assertFirebaseReady() {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured. Please verify firebase-applet-config.json.');
  }
}

export function isBootstrappedOwnerUser(user: User | null): boolean {
  const email = user?.email?.toLowerCase();
  return Boolean(
    user &&
      user.emailVerified &&
      email &&
      BOOTSTRAPPED_ADMIN_EMAILS.some((adminEmail) => adminEmail.toLowerCase() === email)
  );
}

export async function signInWithEmail(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<User> {
  assertFirebaseReady();
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function registerWithEmail(
  fullName: string,
  email: string,
  password: string
): Promise<User> {
  assertFirebaseReady();
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = clampText(fullName.trim(), 100) || 'M Studios Member';
  await updateProfile(credential.user, { displayName: cleanName });
  await sendEmailVerification(credential.user);
  return credential.user;
}

export async function signInWithGoogle(rememberMe = true): Promise<User> {
  assertFirebaseReady();
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(auth, provider);
  return credential.user;
}

export async function resetPassword(email: string): Promise<void> {
  assertFirebaseReady();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerificationEmail(): Promise<void> {
  assertFirebaseReady();
  if (!auth.currentUser) {
    throw new Error('No authenticated user found.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function logoutUser(): Promise<void> {
  assertFirebaseReady();
  await signOut(auth);
}

export async function resolveAdminStatus(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified || !isFirebaseConfigured) return false;
  if (isBootstrappedOwnerUser(user)) return true;
  const adminDocPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureUserProfileDocument(user: User): Promise<UserProfile | null> {
  if (!isFirebaseConfigured) return null;
  const isOwnerAdmin = isBootstrappedOwnerUser(user);
  const isRegistryAdmin = await resolveAdminStatus(user);
  const effectiveRole: UserRole = isOwnerAdmin || isRegistryAdmin ? 'administrator' : 'client';

  // Firestore security rules require verified email for profile writes
  if (!user.emailVerified) {
    return {
      uid: user.uid,
      displayName: user.displayName || user.email?.split('@')[0] || 'Studio User',
      email: user.email || '',
      photoURL: user.photoURL || '',
      role: 'client',
    };
  }

  const userPath = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existing = snap.data() as UserProfile;
      return {
        ...existing,
        role: effectiveRole,
      };
    }

    const payload = {
      uid: user.uid,
      displayName: clampText(user.displayName || user.email?.split('@')[0] || 'Studio User', 100),
      email: clampText(user.email || '', 200),
      photoURL: clampText(user.photoURL || '', 1000),
      role: effectiveRole,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      uid: payload.uid,
      displayName: payload.displayName,
      email: payload.email,
      photoURL: payload.photoURL,
      role: effectiveRole,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateUserAccountProfile(
  uid: string,
  updates: { displayName: string; photoURL: string }
): Promise<void> {
  assertFirebaseReady();
  if (!auth.currentUser) throw new Error('You must be signed in.');
  const cleanName = clampText(updates.displayName.trim(), 100);
  const cleanPhoto = clampText(updates.photoURL.trim(), 1000);
  if (!cleanName) throw new Error('Display name is required.');

  await updateProfile(auth.currentUser, {
    displayName: cleanName,
    photoURL: cleanPhoto || null,
  });

  if (auth.currentUser.emailVerified) {
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), {
        displayName: cleanName,
        photoURL: cleanPhoto,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function updateUserAccountPassword(newPassword: string): Promise<void> {
  assertFirebaseReady();
  if (!auth.currentUser) throw new Error('You must be signed in.');
  await updatePassword(auth.currentUser, newPassword);
}

export async function listRegisteredUsers(): Promise<UserProfile[]> {
  assertFirebaseReady();
  const path = 'users';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAdminRecords(): Promise<AdminRecord[]> {
  assertFirebaseReady();
  const path = 'admins';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => d.data() as AdminRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function grantAdminRole(targetUid: string, targetEmail: string): Promise<void> {
  assertFirebaseReady();
  if (!auth.currentUser) throw new Error('Not authenticated.');
  const adminPath = `admins/${targetUid}`;
  try {
    await setDoc(doc(db, 'admins', targetUid), {
      uid: targetUid,
      email: clampText(targetEmail, 200),
      grantedBy: auth.currentUser.uid,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', targetUid), {
      role: 'administrator',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, adminPath);
  }
}

export async function revokeAdminRole(targetUid: string): Promise<void> {
  assertFirebaseReady();
  const adminPath = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
    await updateDoc(doc(db, 'users', targetUid), {
      role: 'client',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, adminPath);
  }
}
