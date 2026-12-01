import React, { useState } from 'react';

interface MonogramProps {
  className?: string;
}

export const OFFICIAL_LOGO_PATH = '/assets/aistudio/Minimalist_M_Studios_Logo_70d28bfe.png';

export function MStudiosMonogram({ className = 'w-16 h-16' }: MonogramProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="M Studios Logo"
      >
        <defs>
          <linearGradient id="msWhiteGrad" x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FAFAFB" />
            <stop offset="100%" stopColor="#EAEAEF" />
          </linearGradient>
          <linearGradient id="msMonochromeRim" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4D4D8" />
            <stop offset="50%" stopColor="#52525B" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="57" fill="url(#msWhiteGrad)" stroke="url(#msMonochromeRim)" strokeWidth="1.75" />
        <circle cx="60" cy="60" r="50" stroke="#09090B" strokeOpacity="0.16" strokeWidth="0.9" />
        <text
          x="60"
          y="71"
          textAnchor="middle"
          fill="#09090B"
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: '46px',
            fontWeight: 600,
            letterSpacing: '0.02em',
          }}
        >
          M
        </text>
        <line x1="42" y1="81" x2="78" y2="81" stroke="#09090B" strokeOpacity="0.3" strokeWidth="1" />
        <text
          x="60"
          y="93"
          textAnchor="middle"
          fill="#52525B"
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '7.5px',
            fontWeight: 600,
            letterSpacing: '0.24em',
          }}
        >
          STUDIOS
        </text>
      </svg>
    );
  }

  return (
    <div
      className={`rounded-full overflow-hidden bg-white border border-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(9,9,11,0.08)] flex items-center justify-center ${className}`}
    >
      <img
        src={OFFICIAL_LOGO_PATH}
        alt="M Studios Logo"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain scale-[1.32] select-none pointer-events-none"
      />
    </div>
  );
}
