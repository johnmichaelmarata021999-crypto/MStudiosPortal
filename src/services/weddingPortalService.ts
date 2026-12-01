import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  writeBatch,
} from 'firebase/firestore';
import { WeddingPortal } from '../types/portal';
import {
  DEFAULT_WEDDING_PORTAL_SLUG,
  INITIAL_ARELLANO_CABALLAR_PORTAL,
} from '../utils/defaults';
import { normalizeSlug, sanitizeWeddingPortalPayload } from '../utils/urlSafety';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from './firebase';

function mergeWeddingWithDefaults(
  slug: string,
  raw: Partial<WeddingPortal> | undefined
): WeddingPortal {
  const base =
    slug === DEFAULT_WEDDING_PORTAL_SLUG
      ? INITIAL_ARELLANO_CABALLAR_PORTAL
      : {
          ...INITIAL_ARELLANO_CABALLAR_PORTAL,
          slug,
          coupleName: slug
            .split('-')
            .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
            .join(' '),
          monogramText: '',
          links: [],
        };

  if (!raw) return base;

  return {
    ...base,
    ...raw,
    slug: normalizeSlug(raw.slug || slug),
    backdropImageUrl: raw.backdropImageUrl || '',
    theme: {
      ...base.theme,
      ...(raw.theme || {}),
    },
    links: Array.isArray(raw.links) ? raw.links : [],
    photos: Array.isArray(raw.photos) ? raw.photos : [],
  };
}

export function subscribePublishedWeddingPortal(
  rawSlug: string,
  onData: (portal: WeddingPortal | null, isFromDatabase: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const slug = normalizeSlug(rawSlug || DEFAULT_WEDDING_PORTAL_SLUG);

  if (!isFirebaseConfigured) {
    onData(
      slug === DEFAULT_WEDDING_PORTAL_SLUG ? INITIAL_ARELLANO_CABALLAR_PORTAL : null,
      false
    );
    return () => {};
  }

  const path = `wedding_portals/${slug}`;
  return onSnapshot(
    doc(db, 'wedding_portals', slug),
    (snap) => {
      if (!snap.exists()) {
        if (slug === DEFAULT_WEDDING_PORTAL_SLUG) {
          onData(INITIAL_ARELLANO_CABALLAR_PORTAL, false);
        } else {
          onData(null, false);
        }
      } else {
        onData(mergeWeddingWithDefaults(slug, snap.data() as Partial<WeddingPortal>), true);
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

export async function listAllWeddingPortalsAdmin(): Promise<WeddingPortal[]> {
  if (!isFirebaseConfigured) {
    return [INITIAL_ARELLANO_CABALLAR_PORTAL];
  }

  const bySlug = new Map<string, WeddingPortal>();
  bySlug.set(DEFAULT_WEDDING_PORTAL_SLUG, INITIAL_ARELLANO_CABALLAR_PORTAL);

  try {
    const pubSnap = await getDocs(collection(db, 'wedding_portals'));
    pubSnap.forEach((d) => {
      bySlug.set(d.id, mergeWeddingWithDefaults(d.id, d.data() as Partial<WeddingPortal>));
    });

    const draftSnap = await getDocs(collection(db, 'wedding_portals_drafts'));
    draftSnap.forEach((d) => {
      bySlug.set(d.id, mergeWeddingWithDefaults(d.id, d.data() as Partial<WeddingPortal>));
    });

    return Array.from(bySlug.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'wedding_portals_drafts');
  }
}

export async function getWeddingPortalDraft(rawSlug: string): Promise<{
  portal: WeddingPortal;
  hasDraftInDb: boolean;
  isPublishedInDb: boolean;
}> {
  const slug = normalizeSlug(rawSlug || DEFAULT_WEDDING_PORTAL_SLUG);
  if (!isFirebaseConfigured) {
    return {
      portal: mergeWeddingWithDefaults(slug, undefined),
      hasDraftInDb: false,
      isPublishedInDb: false,
    };
  }

  const draftPath = `wedding_portals_drafts/${slug}`;
  try {
    const [draftSnap, pubSnap] = await Promise.all([
      getDoc(doc(db, 'wedding_portals_drafts', slug)),
      getDoc(doc(db, 'wedding_portals', slug)),
    ]);

    if (draftSnap.exists()) {
      return {
        portal: mergeWeddingWithDefaults(slug, draftSnap.data() as Partial<WeddingPortal>),
        hasDraftInDb: true,
        isPublishedInDb: pubSnap.exists(),
      };
    }

    if (pubSnap.exists()) {
      return {
        portal: mergeWeddingWithDefaults(slug, pubSnap.data() as Partial<WeddingPortal>),
        hasDraftInDb: false,
        isPublishedInDb: true,
      };
    }

    return {
      portal: mergeWeddingWithDefaults(slug, undefined),
      hasDraftInDb: false,
      isPublishedInDb: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, draftPath);
  }
}

export async function saveWeddingPortalDraft(
  portal: WeddingPortal,
  adminUid: string
): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  const slug = normalizeSlug(portal.slug);
  const path = `wedding_portals_drafts/${slug}`;
  const payload = {
    ...sanitizeWeddingPortalPayload(portal, adminUid),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'wedding_portals_drafts', slug), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishWeddingPortal(
  portal: WeddingPortal,
  adminUid: string
): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  const slug = normalizeSlug(portal.slug);
  const path = `wedding_portals/${slug}`;
  const payload = {
    ...sanitizeWeddingPortalPayload({ ...portal, isPublished: true }, adminUid),
    isPublished: true,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'wedding_portals_drafts', slug), payload);
    batch.set(doc(db, 'wedding_portals', slug), payload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createClientWeddingPortal(
  input: {
    slug: string;
    coupleName: string;
    weddingDate: string;
    monogramText: string;
    welcomeMessage?: string;
  },
  adminUid: string
): Promise<WeddingPortal> {
  const cleanSlug = normalizeSlug(input.slug);
  const newPortal: WeddingPortal = {
    ...INITIAL_ARELLANO_CABALLAR_PORTAL,
    slug: cleanSlug,
    coupleName: input.coupleName.trim() || 'New Wedding Client',
    weddingDate: input.weddingDate.trim() || '12.03.26',
    monogramText: input.monogramText.trim() || 'M',
    welcomeMessage:
      input.welcomeMessage?.trim() ||
      INITIAL_ARELLANO_CABALLAR_PORTAL.welcomeMessage,
    isPublished: true,
    links: [],
  };

  await publishWeddingPortal(newPortal, adminUid);
  return newPortal;
}

export async function deleteClientWeddingPortal(rawSlug: string): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  const slug = normalizeSlug(rawSlug);
  const path = `wedding_portals/${slug}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'wedding_portals', slug));
    batch.delete(doc(db, 'wedding_portals_drafts', slug));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
