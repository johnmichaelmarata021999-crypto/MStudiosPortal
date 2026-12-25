import { PortalState, StudioEvent } from '../types/portal';
import { BRAND_COLORS } from './defaults';
import { DEFAULT_THEME_ID, PORTAL_THEMES, ThemeId } from './themes';
import { FooterFontId, VALID_FOOTER_FONT_IDS } from './fonts';

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const VALID_THEME_IDS = new Set<string>(PORTAL_THEMES.map((t) => t.id));
const VALID_LINK_EDGE_LIGHTS = new Set<string>([
  'none',
  'running-gold',
  'running-white',
  'running-aurora',
  'running-ocean',
  'running-rose',
  'neon-pulse',
  'rainbow-prism',
  'spark-chase',
]);
const VALID_LINK_ANIMATIONS = new Set<string>([
  'none',
  'breathe',
  'wiggle',
  'float',
  'shimmer',
  'glow',
  'pulse',
  'bounce',
  'sway',
]);

export function sanitizeThemeId(raw?: string | null): ThemeId {
  if (raw && VALID_THEME_IDS.has(raw)) {
    return raw as ThemeId;
  }
  return DEFAULT_THEME_ID;
}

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
  const sanitized = sanitizeExternalUrl(rawUrl).toLowerCase();
  return (
    sanitized.includes('drive.google.com') ||
    sanitized.includes('docs.google.com') ||
    sanitized.includes('photos.app.goo.gl') ||
    sanitized.includes('photos.google.com')
  );
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]{2,64}$/.test(slug);
}

export function clampText(value: string, maxLength: number): string {
  return (value ?? '').toString().slice(0, maxLength);
}

export function formatMaskedReviewerName(firstName?: string, lastName?: string): string {
  const first = (firstName || '').trim();
  const last = (lastName || '').trim();
  if (!first && !last) return 'Client ********';
  if (!last) {
    // If someone typed "First Last" into firstName, still mask the second word onward
    const parts = first.split(/\s+/).filter(Boolean);
    if (parts.length > 1) {
      return `${parts[0]} ********`;
    }
    return first;
  }
  return `${first || 'Client'} ********`;
}

export function normalizeSlug(value: string): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned.length >= 2 ? cleaned : 'm-studios';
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

