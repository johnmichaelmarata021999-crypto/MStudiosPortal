import { getDownloadURL, ref, uploadBytes, uploadBytesResumable } from 'firebase/storage';
import { BootloaderFormat } from '../types/portal';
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

  if (isFirebaseConfigured) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storagePath = `${folder}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);

    try {
      await Promise.race([
        uploadBytes(storageRef, file, { contentType: file.type }),
        new Promise<never>((_, reject) =>
          window.setTimeout(() => reject(new Error('storage-timeout')), 6500)
        ),
      ]);
      return await getDownloadURL(storageRef);
    } catch {
      // Fallback cleanly to optimized inline image when Storage bucket is not yet enabled or rules block upload
    }
  }

  return await compressImageToDataUrl(file);
}

function uploadBootloaderViaServer(
  file: File,
  format: BootloaderFormat,
  idToken: string | undefined,
  onProgress?: (percent: number) => void
): Promise<{ url: string; format: BootloaderFormat }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload-bootloader', true);
    xhr.timeout = 90000;

    if (idToken) {
      xhr.setRequestHeader('Authorization', `Bearer ${idToken}`);
    }
    const contentType =
      file.type || (format === 'gif' ? 'image/gif' : `video/${format}`);
    xhr.setRequestHeader('Content-Type', contentType);
    xhr.setRequestHeader(
      'X-File-Name',
      file.name.replace(/[^\x20-\x7E]/g, '_') || `bootloader.${format}`
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(99, Math.max(1, Math.round((event.loaded / event.total) * 100)));
        onProgress?.(pct);
      }
    };

    xhr.onload = () => {
      let parsed: { url?: string; format?: BootloaderFormat; error?: string } | null = null;
      try {
        parsed = JSON.parse(xhr.responseText || '{}') as {
          url?: string;
          format?: BootloaderFormat;
          error?: string;
        };
      } catch {
        parsed = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && parsed?.url) {
        onProgress?.(100);
        resolve({ url: parsed.url, format: parsed.format || format });
        return;
      }

      if (xhr.status === 404 || xhr.status === 405) {
        reject(new Error('backend-unavailable'));
        return;
      }

      reject(
        new Error(
          parsed?.error || `Upload failed with status ${xhr.status}. Please try again.`
        )
      );
    };

    xhr.onerror = () => {
      reject(new Error('backend-unavailable'));
    };

    xhr.ontimeout = () => {
      reject(new Error('Video upload timed out. Try a smaller file or paste a direct video URL.'));
    };

    xhr.send(file);
  });
}

function uploadBootloaderViaFirebaseStorage(
  file: File,
  format: BootloaderFormat,
  onProgress?: (percent: number) => void
): Promise<{ url: string; format: BootloaderFormat }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storagePath = `portal/bootloader_${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || (format === 'gif' ? 'image/gif' : `video/${format}`),
    });

    let settled = false;
    let lastBytes = 0;

    // Abort quickly if Firebase Storage bucket is not provisioned or stalls with 0 bytes
    const stallTimer = window.setTimeout(() => {
      if (!settled && lastBytes === 0) {
        settled = true;
        task.cancel();
        reject(
          new Error(
            'Cloud storage upload stalled (Firebase Storage bucket may not be enabled). Please try again or paste a direct MP4/WebM URL.'
          )
        );
      }
    }, 5000);

    task.on(
      'state_changed',
      (snapshot) => {
        lastBytes = snapshot.bytesTransferred;
        if (snapshot.totalBytes > 0) {
          const pct = Math.min(
            99,
            Math.max(1, Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100))
          );
          onProgress?.(pct);
        }
      },
      (err) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(stallTimer);
        const msg = err instanceof Error ? err.message : String(err);
        reject(
          new Error(
            `Video upload failed (${msg}). Try a smaller file or paste a direct MP4/WebM URL below.`
          )
        );
      },
      async () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(stallTimer);
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          onProgress?.(100);
          resolve({ url, format });
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          reject(new Error(`Could not finalize video URL (${msg}).`));
        }
      }
    );
  });
}

export async function uploadBootloaderMedia(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ url: string; format: BootloaderFormat }> {
  const isMp4 = file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4');
  const isWebm = file.type === 'video/webm' || file.name.toLowerCase().endsWith('.webm');
  const isGif = file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');

  if (!isMp4 && !isWebm && !isGif) {
    throw new Error('Please upload an MP4 video, WebM video, or animated GIF.');
  }
  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    throw new Error('Bootloader video must be 50 MB or smaller.');
  }

  const format: BootloaderFormat = isWebm ? 'webm' : isGif ? 'gif' : 'mp4';
  onProgress?.(1);

  const idToken = await auth.currentUser?.getIdToken().catch(() => undefined);

  try {
    return await uploadBootloaderViaServer(file, format, idToken, onProgress);
  } catch (err) {
    if (
      err instanceof Error &&
      err.message === 'backend-unavailable' &&
      isFirebaseConfigured
    ) {
      return await uploadBootloaderViaFirebaseStorage(file, format, onProgress);
    }
    throw err;
  }
}
