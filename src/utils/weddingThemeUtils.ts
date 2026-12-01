import { WeddingTheme } from '../types/portal';

function parseHexColor(hex: string): { r: number; g: number; b: number } | null {
  const cleaned = (hex || '').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return {
    r: parseInt(cleaned.slice(0, 2), 16),
    g: parseInt(cleaned.slice(2, 4), 16),
    b: parseInt(cleaned.slice(4, 6), 16),
  };
}

export function isDarkBackground(hexColor: string): boolean {
  const rgb = parseHexColor(hexColor);
  if (!rgb) return false;
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance < 0.48;
}

export function resolveWeddingPalette(theme?: Partial<WeddingTheme>) {
  const bg = theme?.backgroundColor || '#F5EFE4';
  const dark = theme?.preset === 'noir-glass' || isDarkBackground(bg);
  const accent = theme?.accentColor || (dark ? '#D6BC96' : '#9E8057');
  const text = theme?.textColor || (dark ? '#F7F4EE' : '#36291F');
  const mutedText = dark ? 'rgba(247, 244, 238, 0.72)' : '#5C4A3A';
  const subtleText = dark ? 'rgba(247, 244, 238, 0.58)' : '#6B5846';
  const buttonStyle = theme?.buttonStyle || 'glass';
  const typography = theme?.typography || 'editorial-serif';
  const cardOpacity = Math.min(95, Math.max(35, theme?.cardOpacity ?? 76)) / 100;
  const blurIntensity = Math.min(36, Math.max(0, theme?.blurIntensity ?? 24));
  const borderRadius = Math.min(32, Math.max(8, theme?.borderRadius ?? 24));
  const backdropOpacity = Math.min(0.6, Math.max(0, (theme?.backdropOpacity ?? 18) / 100));
  const backdropBlur = Math.min(48, Math.max(0, theme?.backdropBlur ?? 28));

  return {
    bg,
    dark,
    accent,
    text,
    mutedText,
    subtleText,
    buttonStyle,
    typography,
    cardOpacity,
    blurIntensity,
    borderRadius,
    backdropOpacity,
    backdropBlur,
    photoLayout: theme?.photoLayout || 'grid',
    showMonogram: theme?.showMonogram !== false,
  };
}

