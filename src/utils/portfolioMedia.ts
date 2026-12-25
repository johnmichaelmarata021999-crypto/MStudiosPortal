import { PortfolioItem } from '../types/portal';
import { sanitizeExternalUrl } from './urlSafety';

export interface ParsedFilmSource {
  kind: 'video' | 'iframe' | 'external';
  src: string;
  platform: 'YouTube' | 'Vimeo' | 'Google Drive' | 'Facebook' | 'TikTok' | 'Streamable' | 'Direct Video' | 'Video Link';
  previewThumb?: string;
  aspect?: 'video' | 'vertical';
  originalUrl?: string;
}

export const MAX_ALBUM_PHOTOS = 15;

export function getPortfolioMediaType(item: PortfolioItem): 'photo' | 'film' {
  if (item.mediaType === 'film') return 'film';
  if (item.mediaType === 'photo') return 'photo';
  if (item.videoUrl && !item.imageUrl && (!item.photos || item.photos.length === 0)) {
    return 'film';
  }
  return 'photo';
}

export function getAlbumPhotos(item: PortfolioItem): string[] {
  const list = Array.isArray(item.photos)
    ? item.photos.map((u) => resolvePortfolioAssetUrl((u || '').trim())).filter(Boolean)
    : [];
  const cover = resolvePortfolioAssetUrl((item.imageUrl || '').trim());
  if (list.length > 0) {
    return list.slice(0, MAX_ALBUM_PHOTOS);
  }
  return cover ? [cover] : [];
}

export function hasPortfolioMedia(item: PortfolioItem): boolean {
  const type = getPortfolioMediaType(item);
  if (type === 'film') {
    return Boolean((item.videoUrl || '').trim() || (item.imageUrl || '').trim());
  }
  return getAlbumPhotos(item).length > 0;
}

function extractYouTubeId(url: URL): { id: string; isShorts: boolean } | null {
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  if (host === 'youtu.be') {
    const seg = url.pathname.split('/').filter(Boolean)[0];
    return seg ? { id: seg, isShorts: false } : null;
  }
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    const v = url.searchParams.get('v');
    if (v) return { id: v, isShorts: false };
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'shorts' && parts[1]) {
      return { id: parts[1], isShorts: true };
    }
    if ((parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
      return { id: parts[1], isShorts: false };
    }
  }
  return null;
}

function extractVimeoId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = url.pathname.match(/\/(?:video\/|channels\/[^/]+\/)?(\d+)/);
    return match?.[1] || null;
  }
  return null;
}

function extractGoogleDriveId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  if (host !== 'drive.google.com') return null;
  const fileMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
  if (fileMatch?.[1]) return fileMatch[1];
  return url.searchParams.get('id');
}

function isFacebookVideoUrl(url: URL): boolean {
  const host = url.hostname.replace(/^www\.|^m\.|^web\./, '').toLowerCase();
  return host === 'facebook.com' || host === 'fb.watch';
}

function extractTikTokId(url: URL): string | null {
  const host = url.hostname.replace(/^www\.|^m\./, '').toLowerCase();
  if (host !== 'tiktok.com') return null;
  const match = url.pathname.match(/\/video\/(\d+)/);
  return match?.[1] || null;
}

function extractStreamableId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  if (host !== 'streamable.com') return null;
  const parts = url.pathname.split('/').filter(Boolean);
  const seg = parts[0] === 'e' ? parts[1] : parts[0];
  return seg || null;
}