export function sanitizePortalPayload(state: PortalState, updatedByUid: string) {
  const allowedSpacing = new Set(['compact', 'comfortable', 'airy']);
  return {
    slug: normalizeSlug(state.slug || 'm-studios'),
    businessName: clampText(state.businessName.trim() || 'M STUDIOS PORTAL', 100),
    brandTitle: clampText(state.brandTitle.trim() || 'M Studios', 100),
    tagline: clampText((state.tagline || '').trim(), 160),
    bio: clampText((state.bio || '').trim(), 600),
    logoUrl: sanitizeImageUrl(state.logoUrl || '', 120000),
    profileImageUrl: sanitizeImageUrl(state.profileImageUrl || '', 120000),
    bannerUrl: sanitizeImageUrl(state.bannerUrl || '', 120000),
    locationText: clampText((state.locationText || '').trim(), 240),
    locationMapUrl: state.locationMapUrl?.trim()
      ? clampText(sanitizeExternalUrl(state.locationMapUrl), 1000)
      : '',
    studioHours: clampText((state.studioHours || '').trim(), 160),
    appearance: {
      themeId: sanitizeThemeId(state.appearance.themeId),
      backgroundColor: clampText(state.appearance.backgroundColor || BRAND_COLORS.warmBeige, 24),
      backgroundImageUrl: sanitizeImageUrl(state.appearance.backgroundImageUrl || '', 120000),
      accentColor: clampText(state.appearance.accentColor || BRAND_COLORS.darkBrown, 24),
      cardOpacity: Math.min(96, Math.max(35, Number(state.appearance.cardOpacity) || 86)),
      blurIntensity: Math.min(36, Math.max(0, Number(state.appearance.blurIntensity) ?? 20)),
      borderRadius: Math.min(32, Math.max(8, Number(state.appearance.borderRadius) || 22)),
      spacing: allowedSpacing.has(state.appearance.spacing)
        ? state.appearance.spacing
        : 'comfortable',
      animationsEnabled: state.appearance.animationsEnabled !== false,
      defaultButtonStyle: state.appearance.defaultButtonStyle || 'premium-glass',
      typography: state.appearance.typography === 'modern-clean' ? 'modern-clean' : 'editorial-serif',
      showBanner: state.appearance.showBanner !== false,
      showServices: state.appearance.showServices !== false,
      showPortfolio: state.appearance.showPortfolio !== false,
      showPromotions: state.appearance.showPromotions !== false,
      showFooter: state.appearance.showFooter !== false,
      footerTitle: clampText((state.appearance.footerTitle || '').trim(), 100),
      footerTagline: clampText((state.appearance.footerTagline || '').trim(), 180),
      footerTitleFont: (VALID_FOOTER_FONT_IDS.has(state.appearance.footerTitleFont || '')
        ? state.appearance.footerTitleFont
        : 'cormorant') as FooterFontId,
      footerTaglineFont: (VALID_FOOTER_FONT_IDS.has(state.appearance.footerTaglineFont || '')
        ? state.appearance.footerTaglineFont
        : 'plus-jakarta') as FooterFontId,
      footerShowTitle: state.appearance.footerShowTitle !== false,
      footerShowTagline: state.appearance.footerShowTagline !== false,
    },
    links: (state.links || []).slice(0, 30).map((item, idx) => {
      const isLegacyRunning = (item.animation as string) === 'running-light';
      const resolvedEdgeLight = VALID_LINK_EDGE_LIGHTS.has(item.edgeLight || '')
        ? item.edgeLight
        : isLegacyRunning
          ? 'running-gold'
          : 'none';
      const resolvedAnimation = VALID_LINK_ANIMATIONS.has(item.animation || '')
        ? item.animation
        : 'none';
      return {
        id: clampText(item.id || `link-${idx}`, 64),
        title: clampText((item.title || '').trim() || 'Studio Link', 100),
        url: item.url?.trim() ? clampText(sanitizeExternalUrl(item.url), 1000) : '',
        description: clampText(item.description || '', 180),
        icon: clampText(item.icon || 'Link', 40),
        thumbnailUrl: sanitizeImageUrl(item.thumbnailUrl || '', 120000),
        enabled: Boolean(item.enabled),
        style: item.style || 'standard-glass',
        edgeLight: resolvedEdgeLight,
        animation: resolvedAnimation,
        featured: Boolean(item.featured),
        openInNewTab: Boolean(item.openInNewTab),
        actionType: item.actionType || 'external',
        order: idx,
      };
    }),
    socials: (state.socials || []).slice(0, 20).map((item, idx) => ({
      id: clampText(item.id || `soc-${idx}`, 64),
      platform: item.platform,
      label: clampText(item.label || item.platform, 60),
      url: item.url?.trim() ? clampText(sanitizeExternalUrl(item.url), 1000) : '',
      enabled: Boolean(item.enabled),
      order: idx,
    })),
    services: (state.services || []).slice(0, 20).map((item, idx) => ({
      id: clampText(item.id || `srv-${idx}`, 64),
      title: clampText(item.title, 100),
      category: clampText(item.category, 60),
      description: clampText(item.description, 300),
      price: clampText(item.price || '', 60),
      thumbnailUrl: sanitizeImageUrl(item.thumbnailUrl || '', 120000),
      inquiryUrl: item.inquiryUrl?.trim() ? clampText(sanitizeExternalUrl(item.inquiryUrl), 1000) : '#contact',
      bookingUrl: item.bookingUrl?.trim() ? clampText(sanitizeExternalUrl(item.bookingUrl), 1000) : '#book',
      enabled: Boolean(item.enabled),
      order: idx,
    })),
    promotions: (state.promotions || []).slice(0, 15).map((item, idx) => ({
      id: clampText(item.id || `promo-${idx}`, 64),
      title: clampText(item.title, 120),
      subtitle: clampText(item.subtitle, 280),
      bannerUrl: sanitizeImageUrl(item.bannerUrl || '', 120000),
      ctaLabel: clampText(item.ctaLabel || 'Learn More', 60),
      url: item.url?.trim() ? clampText(sanitizeExternalUrl(item.url), 1000) : '#book',
      visible: Boolean(item.visible),
      startDate: clampText(item.startDate || '', 20),
      endDate: clampText(item.endDate || '', 20),
    })),
    portfolio: (state.portfolio || []).slice(0, 50).map((item, idx) => {
      const cleanCover = sanitizeImageUrl(item.imageUrl || '', 120000);
      const cleanPhotos = Array.isArray(item.photos)
        ? item.photos
            .map((u) => sanitizeImageUrl(u || '', 120000))
            .filter(Boolean)
            .slice(0, 15)
        : [];
      return {
        id: clampText(item.id || `port-${idx}`, 64),
        title: clampText(item.title, 100),
        category: clampText(item.category, 60),
        mediaType: item.mediaType === 'film' ? 'film' : 'photo',
        imageUrl: cleanCover || cleanPhotos[0] || '',
        photos: cleanPhotos,
        videoUrl: item.videoUrl?.trim() ? clampText(sanitizeExternalUrl(item.videoUrl), 1000) : '',
        aspectRatio: item.aspectRatio || 'portrait',
        caption: clampText(item.caption || '', 240),
        visible: item.visible !== false,
        order: idx,
      };
    }),
    reviews: (state.reviews || []).slice(0, 40).map((rev, idx) => ({
      id: clampText(rev.id || `rev-${idx}`, 64),
      firstName: clampText((rev.firstName || '').trim() || 'Client', 60),
      lastName: clampText((rev.lastName || '').trim(), 60),
      avatarUrl: sanitizeImageUrl(rev.avatarUrl || '', 120000),
      serviceType: clampText((rev.serviceType || '').trim(), 80),
      rating: Math.min(5, Math.max(1, Math.round(Number(rev.rating) || 5))),
      quote: clampText((rev.quote || '').trim(), 600),
      eventDate: clampText((rev.eventDate || '').trim(), 40),
      visible: rev.visible !== false,
      order: idx,
    })),
    updatedBy: updatedByUid,
  };
}

