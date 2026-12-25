import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { InquirySubmission, PortalState } from '../types/portal';
import { INITIAL_PORTAL_STATE } from '../utils/defaults';
import { savePublishedPortalCache, saveThemeCache } from '../utils/themes';
import { clampText, sanitizePortalPayload } from '../utils/urlSafety';
import { resolvePortfolioAssetUrl } from '../utils/portfolioMedia';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebase';

function mergeWithDefaults(raw: Partial<PortalState> | undefined): PortalState {
  if (!raw) return INITIAL_PORTAL_STATE;
  const mergedAppearance = {
    ...INITIAL_PORTAL_STATE.appearance,
    ...(raw.appearance || {}),
  };

  const rawPortfolio = Array.isArray(raw.portfolio) ? raw.portfolio : INITIAL_PORTAL_STATE.portfolio;
  const normalizedPortfolio = rawPortfolio.map((item) => {
    const normalizedPhotos = Array.isArray(item.photos)
      ? item.photos.map((p) => resolvePortfolioAssetUrl(p)).filter(Boolean)
      : undefined;
    const normalizedImageUrl = resolvePortfolioAssetUrl(item.imageUrl);
    return {
      ...item,
      imageUrl: normalizedImageUrl || item.imageUrl,
      ...(normalizedPhotos && normalizedPhotos.length > 0 ? { photos: normalizedPhotos } : {}),
      visible: item.visible !== false,
    };
  });

  return {
    ...INITIAL_PORTAL_STATE,
    ...raw,
    appearance: mergedAppearance,
    links: Array.isArray(raw.links) && raw.links.length > 0 ? raw.links : INITIAL_PORTAL_STATE.links,
    socials: Array.isArray(raw.socials) && raw.socials.length > 0 ? raw.socials : INITIAL_PORTAL_STATE.socials,
    services: Array.isArray(raw.services) && raw.services.length > 0 ? raw.services : INITIAL_PORTAL_STATE.services,
    promotions: Array.isArray(raw.promotions) ? raw.promotions : INITIAL_PORTAL_STATE.promotions,
    portfolio: normalizedPortfolio,
    reviews: Array.isArray(raw.reviews)
      ? raw.reviews.map((rev) => ({ ...rev, visible: rev.visible !== false }))
      : INITIAL_PORTAL_STATE.reviews,
  };
}

export async function getPublishedPortal(): Promise<{
  state: PortalState;
  isPublishedInDb: boolean;
}> {
  if (!isFirebaseConfigured) {
    return { state: INITIAL_PORTAL_STATE, isPublishedInDb: false };
  }
  const path = 'portal_states/published';
  try {
    const snap = await getDoc(doc(db, 'portal_states', 'published'));
    if (!snap.exists()) {
      return { state: INITIAL_PORTAL_STATE, isPublishedInDb: false };
    }
    const merged = mergeWithDefaults(snap.data() as Partial<PortalState>);
    savePublishedPortalCache(merged);
    saveThemeCache({ themeId: merged.appearance.themeId });
    return {
      state: merged,
      isPublishedInDb: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribePublishedPortal(
  onData: (state: PortalState, isPublishedInDb: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured) {
    onData(INITIAL_PORTAL_STATE, false);
    return () => {};
  }
  const path = 'portal_states/published';
  return onSnapshot(
    doc(db, 'portal_states', 'published'),
    (snap) => {
      if (!snap.exists()) {
        onData(INITIAL_PORTAL_STATE, false);
      } else {
        const merged = mergeWithDefaults(snap.data() as Partial<PortalState>);
        savePublishedPortalCache(merged);
        saveThemeCache({ themeId: merged.appearance.themeId });
        onData(merged, true);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function getDraftPortal(): Promise<{
  state: PortalState;
  hasDraftInDb: boolean;
  isPublishedInDb: boolean;
}> {
  if (!isFirebaseConfigured) {
    return { state: INITIAL_PORTAL_STATE, hasDraftInDb: false, isPublishedInDb: false };
  }
  const draftPath = 'portal_states/draft';
  try {
    const [draftSnap, pubSnap] = await Promise.all([
      getDoc(doc(db, 'portal_states', 'draft')),
      getDoc(doc(db, 'portal_states', 'published')),
    ]);
    if (draftSnap.exists()) {
      return {
        state: mergeWithDefaults(draftSnap.data() as Partial<PortalState>),
        hasDraftInDb: true,
        isPublishedInDb: pubSnap.exists(),
      };
    }
    if (pubSnap.exists()) {
      return {
        state: mergeWithDefaults(pubSnap.data() as Partial<PortalState>),
        hasDraftInDb: false,
        isPublishedInDb: true,
      };
    }
    return { state: INITIAL_PORTAL_STATE, hasDraftInDb: false, isPublishedInDb: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, draftPath);
  }
}

export async function saveDraftPortal(state: PortalState, adminUid: string): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  const path = 'portal_states/draft';
  const payload = {
    ...sanitizePortalPayload(state, adminUid),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'portal_states', 'draft'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishPortalChanges(state: PortalState, adminUid: string): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  const path = 'portal_states/published';
  const payload = {
    ...sanitizePortalPayload(state, adminUid),
    updatedAt: serverTimestamp(),
  };
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'portal_states', 'draft'), payload);
    batch.set(doc(db, 'portal_states', 'published'), payload);
    await batch.commit();
    const merged = mergeWithDefaults(state);
    savePublishedPortalCache(merged);
    saveThemeCache({ themeId: merged.appearance.themeId });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitInquiry(input: {
  name: string;
  email: string;
  serviceType: string;
  preferredDate: string;
  message: string;
}): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  const id = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      name: clampText(input.name.trim(), 100),
      email: clampText(input.email.trim(), 200),
      serviceType: clampText(input.serviceType.trim(), 100),
      preferredDate: clampText(input.preferredDate.trim(), 40),
      message: clampText(input.message.trim(), 1000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listInquiries(): Promise<InquirySubmission[]> {
  if (!isFirebaseConfigured) return [];
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<InquirySubmission, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: 'new' | 'reviewed' | 'archived'
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
