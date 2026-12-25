import React from 'react';
import {
  Calendar,
  Camera,
  Download,
  ExternalLink,
  Facebook,
  Film,
  FolderOpen,
  Gift,
  Globe,
  HardDrive,
  Heart,
  Image as ImageIcon,
  Images,
  Link as LinkIcon,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  Video,
  Youtube,
} from 'lucide-react';
import { SocialPlatform } from '../types/portal';

export function GoogleDriveMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M8.7 3.5h6.6l6.2 10.7h-6.6L8.7 3.5Z" fill="#FFBA00" />
      <path d="M8.7 3.5 2.5 14.2 5.8 20l6.2-10.7L8.7 3.5Z" fill="#00AC47" />
      <path d="M8.2 14.2H21.5L18.2 20H5.8l2.4-5.8Z" fill="#0066DA" />
      <path d="M8.2 14.2 5.8 20l4.3-2.9-1.9-2.9Z" fill="#00832D" />
      <path d="M18.2 20l3.3-5.8h-6.6L18.2 20Z" fill="#2684FC" />
      <path d="M12 9.3 8.7 3.5h3.3l3.3 5.8H12Z" fill="#EA4335" />
    </svg>
  );
}

export function TikTokMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <g transform="translate(-0.75, -0.5)" stroke="#25F4EE">
        <path d="M9.5 12a3.7 3.7 0 1 0 3.7 3.7V4.5a4.8 4.8 0 0 0 4.8 4.8" />
      </g>
      <g transform="translate(0.75, 0.5)" stroke="#FE2C55">
        <path d="M9.5 12a3.7 3.7 0 1 0 3.7 3.7V4.5a4.8 4.8 0 0 0 4.8 4.8" />
      </g>
      <g stroke="#111111">
        <path d="M9.5 12a3.7 3.7 0 1 0 3.7 3.7V4.5a4.8 4.8 0 0 0 4.8 4.8" />
      </g>
    </svg>
  );
}

export function InstagramMark({ className = 'w-5 h-5' }: { className?: string }) {
  const gradId = React.useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="35%" stopColor="#DD2A7B" />
          <stop offset="72%" stopColor="#8134AF" />
          <stop offset="100%" stopColor="#515BD4" />
        </linearGradient>
      </defs>
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="5.2"
        stroke={`url(#${gradId})`}
        strokeWidth="2.1"
      />
      <circle cx="12" cy="12" r="4.3" stroke={`url(#${gradId})`} strokeWidth="2.1" />
      <circle cx="17.3" cy="6.8" r="1.25" fill="#DD2A7B" />
    </svg>
  );
}

export interface IconColorStyle {
  color: string;
  softBg: string;
}

const DEFAULT_ICON_COLOR: IconColorStyle = {
  color: '#475569',
  softBg: 'rgba(71, 85, 105, 0.12)',
};

const ICON_COLOR_MAP: Record<string, IconColorStyle> = {
  GoogleDrive: { color: '#0066DA', softBg: 'rgba(38, 132, 252, 0.11)' },
  HardDrive: { color: '#0D9488', softBg: 'rgba(13, 148, 136, 0.12)' },
  FolderOpen: { color: '#D97706', softBg: 'rgba(217, 119, 6, 0.13)' },
  Download: { color: '#16A34A', softBg: 'rgba(22, 163, 74, 0.12)' },
  Film: { color: '#7C3AED', softBg: 'rgba(124, 58, 237, 0.12)' },
  Calendar: { color: '#DC2626', softBg: 'rgba(220, 38, 38, 0.11)' },
  Images: { color: '#0F9D8F', softBg: 'rgba(15, 157, 143, 0.12)' },
  Image: { color: '#0F9D8F', softBg: 'rgba(15, 157, 143, 0.12)' },
  Camera: { color: '#2563EB', softBg: 'rgba(37, 99, 235, 0.12)' },
  Facebook: { color: '#1877F2', softBg: 'rgba(24, 119, 242, 0.12)' },
  Instagram: { color: '#DD2A7B', softBg: 'rgba(221, 42, 123, 0.11)' },
  TikTok: { color: '#111111', softBg: 'rgba(17, 17, 17, 0.08)' },
  MessageCircle: { color: '#10B981', softBg: 'rgba(16, 185, 129, 0.13)' },
  MapPin: { color: '#EA4335', softBg: 'rgba(234, 67, 53, 0.12)' },
  Gift: { color: '#DB2777', softBg: 'rgba(219, 39, 119, 0.12)' },
  Heart: { color: '#E11D48', softBg: 'rgba(225, 29, 72, 0.12)' },
  Star: { color: '#D97706', softBg: 'rgba(234, 179, 8, 0.16)' },
  Phone: { color: '#16A34A', softBg: 'rgba(22, 163, 74, 0.12)' },
  Mail: { color: '#2563EB', softBg: 'rgba(37, 99, 235, 0.12)' },
  Video: { color: '#E11D48', softBg: 'rgba(225, 29, 72, 0.12)' },
  Globe: { color: '#0284C7', softBg: 'rgba(2, 132, 199, 0.12)' },
  Sparkles: { color: '#C89211', softBg: 'rgba(200, 146, 17, 0.15)' },
  ExternalLink: { color: '#4F46E5', softBg: 'rgba(79, 70, 229, 0.12)' },
  Link: { color: '#475569', softBg: 'rgba(71, 85, 105, 0.12)' },
};