export function getHeroGlassStyle(theme?: Partial<WeddingTheme>): React.CSSProperties {
  const p = resolveWeddingPalette(theme);
  if (p.dark) {
    return {
      borderRadius: `${Math.min(36, p.borderRadius + 6)}px`,
      background: `linear-gradient(145deg, rgba(28, 28, 33, ${Math.min(0.92, p.cardOpacity + 0.14)}) 0%, rgba(18, 18, 22, ${p.cardOpacity}) 100%)`,
      backdropFilter: `blur(${p.blurIntensity}px) saturate(155%)`,
      WebkitBackdropFilter: `blur(${p.blurIntensity}px) saturate(155%)`,
      border: `1px solid rgba(255, 255, 255, 0.14)`,
      boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 0 0 1px ${p.accent}40, 0 24px 54px -20px rgba(0, 0, 0, 0.55)`,
    };
  }
  return {
    borderRadius: `${Math.min(36, p.borderRadius + 6)}px`,
    background: `linear-gradient(125deg, rgba(255, 253, 249, ${Math.min(0.94, p.cardOpacity + 0.08)}) 0%, rgba(248, 241, 229, ${Math.max(0.32, p.cardOpacity - 0.12)}) 100%)`,
    backdropFilter: `blur(${p.blurIntensity}px) saturate(165%)`,
    WebkitBackdropFilter: `blur(${p.blurIntensity}px) saturate(165%)`,
    border: '1px solid rgba(255, 255, 255, 0.78)',
    boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 0 0 1px ${p.accent}44, 0 24px 54px -20px rgba(54, 41, 31, 0.18)`,
  };
}

export function getLinkCardStyle(
  theme?: Partial<WeddingTheme>,
  featured = false
): React.CSSProperties {
  const p = resolveWeddingPalette(theme);
  const accentRing = featured ? `${p.accent}AA` : `${p.accent}4D`;

  if (p.buttonStyle === 'outline') {
    return {
      borderRadius: `${p.borderRadius}px`,
      background: p.dark ? 'rgba(20, 20, 24, 0.25)' : 'rgba(255, 253, 249, 0.22)',
      backdropFilter: `blur(${Math.max(6, Math.round(p.blurIntensity * 0.45))}px)`,
      WebkitBackdropFilter: `blur(${Math.max(6, Math.round(p.blurIntensity * 0.45))}px)`,
      border: `1.5px solid ${featured ? p.accent : p.dark ? 'rgba(255,255,255,0.28)' : `${p.accent}88`}`,
      boxShadow: featured ? `0 12px 28px -14px ${p.accent}55` : 'none',
    };
  }

  if (p.buttonStyle === 'solid') {
    return {
      borderRadius: `${p.borderRadius}px`,
      background: p.dark ? '#1C1C21' : '#FFFFFF',
      border: `1px solid ${featured ? p.accent : p.dark ? 'rgba(255,255,255,0.14)' : `${p.accent}45`}`,
      boxShadow: featured
        ? `0 14px 32px -12px ${p.accent}48`
        : p.dark
          ? '0 10px 24px -14px rgba(0,0,0,0.6)'
          : '0 8px 22px -14px rgba(54,41,31,0.16)',
    };
  }

  if (p.buttonStyle === 'shadow') {
    return {
      borderRadius: `${p.borderRadius}px`,
      background: p.dark
        ? 'linear-gradient(135deg, rgba(34,34,40,0.92), rgba(24,24,29,0.88))'
        : 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(250,245,236,0.9))',
      border: `1px solid ${featured ? p.accent : p.dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.9)'}`,
      boxShadow: p.dark
        ? `0 16px 32px -12px rgba(0, 0, 0, 0.72), 0 0 0 1px ${accentRing}`
        : `0 16px 34px -12px rgba(54, 41, 31, 0.24), 0 0 0 1px ${accentRing}`,
    };
  }

  // Default: 'glass'
  if (p.dark) {
    return {
      borderRadius: `${p.borderRadius}px`,
      background: `linear-gradient(135deg, rgba(32, 32, 38, ${Math.min(0.92, p.cardOpacity + 0.14)}) 0%, rgba(20, 20, 25, ${p.cardOpacity}) 100%)`,
      backdropFilter: `blur(${p.blurIntensity}px) saturate(150%)`,
      WebkitBackdropFilter: `blur(${p.blurIntensity}px) saturate(150%)`,
      border: `1px solid rgba(255, 255, 255, 0.16)`,
      boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 0 0 1px ${accentRing}, 0 12px 28px -14px rgba(0, 0, 0, 0.55)`,
    };
  }

  return {
    borderRadius: `${p.borderRadius}px`,
    background: `linear-gradient(135deg, rgba(255, 253, 249, ${Math.min(0.94, p.cardOpacity + 0.08)}) 0%, rgba(246, 238, 224, ${Math.max(0.32, p.cardOpacity - 0.1)}) 100%)`,
    backdropFilter: `blur(${p.blurIntensity}px) saturate(160%)`,
    WebkitBackdropFilter: `blur(${p.blurIntensity}px) saturate(160%)`,
    border: '1px solid rgba(255, 255, 255, 0.74)',
    boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.94), 0 0 0 1px ${accentRing}, 0 12px 28px -14px rgba(54, 41, 31, 0.14)`,
  };
}

export function getHeadingFontClass(typography?: WeddingTheme['typography']): string {
  if (typography === 'modern-sans') return 'font-ui-sans tracking-tight';
  if (typography === 'classic-italic') return 'font-brand-serif italic';
  return 'font-brand-serif';
}
