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
          <linearGradient id="msIvoryGrad" x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FBF8F3" />
            <stop offset="100%" stopColor="#F2E9DC" />
          </linearGradient>
          <linearGradient id="msChampagneRim" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C8B69D" />
            <stop offset="55%" stopColor="#78664F" />
            <stop offset="100%" stopColor="#514536" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="57" fill="url(#msIvoryGrad)" stroke="url(#msChampagneRim)" strokeWidth="1.75" />
        <circle cx="60" cy="60" r="50" stroke="#78664F" strokeOpacity="0.24" strokeWidth="0.9" />
        <text
          x="60"
          y="71"
          textAnchor="middle"
          fill="#514536"
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: '46px',
            fontWeight: 600,
            letterSpacing: '0.02em',
          }}
        >
          M
        </text>
        <line x1="42" y1="81" x2="78" y2="81" stroke="#78664F" strokeOpacity="0.38" strokeWidth="1" />
        <text
          x="60"
          y="93"
          textAnchor="middle"
          fill="#78664F"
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
      className={`rounded-full overflow-hidden bg-[#FFFFFF] border border-[#C8B69D]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_18px_-6px_rgba(81,69,54,0.18)] flex items-center justify-center ${className}`}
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
