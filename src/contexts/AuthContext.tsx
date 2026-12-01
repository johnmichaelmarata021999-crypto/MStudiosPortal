import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase';
import {
  ensureUserProfileDocument,
  isBootstrappedOwnerUser,
  resolveAdminStatus,
} from '../services/authService';
import { UserProfile } from '../types/portal';

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  isBootstrappedAdmin: boolean;
  authReady: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  userProfile: null,
  isAdmin: false,
  isBootstrappedAdmin: false,
  authReady: false,
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBootstrappedAdmin, setIsBootstrappedAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);

  const syncUser = useCallback(async (firebaseUser: User | null) => {
    setUser(firebaseUser);
    if (!firebaseUser) {
      setUserProfile(null);
      setIsAdmin(false);
      setIsBootstrappedAdmin(false);
      setAuthReady(true);
      return;
    }

    try {
      const ownerFlag = isBootstrappedOwnerUser(firebaseUser);
      const adminFlag = await resolveAdminStatus(firebaseUser);
      const profile = await ensureUserProfileDocument(firebaseUser);
      setIsBootstrappedAdmin(ownerFlag);
      setIsAdmin(adminFlag);
      setUserProfile(profile);
    } catch (err) {
      console.error('Failed to sync user profile:', err);
      setIsBootstrappedAdmin(isBootstrappedOwnerUser(firebaseUser));
      setIsAdmin(isBootstrappedOwnerUser(firebaseUser));
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      void syncUser(firebaseUser);
    });
    return () => unsub();
  }, [syncUser]);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await syncUser(auth.currentUser);
    }
  }, [syncUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isAdmin,
        isBootstrappedAdmin,
        authReady,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