export function sanitizeEventPayload(event: StudioEvent, updatedByUid: string) {
  const allowedCategories = new Set(['Wedding', 'Birthday', 'Portrait', 'Couple', 'Family', 'Event']);
  const allowedStatuses = new Set(['Preparing', 'In Progress', 'Partially Delivered', 'Delivered']);
  const allowedKinds = new Set(['photo', 'video', 'drive', 'website', 'download']);

  const safeSlug = normalizeSlug(event.slug || event.title || 'studio-event');
  const cleanThemeId = event.themeId && VALID_THEME_IDS.has(event.themeId) ? event.themeId : '';

  return {
    id: clampText(safeSlug, 64),
    slug: clampText(safeSlug, 64),
    title: clampText((event.title || '').trim() || 'Untitled Event', 140),
    clientNames: clampText((event.clientNames || '').trim(), 140),
    category: allowedCategories.has(event.category) ? event.category : 'Wedding',
    eventDate: clampText((event.eventDate || '').trim(), 40),
    location: clampText((event.location || '').trim(), 200),
    coverImageUrl: sanitizeImageUrl(event.coverImageUrl || '', 120000),
    description: clampText((event.description || '').trim(), 800),
    deliveryStatus: allowedStatuses.has(event.deliveryStatus) ? event.deliveryStatus : 'Preparing',
    deliveryNote: clampText((event.deliveryNote || '').trim(), 400),
    themeId: cleanThemeId,
    published: Boolean(event.published),
    contactEmail: clampText((event.contactEmail || '').trim(), 200),
    contactPhone: clampText((event.contactPhone || '').trim(), 60),
    contactNote: clampText((event.contactNote || '').trim(), 300),
    driveAccessHelp: clampText((event.driveAccessHelp || '').trim(), 500),
    links: (event.links || []).slice(0, 30).map((item, idx) => ({
      id: clampText(item.id || `evlink-${idx}`, 64),
      label: clampText((item.label || '').trim() || 'OPEN LINK', 100),
      description: clampText((item.description || '').trim(), 240),
      url: item.url?.trim() ? clampText(sanitizeExternalUrl(item.url), 1000) : '',
      kind: allowedKinds.has(item.kind) ? item.kind : 'drive',
      isGoogleDrive: Boolean(item.isGoogleDrive) || isGoogleDriveUrl(item.url || ''),
      requiresPermissionNote: Boolean(item.requiresPermissionNote),
      order: idx,
    })),
    announcements: (event.announcements || []).slice(0, 15).map((item, idx) => ({
      id: clampText(item.id || `ann-${idx}`, 64),
      title: clampText((item.title || '').trim() || 'Announcement', 120),
      message: clampText((item.message || '').trim(), 600),
      date: clampText((item.date || '').trim(), 40),
    })),
    updatedBy: updatedByUid,
  };
}
