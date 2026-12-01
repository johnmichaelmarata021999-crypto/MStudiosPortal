import React, { useState } from 'react';

interface WeddingMonogramProps {
  monogramText?: string;
  imageUrl?: string;
  className?: string;
}

export function WeddingMonogram({
  monogramText = 'A & C',
  imageUrl = '',
  className = 'w-24 h-24',
}: WeddingMonogramProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div
        className={`rounded-full overflow-hidden p-1.5 bg-gradient-to-br from-[#FFFDF9] to-[#EFE5D4] border border-[#C8B28E]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_16px_34px_-12px_rgba(54,41,31,0.22)] ${className}`}
      >
        <img
          src={imageUrl}
          alt={`${monogramText} wedding monogram`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full rounded-full object-cover"
        />
      </div>
    );
  }

  const cleanText = (monogramText || 'A & C').trim().slice(0, 8);
  const ampersandMatch = cleanText.match(/^(.+?)\s*&\s*(.+)$/);

  return (
    <div
      className={`rounded-full p-1 bg-gradient-to-br from-[#FFFDF9]/95 via-[#FBF5EA]/90 to-[#EFE3CE]/85 border border-[#C8B28E]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_16px_36px_-12px_rgba(54,41,31,0.22)] backdrop-blur-md ${className}`}
    >
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-label={`${cleanText} Wedding Crest`}
      >
        <defs>
          <linearGradient id="wedIvoryBg" x1="18" y1="12" x2="142" y2="148" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="55%" stopColor="#FAF3E7" />
            <stop offset="100%" stopColor="#EFE3CE" />
          </linearGradient>
          <linearGradient id="wedGoldRim" x1="12" y1="12" x2="148" y2="148" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DEC8A4" />
            <stop offset="50%" stopColor="#9E8057" />
            <stop offset="100%" stopColor="#CBB187" />
          </linearGradient>
        </defs>

        <circle cx="80" cy="80" r="76" fill="url(#wedIvoryBg)" stroke="url(#wedGoldRim)" strokeWidth="1.35" />
        <circle cx="80" cy="80" r="64" stroke="#B6986C" strokeOpacity="0.32" strokeWidth="0.8" />

        {/* Outer botanical olive wreath cleanly framing the ring without touching lettering */}
        <g stroke="#9E8057" strokeOpacity="0.52" strokeWidth="0.9" strokeLinecap="round">
          <path d="M40 124 C23 105, 20 72, 34 44" />
          <path d="M27 98 C20 94, 18 87, 24 83" />
          <path d="M25 80 C19 75, 19 68, 25 65" />
          <path d="M30 62 C26 56, 27 49, 34 46" />

          <path d="M120 124 C137 105, 140 72, 126 44" />
          <path d="M133 98 C140 94, 142 87, 136 83" />
          <path d="M135 80 C141 75, 141 68, 135 65" />
          <path d="M130 62 C134 56, 133 49, 126 46" />
        </g>

        {ampersandMatch ? (
          <text
            x="80"
            y="88"
            textAnchor="middle"
            fill="#36291F"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: '30px',
              fontWeight: 600,
              letterSpacing: '0.06em',
            }}
          >
            <tspan>{ampersandMatch[1]} </tspan>
            <tspan
              fill="#9E8057"
              style={{
                fontStyle: 'italic',
                fontWeight: 500,
                fontSize: '27px',
              }}
            >
              &amp;
            </tspan>
            <tspan> {ampersandMatch[2]}</tspan>
          </text>
        ) : (
          <text
            x="80"
            y="88"
            textAnchor="middle"
            fill="#36291F"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: cleanText.length > 5 ? '22px' : '30px',
              fontWeight: 600,
              letterSpacing: '0.06em',
            }}
          >
            {cleanText}
          </text>
        )}

        <line x1="56" y1="103" x2="104" y2="103" stroke="#B6986C" strokeOpacity="0.45" strokeWidth="0.9" />
        <circle cx="80" cy="116" r="1.6" fill="#9E8057" fillOpacity="0.7" />
      </svg>
    </div>
  );
}
