export type FooterFontId =
  | 'cormorant'
  | 'playfair'
  | 'cinzel'
  | 'plus-jakarta'
  | 'outfit'
  | 'space-grotesk'
  | 'montserrat'
  | 'inter';

export interface FooterFontOption {
  id: FooterFontId;
  label: string;
  styleTag: string;
  family: string;
  letterSpacing?: string;
}

export const FOOTER_FONT_OPTIONS: FooterFontOption[] = [
  {
    id: 'cormorant',
    label: 'Cormorant',
    styleTag: 'Editorial Serif',
    family: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
    letterSpacing: '0.02em',
  },
  {
    id: 'playfair',
    label: 'Playfair',
    styleTag: 'Luxury Serif',
    family: "'Playfair Display', Georgia, serif",
    letterSpacing: '0.01em',
  },
  {
    id: 'cinzel',
    label: 'Cinzel',
    styleTag: 'Classic Display',
    family: "'Cinzel', Georgia, serif",
    letterSpacing: '0.06em',
  },
  {
    id: 'plus-jakarta',
    label: 'Plus Jakarta',
    styleTag: 'Modern Sans',
    family: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '0.01em',
  },
  {
    id: 'outfit',
    label: 'Outfit',
    styleTag: 'Geometric Sans',
    family: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '0.01em',
  },
  {
    id: 'space-grotesk',
    label: 'Space Grotesk',
    styleTag: 'Editorial Tech',
    family: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '0em',
  },
  {
    id: 'montserrat',
    label: 'Montserrat',
    styleTag: 'Clean Studio',
    family: "'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '0.04em',
  },
  {
    id: 'inter',
    label: 'Inter',
    styleTag: 'Minimal UI',
    family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    letterSpacing: '0em',
  },
];

export const VALID_FOOTER_FONT_IDS = new Set<string>(
  FOOTER_FONT_OPTIONS.map((f) => f.id)
);

export function getFooterFontOption(
  id?: string | null,
  fallback: FooterFontId = 'cormorant'
): FooterFontOption {
  const match = FOOTER_FONT_OPTIONS.find((f) => f.id === id);
  if (match) return match;
  return (
    FOOTER_FONT_OPTIONS.find((f) => f.id === fallback) || FOOTER_FONT_OPTIONS[0]
  );
}
