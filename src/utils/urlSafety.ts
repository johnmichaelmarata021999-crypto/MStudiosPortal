import { PortalState, WeddingLinkType, WeddingPortal } from '../types/portal';
import { CURRENT_BOOTLOADER_VERSION } from './defaults';

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

export function sanitizeExternalUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (SAFE_PROTOCOLS.has(parsed.protocol)) {
      return parsed.toString();
    }
    return '#';
  } catch {
    if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return '#';
  }
}

export function isValidHttpUrl(rawUrl: string): boolean {
  const sanitized = sanitizeExternalUrl(rawUrl);
  return sanitized.startsWith('https://') || sanitized.startsWith('http://');
}

export function isGoogleDriveUrl(rawUrl: string): boolean {
  const sanitized = sanitizeExternalUrl(rawUrl);
  if (!sanitized.startsWith('http')) return false;
  try {
    const parsed = new URL(sanitized);
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'drive.google.com' ||
      host.endsWith('.drive.google.com') ||
      host === 'docs.google.com' ||
      host === 'photos.google.com'
    );
  } catch {
    return false;
  }
}

export function detectWeddingLinkType(rawUrl: string): WeddingLinkType | null {
  const sanitized = sanitizeExternalUrl(rawUrl);
  if (!sanitized.startsWith('http')) return null;
  try {
    const host = new URL(sanitized).hostname.toLowerCase();
    if (
      host === 'drive.google.com' ||
      host.endsWith('.drive.google.com') ||
      host === 'docs.google.com' ||
      host === 'photos.google.com'
    ) {
      return 'google-drive';
    }
    if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.com' || host.endsWith('.fb.com') || host === 'fb.watch') {
      return 'facebook';
    }
    if (host === 'instagram.com' || host.endsWith('.instagram.com') || host === 'instagr.am') {
      return 'instagram';
    }
    if (host === 'tiktok.com' || host.endsWith('.tiktok.com') || host === 'vm.tiktok.com') {
      return 'tiktok';
    }
    return null;
  } catch {
    return null;
  }
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]{2,64}$/.test(slug);
}

export function clampText(value: string, maxLength: number): string {
  return (value ?? '').toString().slice(0, maxLength);
}

export function normalizeSlug(value: string): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned.length >= 2 ? cleaned : 'arellano-caballar';
}

