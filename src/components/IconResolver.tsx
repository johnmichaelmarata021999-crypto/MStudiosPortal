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
  Instagram,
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
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.5 3.5h5l6.5 11.2-2.6 4.3H5.6L3 14.7 9.5 3.5Z" />
      <path d="M9.5 3.5 16 14.7" />
      <path d="M3 14.7h18" />
      <path d="M8.5 19l6-10.4" />
    </svg>
  );
}

export function TikTokMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

export function resolveLinkIcon(iconName: string, className = 'w-5 h-5') {
  switch (iconName) {
    case 'GoogleDrive':
      return <GoogleDriveMark className={className} />;
    case 'HardDrive':
      return <HardDrive className={className} />;
    case 'FolderOpen':
      return <FolderOpen className={className} />;
    case 'Download':
      return <Download className={className} />;
    case 'Film':
      return <Film className={className} />;
    case 'Calendar':
      return <Calendar className={className} />;
    case 'Images':
      return <Images className={className} />;
    case 'Image':
      return <ImageIcon className={className} />;
    case 'Camera':
      return <Camera className={className} />;
    case 'Facebook':
      return <Facebook className={className} />;
    case 'Instagram':
      return <Instagram className={className} />;
    case 'TikTok':
      return <TikTokMark className={className} />;
    case 'MessageCircle':
      return <MessageCircle className={className} />;
    case 'MapPin':
      return <MapPin className={className} />;
    case 'Gift':
      return <Gift className={className} />;
    case 'Heart':
      return <Heart className={className} />;
    case 'Star':
      return <Star className={className} />;
    case 'Phone':
      return <Phone className={className} />;
    case 'Mail':
      return <Mail className={className} />;
    case 'Video':
      return <Video className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'ExternalLink':
      return <ExternalLink className={className} />;
    default:
      return <LinkIcon className={className} />;
  }
}

export function resolveSocialIcon(platform: SocialPlatform, className = 'w-5 h-5') {
  switch (platform) {
    case 'facebook':
      return <Facebook className={className} />;
    case 'instagram':
      return <Instagram className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'email':
      return <Mail className={className} />;
    case 'phone':
      return <Phone className={className} />;
    case 'messenger':
    case 'whatsapp':
      return <MessageCircle className={className} />;
    case 'tiktok':
      return <TikTokMark className={className} />;
    default:
      return <Globe className={className} />;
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
