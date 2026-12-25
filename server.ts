import fs from 'fs';
import path from 'path';
import express, { type Request, type Response } from 'express';

interface AppletFirebaseConfig {
  apiKey?: string;
  projectId?: string;
  firestoreDatabaseId?: string;
}

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'mstudiosdofficial@gmail.com',
  'johnmichaelmarata021999@gmail.com',
]);

const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
const UPLOADS_ROOT = path.resolve(process.cwd(), 'public', 'uploads');
const BOOTLOADER_UPLOAD_DIR = path.join(UPLOADS_ROOT, 'bootloader');

function loadFirebaseConfig(): AppletFirebaseConfig {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const raw = fs.readFileSync(configPath, 'utf-8');
      return JSON.parse(raw) as AppletFirebaseConfig;
    }
  } catch (err) {
    console.error('Failed to read firebase-applet-config.json:', err);
  }
  return {};
}

async function verifyAdminBearerToken(
  authHeader: string | undefined
): Promise<{ ok: true; uid: string; email: string } | { ok: false; status: number; message: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, message: 'Missing administrator authorization token.' };
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return { ok: false, status: 401, message: 'Empty authorization token.' };
  }

  const cfg = loadFirebaseConfig();
  const apiKey = process.env.VITE_FIREBASE_API_KEY || cfg.apiKey;
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID || cfg.projectId;
  const databaseId = cfg.firestoreDatabaseId || '(default)';

  if (!apiKey || !projectId) {
    return { ok: false, status: 500, message: 'Firebase authentication is not configured on the server.' };
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!lookupRes.ok) {
      return { ok: false, status: 401, message: 'Invalid or expired administrator session. Please sign in again.' };
    }

    const lookupData = (await lookupRes.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };

    const user = lookupData.users?.[0];
    if (!user?.localId || !user.email || user.emailVerified !== true) {
      return { ok: false, status: 403, message: 'Verified administrator account required.' };
    }

    const normalizedEmail = user.email.toLowerCase();
    if (BOOTSTRAPPED_ADMIN_EMAILS.has(normalizedEmail)) {
      return { ok: true, uid: user.localId, email: normalizedEmail };
    }

    // Check delegated admin record in Firestore /admins/{uid} using the caller's token
    const adminDocRes = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/admins/${encodeURIComponent(user.localId)}`,
      {
        headers: { Authorization: `Bearer ${idToken}` },
      }
    );

    if (adminDocRes.ok) {
      return { ok: true, uid: user.localId, email: normalizedEmail };
    }

    return { ok: false, status: 403, message: 'Administrator privileges are required to upload bootloader media.' };
  } catch (err) {
    console.error('Admin token verification error:', err);
    return { ok: false, status: 502, message: 'Could not verify administrator session.' };
  }
}

function detectFormatFromContentAndBytes(
  contentType: string,
  fileName: string,
  buffer: Buffer
): 'mp4' | 'webm' | 'gif' | null {
  const lowerType = (contentType || '').toLowerCase();
  const lowerName = (fileName || '').toLowerCase();

  // Check magic bytes when available
  const isGifBytes =
    buffer.length >= 6 &&
    (buffer.subarray(0, 6).toString('ascii') === 'GIF87a' ||
      buffer.subarray(0, 6).toString('ascii') === 'GIF89a');
  const isWebmBytes =
    buffer.length >= 4 &&
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3;
  const isMp4Bytes =
    buffer.length >= 12 &&
    buffer.subarray(4, 8).toString('ascii') === 'ftyp';

  if (isGifBytes) return 'gif';
  if (isWebmBytes) return 'webm';
  if (isMp4Bytes) return 'mp4';

  if (lowerType.includes('image/gif') || lowerName.endsWith('.gif')) return 'gif';
  if (lowerType.includes('video/webm') || lowerName.endsWith('.webm')) return 'webm';
  if (lowerType.includes('video/mp4') || lowerName.endsWith('.mp4')) return 'mp4';

  return null;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  fs.mkdirSync(BOOTLOADER_UPLOAD_DIR, { recursive: true });

  // Serve uploaded bootloader videos with byte-range support
  app.use(
    '/uploads',
    express.static(UPLOADS_ROOT, {
      acceptRanges: true,
      maxAge: '7d',
    })
  );

  // Fast direct bootloader video/GIF upload endpoint for verified admins
  app.post(
    '/api/upload-bootloader',
    express.raw({
      type: ['video/mp4', 'video/webm', 'image/gif', 'application/octet-stream'],
      limit: MAX_VIDEO_BYTES,
    }),
    async (req: Request, res: Response) => {
      const authCheck = await verifyAdminBearerToken(req.headers.authorization);
      if (!authCheck.ok) {
        res.status(authCheck.status).json({ error: authCheck.message });
        return;
      }

      const body = req.body;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        res.status(400).json({ error: 'Uploaded file is empty or invalid.' });
        return;
      }

      if (body.length > MAX_VIDEO_BYTES) {
        res.status(413).json({ error: 'Bootloader video must be 50 MB or smaller.' });
        return;
      }

      const rawName = String(req.headers['x-file-name'] || 'bootloader.mp4');
      const contentType = String(req.headers['content-type'] || '');
      const format = detectFormatFromContentAndBytes(contentType, rawName, body);

      if (!format) {
        res.status(400).json({ error: 'Only MP4, WebM, or GIF bootloader files are supported.' });
        return;
      }

      const baseName = path
        .basename(rawName, path.extname(rawName))
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 48) || 'bootloader';
      const fileName = `${Date.now()}_${baseName}.${format}`;
      const targetPath = path.join(BOOTLOADER_UPLOAD_DIR, fileName);

      try {
        await fs.promises.writeFile(targetPath, body);
        res.status(200).json({
          url: `/uploads/bootloader/${fileName}`,
          format,
          size: body.length,
        });
      } catch (err) {
        console.error('Failed to save bootloader video:', err);
        res.status(500).json({ error: 'Server failed to store uploaded video.' });
      }
    }
  );

  // Handle payload too large cleanly as JSON
  app.use((err: unknown, _req: Request, res: Response, next: (err?: unknown) => void) => {
    if (
      err &&
      typeof err === 'object' &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.too.large'
    ) {
      res.status(413).json({ error: 'Bootloader video must be 50 MB or smaller.' });
      return;
    }
    next(err);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use(['/uploads', '/assets'], (_req, res) => {
      res.status(404).end();
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`M Studios Portal server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