export function parseFilmSource(rawUrl?: string): ParsedFilmSource | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/')) {
    return { kind: 'video', src: trimmed, platform: 'Direct Video', originalUrl: trimmed };
  }

  const safe = sanitizeExternalUrl(trimmed);
  if (safe === '#') return null;

  try {
    const parsed = new URL(safe);
    const yt = extractYouTubeId(parsed);
    if (yt) {
      return {
        kind: 'iframe',
        src: `https://www.youtube.com/embed/${encodeURIComponent(yt.id)}?rel=0&autoplay=1&playsinline=1`,
        platform: 'YouTube',
        previewThumb: `https://img.youtube.com/vi/${encodeURIComponent(yt.id)}/hqdefault.jpg`,
        aspect: yt.isShorts ? 'vertical' : 'video',
        originalUrl: safe,
      };
    }

    const vimeoId = extractVimeoId(parsed);
    if (vimeoId) {
      return {
        kind: 'iframe',
        src: `https://player.vimeo.com/video/${encodeURIComponent(vimeoId)}?autoplay=1`,
        platform: 'Vimeo',
        aspect: 'video',
        originalUrl: safe,
      };
    }

    const driveId = extractGoogleDriveId(parsed);
    if (driveId) {
      return {
        kind: 'iframe',
        src: `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview`,
        platform: 'Google Drive',
        aspect: 'video',
        originalUrl: safe,
      };
    }

    const tiktokId = extractTikTokId(parsed);
    if (tiktokId) {
      return {
        kind: 'iframe',
        src: `https://www.tiktok.com/embed/v2/${encodeURIComponent(tiktokId)}`,
        platform: 'TikTok',
        aspect: 'vertical',
        originalUrl: safe,
      };
    }

    const streamableId = extractStreamableId(parsed);
    if (streamableId) {
      return {
        kind: 'iframe',
        src: `https://streamable.com/e/${encodeURIComponent(streamableId)}?autoplay=1`,
        platform: 'Streamable',
        aspect: 'video',
        originalUrl: safe,
      };
    }

    if (isFacebookVideoUrl(parsed)) {
      return {
        kind: 'iframe',
        src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(safe)}&show_text=false&autoplay=true`,
        platform: 'Facebook',
        aspect: parsed.pathname.includes('/reel/') ? 'vertical' : 'video',
        originalUrl: safe,
      };
    }

    const lowerPath = parsed.pathname.toLowerCase();
    if (
      lowerPath.endsWith('.mp4') ||
      lowerPath.endsWith('.webm') ||
      lowerPath.endsWith('.mov') ||
      lowerPath.endsWith('.m4v') ||
      parsed.hostname.includes('firebasestorage.googleapis.com')
    ) {
      return { kind: 'video', src: safe, platform: 'Direct Video', originalUrl: safe };
    }

    return { kind: 'external', src: safe, platform: 'Video Link', originalUrl: safe };
  } catch {
    return { kind: 'video', src: safe, platform: 'Direct Video', originalUrl: safe };
  }
}

export function extractYouTubeIdString(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const safe = sanitizeExternalUrl(rawUrl);
    if (!safe || safe === '#') return null;
    const parsed = new URL(safe);
    const yt = extractYouTubeId(parsed);
    return yt?.id || null;
  } catch {
    return null;
  }
}

export function getYouTubeThumbnailUrl(
  rawUrl?: string,
  quality: 'maxres' | 'hq' = 'maxres'
): string | null {
  const id = extractYouTubeIdString(rawUrl);
  if (!id) return null;
  const fileName = quality === 'maxres' ? 'maxresdefault.jpg' : 'hqdefault.jpg';
  return `https://img.youtube.com/vi/${encodeURIComponent(id)}/${fileName}`;
}

export function resolvePortfolioAssetUrl(url?: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  // Normalize legacy container-local /uploads/portfolio/ to permanent static /assets/portfolio/
  if (trimmed.startsWith('/uploads/portfolio/')) {
    return trimmed.replace(/^\/uploads\/portfolio\//, '/assets/portfolio/');
  }
  return trimmed;
}

export function getPortfolioThumbnailUrl(item: PortfolioItem): string {
  const isFilm = getPortfolioMediaType(item) === 'film';
  const cover = resolvePortfolioAssetUrl(item.imageUrl);

  if (isFilm) {
    const ytThumb = getYouTubeThumbnailUrl(item.videoUrl, 'maxres');
    // If cover is set to a permanent cloud URL or valid static asset, use it; otherwise use YouTube CDN thumbnail
    if (cover && !cover.includes('/uploads/')) {
      return cover;
    }
    if (ytThumb) return ytThumb;
    const parsed = parseFilmSource(item.videoUrl);
    if (parsed?.previewThumb) return parsed.previewThumb;
    return cover || '';
  }

  if (cover) return cover;
  const album = getAlbumPhotos(item);
  return resolvePortfolioAssetUrl(album[0]) || '';
}

export function isGenericPortfolioTitle(title?: string): boolean {
  const normalized = (title || '').trim().toLowerCase();
  return (
    !normalized ||
    normalized === 'untitled photograph' ||
    normalized === 'untitled film' ||
    normalized === 'untitled video' ||
    normalized === 'untitled'
  );
}