export function sanitizeImageUrl(rawUrl: string, maxLength = 120000): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) {
    return clampText(trimmed, maxLength);
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= maxLength ? trimmed : '';
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return clampText(parsed.toString(), maxLength);
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeWeddingPortalPayload(
  portal: WeddingPortal,
  updatedByUid: string
) {
  const cleanSlug = normalizeSlug(portal.slug);
  const allowedPresets = new Set([
    'champagne-ivory',
    'warm-beige',
    'soft-cream',
    'noir-glass',
    'rose-blush',
    'sage-atelier',
  ]);
  const allowedButtonStyles = new Set(['glass', 'solid', 'outline', 'shadow']);
  const allowedTypography = new Set(['editorial-serif', 'modern-sans', 'classic-italic']);

  return {
    slug: cleanSlug,
    coupleName: clampText(portal.coupleName.trim() || 'Mr. and Mrs. Arellano Caballar', 120),
    weddingDate: clampText(portal.weddingDate.trim() || '12.03.26', 40),
    monogramText: clampText((portal.monogramText || '').trim(), 16),
    monogramImageUrl: sanitizeImageUrl(portal.monogramImageUrl || '', 120000),
    backdropImageUrl: sanitizeImageUrl(portal.backdropImageUrl || '', 120000),
    welcomeMessage: clampText((portal.welcomeMessage || '').trim(), 600),
    footerText: clampText((portal.footerText || 'Curated by M Studios').trim(), 160),
    isPublished: Boolean(portal.isPublished),
    theme: {
      preset: allowedPresets.has(portal.theme?.preset)
        ? portal.theme.preset
        : 'champagne-ivory',
      backgroundColor: clampText(portal.theme?.backgroundColor || '#F5EFE4', 24),
      accentColor: clampText(portal.theme?.accentColor || '#9E8057', 24),
      textColor: clampText(portal.theme?.textColor || '#36291F', 24),
      buttonStyle: allowedButtonStyles.has(portal.theme?.buttonStyle || '')
        ? portal.theme.buttonStyle
        : 'glass',
      typography: allowedTypography.has(portal.theme?.typography || '')
        ? portal.theme.typography
        : 'editorial-serif',
      cardOpacity: Math.min(95, Math.max(35, Number(portal.theme?.cardOpacity) || 76)),
      blurIntensity: Math.min(36, Math.max(0, Number(portal.theme?.blurIntensity) ?? 24)),
      borderRadius: Math.min(32, Math.max(8, Number(portal.theme?.borderRadius) || 24)),
      backdropOpacity: Math.min(60, Math.max(0, Number(portal.theme?.backdropOpacity) ?? 18)),
      backdropBlur: Math.min(48, Math.max(0, Number(portal.theme?.backdropBlur) ?? 28)),
      photoLayout: portal.theme?.photoLayout === 'carousel' ? 'carousel' : 'grid',
      showMonogram: portal.theme?.showMonogram !== false,
    },
    links: (portal.links || []).slice(0, 40).map((item, idx) => {
      const allowedLinkTypes = new Set<WeddingLinkType>([
        'google-drive',
        'website',
        'facebook',
        'instagram',
        'tiktok',
      ]);
      const safeType: WeddingLinkType = allowedLinkTypes.has(item.linkType)
        ? item.linkType
        : 'website';
      const fallbackIcon =
        safeType === 'google-drive'
          ? 'GoogleDrive'
          : safeType === 'facebook'
            ? 'Facebook'
            : safeType === 'instagram'
              ? 'Instagram'
              : safeType === 'tiktok'
                ? 'TikTok'
                : 'Globe';
      return {
        id: clampText(item.id || `wlink-${idx}`, 64),
        title: clampText((item.title || '').trim() || 'Untitled Link', 100),
        description: clampText((item.description || '').trim(), 180),
        url: clampText(sanitizeExternalUrl(item.url), 1000),
        linkType: safeType,
        icon: clampText(item.icon || fallbackIcon, 40),
        iconUrl: sanitizeImageUrl(item.iconUrl || '', 120000),
        featured: Boolean(item.featured),
        visible: Boolean(item.visible),
        order: idx,
      };
    }),
    photos: (portal.photos || [])
      .slice(0, 12)
      .map((item, idx) => ({
        id: clampText(item.id || `wphoto-${idx}`, 64),
        url: sanitizeImageUrl(item.url || '', 120000),
        caption: clampText((item.caption || '').trim(), 140),
        visible: item.visible !== false,
        order: idx,
      }))
      .filter((item) => Boolean(item.url)),
    updatedBy: updatedByUid,
  };
}

export function sanitizePortalPayload(state: PortalState, updatedByUid: string) {
  return {
    slug: normalizeSlug(state.slug),
    businessName: clampText(state.businessName.trim() || 'M STUDIOS PORTAL', 100),
    brandTitle: clampText(state.brandTitle.trim() || 'M Studios', 100),
    tagline: clampText(state.tagline.trim(), 160),
    bio: clampText(state.bio.trim(), 600),
    logoUrl: sanitizeImageUrl(state.logoUrl || '', 120000),
    profileImageUrl: sanitizeImageUrl(state.profileImageUrl || '', 120000),
    bannerUrl: sanitizeImageUrl(state.bannerUrl || '', 120000),
    locationText: clampText(state.locationText.trim(), 240),
    locationMapUrl: clampText(state.locationMapUrl.trim(), 1000),
    studioHours: clampText(state.studioHours.trim(), 160),
    appearance: {
      ...state.appearance,
      cardOpacity: Math.min(95, Math.max(30, Number(state.appearance.cardOpacity) || 74)),
      blurIntensity: Math.min(40, Math.max(0, Number(state.appearance.blurIntensity) || 20)),
      borderRadius: Math.min(32, Math.max(8, Number(state.appearance.borderRadius) || 22)),
      bootloaderEnabled: Boolean(state.appearance.bootloaderEnabled),
      bootloaderAsset: clampText((state.appearance.bootloaderAsset || '').trim(), 1000),
      bootloaderDurationMs: Math.min(20000, Math.max(800, Number(state.appearance.bootloaderDurationMs) || 10500)),
      bootloaderVersion: CURRENT_BOOTLOADER_VERSION,
      showWelcomeScreen: state.appearance.showWelcomeScreen !== false,
    },
    links: state.links.slice(0, 30).map((item, idx) => ({
      id: clampText(item.id || `link-${idx}`, 64),
      title: clampText(item.title, 100),
      url: clampText(sanitizeExternalUrl(item.url), 1000),
      description: clampText(item.description || '', 180),
      icon: clampText(item.icon || 'Link', 40),
      thumbnailUrl: clampText(item.thumbnailUrl || '', 1000),
      enabled: Boolean(item.enabled),
      style: item.style || 'standard-glass',
      featured: Boolean(item.featured),
      openInNewTab: Boolean(item.openInNewTab),
      actionType: item.actionType || 'external',
      order: idx,
    })),
    socials: state.socials.slice(0, 20).map((item, idx) => ({
      id: clampText(item.id || `soc-${idx}`, 64),
      platform: item.platform,
      label: clampText(item.label, 60),
      url: clampText(sanitizeExternalUrl(item.url), 1000),
      enabled: Boolean(item.enabled),
      order: idx,
    })),
    services: state.services.slice(0, 20).map((item, idx) => ({
      id: clampText(item.id || `srv-${idx}`, 64),
      title: clampText(item.title, 100),
      category: clampText(item.category, 60),
      description: clampText(item.description, 300),
      price: clampText(item.price, 60),
      thumbnailUrl: clampText(item.thumbnailUrl || '', 1000),
      inquiryUrl: clampText(sanitizeExternalUrl(item.inquiryUrl || '#contact'), 1000),
      bookingUrl: clampText(sanitizeExternalUrl(item.bookingUrl || '#book'), 1000),
      enabled: Boolean(item.enabled),
      order: idx,
    })),
    promotions: state.promotions.slice(0, 15).map((item, idx) => ({
      id: clampText(item.id || `promo-${idx}`, 64),
      title: clampText(item.title, 120),
      subtitle: clampText(item.subtitle, 280),
      bannerUrl: clampText(item.bannerUrl || '', 1000),
      ctaLabel: clampText(item.ctaLabel || 'Learn More', 60),
      url: clampText(sanitizeExternalUrl(item.url || '#book'), 1000),
      visible: Boolean(item.visible),
      startDate: clampText(item.startDate || '', 20),
      endDate: clampText(item.endDate || '', 20),
    })),
    portfolio: state.portfolio.slice(0, 50).map((item, idx) => ({
      id: clampText(item.id || `port-${idx}`, 64),
      title: clampText(item.title, 100),
      category: clampText(item.category, 60),
      imageUrl: clampText(item.imageUrl || '', 1000),
      aspectRatio: item.aspectRatio || 'portrait',
      caption: clampText(item.caption || '', 240),
      order: idx,
    })),
    updatedBy: updatedByUid,
  };
}