const SOCIAL_COLOR_MAP: Record<SocialPlatform, IconColorStyle> = {
  facebook: ICON_COLOR_MAP.Facebook,
  instagram: ICON_COLOR_MAP.Instagram,
  tiktok: ICON_COLOR_MAP.TikTok,
  youtube: { color: '#FF0000', softBg: 'rgba(255, 0, 0, 0.11)' },
  messenger: { color: '#0084FF', softBg: 'rgba(0, 132, 255, 0.12)' },
  whatsapp: { color: '#25D366', softBg: 'rgba(37, 211, 102, 0.13)' },
  email: ICON_COLOR_MAP.Mail,
  phone: ICON_COLOR_MAP.Phone,
};

export function getLinkIconColors(iconName: string): IconColorStyle {
  return ICON_COLOR_MAP[iconName] || DEFAULT_ICON_COLOR;
}

export function getSocialIconColors(platform: SocialPlatform): IconColorStyle {
  return SOCIAL_COLOR_MAP[platform] || DEFAULT_ICON_COLOR;
}

export function resolveLinkIcon(iconName: string, className = 'w-5 h-5') {
  const { color } = getLinkIconColors(iconName);
  const style: React.CSSProperties = { color };
  switch (iconName) {
    case 'GoogleDrive':
      return <GoogleDriveMark className={className} />;
    case 'HardDrive':
      return <HardDrive className={className} style={style} />;
    case 'FolderOpen':
      return <FolderOpen className={className} style={style} />;
    case 'Download':
      return <Download className={className} style={style} />;
    case 'Film':
      return <Film className={className} style={style} />;
    case 'Calendar':
      return <Calendar className={className} style={style} />;
    case 'Images':
      return <Images className={className} style={style} />;
    case 'Image':
      return <ImageIcon className={className} style={style} />;
    case 'Camera':
      return <Camera className={className} style={style} />;
    case 'Facebook':
      return <Facebook className={className} style={style} />;
    case 'Instagram':
      return <InstagramMark className={className} />;
    case 'TikTok':
      return <TikTokMark className={className} />;
    case 'MessageCircle':
      return <MessageCircle className={className} style={style} />;
    case 'MapPin':
      return <MapPin className={className} style={style} />;
    case 'Gift':
      return <Gift className={className} style={style} />;
    case 'Heart':
      return <Heart className={className} style={style} />;
    case 'Star':
      return <Star className={className} style={style} />;
    case 'Phone':
      return <Phone className={className} style={style} />;
    case 'Mail':
      return <Mail className={className} style={style} />;
    case 'Video':
      return <Video className={className} style={style} />;
    case 'Globe':
      return <Globe className={className} style={style} />;
    case 'Sparkles':
      return <Sparkles className={className} style={style} />;
    case 'ExternalLink':
      return <ExternalLink className={className} style={style} />;
    default:
      return <LinkIcon className={className} style={style} />;
  }
}

export function resolveSocialIcon(platform: SocialPlatform, className = 'w-5 h-5') {
  const { color } = getSocialIconColors(platform);
  const style: React.CSSProperties = { color };
  switch (platform) {
    case 'facebook':
      return <Facebook className={className} style={style} />;
    case 'instagram':
      return <InstagramMark className={className} />;
    case 'youtube':
      return <Youtube className={className} style={style} />;
    case 'email':
      return <Mail className={className} style={style} />;
    case 'phone':
      return <Phone className={className} style={style} />;
    case 'messenger':
    case 'whatsapp':
      return <MessageCircle className={className} style={style} />;
    case 'tiktok':
      return <TikTokMark className={className} />;
    default:
      return <Globe className={className} style={style} />;
  }
}

export const LINK_ICON_OPTIONS = [
  'GoogleDrive',
  'Facebook',
  'Instagram',
  'TikTok',
  'Images',
  'Film',
  'Download',
  'FolderOpen',
  'Heart',
  'Globe',
  'Video',
  'Camera',
  'Sparkles',
  'ExternalLink',
  'Calendar',
  'Star',
  'Gift',
  'Link',
] as const;
