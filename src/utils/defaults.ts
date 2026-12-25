import { BootloaderFormat, PortalState } from '../types/portal';
import { MEDIA_ASSETS } from './mediaAssets';
import { DEFAULT_THEME_ID } from './themes';

export const BRAND_COLORS = {
  warmBeige: '#F6F1E7',
  ivoryWhite: '#FFFCF7',
  champagne: '#C8B69D',
  taupeBrown: '#63533F',
  darkBrown: '#3A3024',
  pureWhite: '#FFFFFF',
} as const;

export const BOOTLOADER_ASSET = '/assets/m-studios-bootloader.mp4';
export const UPLOADED_BOOTLOADER_VIDEO =
  '/uploads/bootloader/1796154645577_gemini_generated_video_3bc53f9e.mp4';
export const FALLBACK_UPLOADED_BOOTLOADER =
  '/assets/aistudio/gemini_generated_video_a1e0590f_6d38c463.mp4';
export const CURRENT_BOOTLOADER_VERSION = 4;

export function resolveBootloaderAssetUrl(rawUrl?: string | null): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return BOOTLOADER_ASSET;
  if (
    trimmed.startsWith('/assets/aistudio/') &&
    trimmed.includes('gemini_generated_video_3bc53f9e')
  ) {
    return UPLOADED_BOOTLOADER_VIDEO;
  }
  return trimmed;
}

export const BOOTLOADER_CONFIG: {
  assetPath: string;
  format: BootloaderFormat;
  durationMs: number;
  fallbackTimeoutMs: number;
} = {
  assetPath: BOOTLOADER_ASSET,
  format: 'mp4',
  durationMs: 10500,
  fallbackTimeoutMs: 14000,
};

export const BOOTSTRAPPED_ADMIN_EMAIL = 'mstudiosdofficial@gmail.com';
export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'mstudiosdofficial@gmail.com',
  'johnmichaelmarata021999@gmail.com',
] as const;

