import { getDownloadURL, ref, uploadBytes, uploadBytesResumable } from 'firebase/storage';
import { auth, isFirebaseConfigured, storage } from './firebase';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
const FALLBACK_MAX_DATA_URL_LENGTH = 72000;

async function compressImageToDataUrl(
  file: File,
  maxDimension = 960,
  maxLength = FALLBACK_MAX_DATA_URL_LENGTH
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to read image file.'));
      el.src = objectUrl;
    });

    let width = img.naturalWidth || 800;
    let height = img.naturalHeight || 800;
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas compression unavailable.');

    const qualities = [0.8, 0.68, 0.54, 0.42];
    const dimensionScales = [1, 0.78, 0.6];

    for (const dimScale of dimensionScales) {
      canvas.width = Math.max(1, Math.round(width * dimScale));
      canvas.height = Math.max(1, Math.round(height * dimScale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const quality of qualities) {
        const webp = canvas.toDataURL('image/webp', quality);
        if (webp.startsWith('data:image/webp') && webp.length <= maxLength) {
          return webp;
        }
        const jpeg = canvas.toDataURL('image/jpeg', quality);
        if (jpeg.length <= maxLength) {
          return jpeg;
        }
      }
    }

    throw new Error('Image is too complex to compress cleanly. Try a smaller photo or paste an image URL.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function uploadImageViaServer(file: File): Promise<string> {
  const idToken = await auth.currentUser?.getIdToken().catch(() => undefined);
  const res = await fetch('/api/upload-portfolio-image', {
    method: 'POST',
    headers: {
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      'Content-Type': file.type || 'image/jpeg',
      'X-File-Name': file.name.replace(/[^\x20-\x7E]/g, '_') || 'photo.jpg',
    },
    body: file,
  });

  if (res.status === 404 || res.status === 405) {
    throw new Error('backend-unavailable');
  }

  let parsed: { url?: string; error?: string } | null = null;
  try {
    parsed = (await res.json()) as { url?: string; error?: string };
  } catch {
    parsed = null;
  }

  if (!res.ok || !parsed?.url) {
    throw new Error(parsed?.error || `Photo upload failed (${res.status}).`);
  }
  return parsed.url;
}

export async function uploadStudioImage(
  file: File,
  folder: 'portal' | 'portfolio' | `users/${string}`
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP, GIF) are permitted.');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image must be 10 MB or smaller.');
  }

  // 1. Prioritize permanent cloud storage via Firebase Storage
  if (isFirebaseConfigured) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storagePath = `${folder}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);

    try {
      await Promise.race([
        uploadBytes(storageRef, file, { contentType: file.type }),
        new Promise<never>((_, reject) =>
          window.setTimeout(() => reject(new Error('storage-timeout')), 8000)
        ),
      ]);
      return await getDownloadURL(storageRef);
    } catch {
      // If Firebase Storage bucket is not yet enabled in Firebase Console, fallback to server/inline
    }
  }

  // 2. Fallback to server upload if running in local/dev container
  if (folder === 'portfolio') {
    try {
      return await uploadImageViaServer(file);
    } catch (err) {
      if (!(err instanceof Error && err.message === 'backend-unavailable')) {
        throw err;
      }
    }
  }

  // 3. Fallback cleanly to high-fidelity compressed data URL
  return await compressImageToDataUrl(file);
}

export async function uploadPortfolioVideo(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const isMp4 = file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4');
  const isWebm = file.type === 'video/webm' || file.name.toLowerCase().endsWith('.webm');

  if (!isMp4 && !isWebm) {
    throw new Error('Please upload an MP4 or WebM video, or paste a YouTube / Vimeo link.');
  }
  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    throw new Error('Film file must be 50 MB or smaller. For longer films, paste a YouTube, Vimeo, or Google Drive link.');
  }

  const format: 'mp4' | 'webm' = isWebm ? 'webm' : 'mp4';
  onProgress?.(1);

  // 1. Try permanent cloud storage first via Firebase Storage
  if (isFirebaseConfigured) {
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
      const storageRef = ref(storage, `portfolio/films/${Date.now()}_${safeName}`);
      const uploadTask = uploadBytesResumable(storageRef, file, {
        contentType: file.type || `video/${format}`,
      });

      const downloadUrl = await new Promise<string>((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snap) => {
            if (snap.totalBytes > 0) {
              const pct = Math.min(
                99,
                Math.max(1, Math.round((snap.bytesTransferred / snap.totalBytes) * 100))
              );
              onProgress?.(pct);
            }
          },
          (err) => reject(err),
          async () => {
            try {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            } catch (urlErr) {
              reject(urlErr);
            }
          }
        );
      });
      onProgress?.(100);
      return downloadUrl;
    } catch {
      // Fallback to server endpoint if storage bucket is uninitialized
    }
  }

  // 2. Fallback to server endpoint if running (e.g. dev environment)
  const idToken = await auth.currentUser?.getIdToken().catch(() => undefined);
  try {
    const result = await new Promise<{ url: string }>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/upload-portfolio-video', true);
      xhr.timeout = 120000;

      if (idToken) {
        xhr.setRequestHeader('Authorization', `Bearer ${idToken}`);
      }
      xhr.setRequestHeader('Content-Type', file.type || `video/${format}`);
      xhr.setRequestHeader(
        'X-File-Name',
        file.name.replace(/[^\x20-\x7E]/g, '_') || `film.${format}`
      );

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const pct = Math.min(99, Math.max(1, Math.round((event.loaded / event.total) * 100)));
          onProgress?.(pct);
        }
      };

      xhr.onload = () => {
        let parsed: { url?: string; error?: string } | null = null;
        try {
          parsed = JSON.parse(xhr.responseText || '{}') as { url?: string; error?: string };
        } catch {
          parsed = null;
        }
        if (xhr.status >= 200 && xhr.status < 300 && parsed?.url) {
          onProgress?.(100);
          resolve({ url: parsed.url });
          return;
        }
        if (xhr.status === 404 || xhr.status === 405) {
          reject(new Error('backend-unavailable'));
          return;
        }
        reject(new Error(parsed?.error || `Film upload failed (${xhr.status}).`));
      };

      xhr.onerror = () => reject(new Error('backend-unavailable'));
      xhr.ontimeout = () =>
        reject(new Error('Film upload timed out. Try a smaller clip or paste a YouTube/Vimeo link.'));
      xhr.send(file);
    });
    return result.url;
  } catch (err) {
    if (err instanceof Error && err.message === 'backend-unavailable') {
      throw new Error(
        'Direct video uploads require activating Firebase Storage in your Firebase Console, or pasting a YouTube, Vimeo, or Google Drive link.'
      );
    }
    throw err;
  }
}