export const INITIAL_PORTAL_STATE: PortalState = {
  slug: 'm-studios',
  businessName: 'M STUDIOS PORTAL',
  brandTitle: 'M Studios',
  tagline: 'Capturing moments. Creating memories.',
  bio: 'Welcome to M Studios. Find your event photos, watch celebration videos, explore our services, or send us a message with just one tap.',
  logoUrl: '',
  profileImageUrl: '',
  bannerUrl: MEDIA_ASSETS.welcomeHeroStudio,
  locationText: '',
  locationMapUrl: '',
  studioHours: 'By Appointment',
  appearance: {
    themeId: DEFAULT_THEME_ID,
    backgroundColor: BRAND_COLORS.warmBeige,
    backgroundImageUrl: '',
    accentColor: BRAND_COLORS.darkBrown,
    cardOpacity: 86,
    blurIntensity: 20,
    borderRadius: 22,
    spacing: 'comfortable',
    animationsEnabled: true,
    defaultButtonStyle: 'premium-glass',
    typography: 'editorial-serif',
    showBanner: true,
    showServices: true,
    showPortfolio: true,
    showPromotions: true,
    bootloaderEnabled: false,
    bootloaderAsset: BOOTLOADER_ASSET,
    bootloaderFormat: 'mp4',
    bootloaderDurationMs: 10500,
    bootloaderVersion: CURRENT_BOOTLOADER_VERSION,
  },
  links: [
    {
      id: 'link-book',
      title: 'BOOK A PHOTOSHOOT',
      url: '#book',
      description: 'Ask about available dates and packages',
      icon: 'Calendar',
      thumbnailUrl: '',
      enabled: true,
      style: 'premium-glass',
      featured: false,
      openInNewTab: false,
      actionType: 'booking',
      order: 1,
    },
    {
      id: 'link-portfolio',
      title: 'OPEN GALLERY',
      url: '#portfolio',
      description: 'Browse our photography and film highlights',
      icon: 'Camera',
      thumbnailUrl: '',
      enabled: true,
      style: 'premium-glass',
      featured: false,
      openInNewTab: false,
      actionType: 'portfolio',
      order: 2,
    },
    {
      id: 'link-services',
      title: 'PHOTOGRAPHY SERVICES',
      url: '#services',
      description: 'Weddings, portraits, birthdays, families & events',
      icon: 'Sparkles',
      thumbnailUrl: '',
      enabled: true,
      style: 'standard-glass',
      featured: false,
      openInNewTab: false,
      actionType: 'services',
      order: 3,
    },
    {
      id: 'link-message',
      title: 'CONTACT US',
      url: '#contact',
      description: 'Send us a simple message — we are happy to help',
      icon: 'MessageCircle',
      thumbnailUrl: '',
      enabled: true,
      style: 'standard-glass',
      featured: false,
      openInNewTab: false,
      actionType: 'contact',
      order: 4,
    },
    {
      id: 'link-location',
      title: 'STUDIO LOCATION & HOURS',
      url: '#location',
      description: 'Address, map directions, and appointment schedule',
      icon: 'MapPin',
      thumbnailUrl: '',
      enabled: true,
      style: 'standard-glass',
      featured: false,
      openInNewTab: false,
      actionType: 'location',
      order: 5,
    },
    {
      id: 'link-facebook',
      title: 'FACEBOOK PAGE',
      url: '',
      description: 'Add your official Facebook link in Admin',
      icon: 'Facebook',
      thumbnailUrl: '',
      enabled: false,
      style: 'standard-glass',
      featured: false,
      openInNewTab: true,
      actionType: 'external',
      order: 6,
    },
    {
      id: 'link-instagram',
      title: 'INSTAGRAM',
      url: '',
      description: 'Add your official Instagram link in Admin',
      icon: 'Instagram',
      thumbnailUrl: '',
      enabled: false,
      style: 'standard-glass',
      featured: false,
      openInNewTab: true,
      actionType: 'external',
      order: 7,
    },
    {
      id: 'link-promotions',
      title: 'SPECIAL OFFERS',
      url: '#promotions',
      description: 'View current seasonal promotions',
      icon: 'Gift',
      thumbnailUrl: '',
      enabled: true,
      style: 'minimal-outline',
      featured: false,
      openInNewTab: false,
      actionType: 'promotions',
      order: 8,
    },
  ],
  socials: [
    { id: 'soc-facebook', platform: 'facebook', label: 'Facebook', url: '', enabled: true, order: 0 },
    { id: 'soc-instagram', platform: 'instagram', label: 'Instagram', url: '', enabled: true, order: 1 },
    { id: 'soc-tiktok', platform: 'tiktok', label: 'TikTok', url: '', enabled: true, order: 2 },
    { id: 'soc-youtube', platform: 'youtube', label: 'YouTube', url: '', enabled: false, order: 3 },
    { id: 'soc-messenger', platform: 'messenger', label: 'Messenger', url: '', enabled: false, order: 4 },
    { id: 'soc-whatsapp', platform: 'whatsapp', label: 'WhatsApp', url: '', enabled: false, order: 5 },
    { id: 'soc-email', platform: 'email', label: 'Email', url: '', enabled: false, order: 6 },
    { id: 'soc-phone', platform: 'phone', label: 'Telephone', url: '', enabled: false, order: 7 },
  ],
  services: [
    {
      id: 'srv-wedding',
      title: 'Wedding Photography & Film',
      category: 'Wedding',
      description: 'Full-day coverage capturing every joyful moment, family portrait, and heirloom detail.',
      price: '',
      thumbnailUrl: MEDIA_ASSETS.eventWeddingCover,
      inquiryUrl: '#contact',
      bookingUrl: '#book',
      enabled: true,
      order: 0,
    },
    {
      id: 'srv-portrait',
      title: 'Portrait Photography',
      category: 'Portrait',
      description: 'Warm, relaxed studio and outdoor portraits crafted with soft natural light.',
      price: '',
      thumbnailUrl: MEDIA_ASSETS.eventPortraitCover,
      inquiryUrl: '#contact',
      bookingUrl: '#book',
      enabled: true,
      order: 1,
    },
    {
      id: 'srv-birthday',
      title: 'Birthday Celebrations',
      category: 'Birthday',
      description: 'Milestone parties and family gatherings documented with candid warmth.',
      price: '',
      thumbnailUrl: '',
      inquiryUrl: '#contact',
      bookingUrl: '#book',
      enabled: true,
      order: 2,
    },
    {
      id: 'srv-couple',
      title: 'Couple Sessions',
      category: 'Couple',
      description: 'Comfortable, natural sessions celebrating your story together.',
      price: '',
      thumbnailUrl: '',
      inquiryUrl: '#contact',
      bookingUrl: '#book',
      enabled: true,
      order: 3,
    },
    {
      id: 'srv-family',
      title: 'Family Photography',
      category: 'Family',
      description: 'Easy, patient group sessions designed to cherish every generation.',
      price: '',
      thumbnailUrl: '',
      inquiryUrl: '#contact',
      bookingUrl: '#book',
      enabled: true,
      order: 4,
    },
    {
      id: 'srv-event',
      title: 'Event Coverage',
      category: 'Event',
      description: 'Clear, complete photo and video storytelling for special occasions.',
      price: '',
      thumbnailUrl: '',
      inquiryUrl: '#contact',
      bookingUrl: '#book',
      enabled: true,
      order: 5,
    },
  ],
  promotions: [],
  portfolio: [],
};
