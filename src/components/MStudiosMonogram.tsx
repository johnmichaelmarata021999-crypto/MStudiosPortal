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
        <circle
          cx="60"
          cy="60"
          r="57"
          style={{
            fill: 'var(--theme-surface-strong, #FFFFFF)',
            stroke: 'var(--theme-gold, #9B7C44)',
          }}
          strokeWidth="1.75"
        />
        <circle
          cx="60"
          cy="60"
          r="50"
          style={{ stroke: 'var(--theme-border-strong, rgba(29,29,31,0.34))' }}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <text
          x="60"
          y="71"
          textAnchor="middle"
          style={{
            fill: 'var(--theme-text, #161618)',
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: '46px',
            fontWeight: 600,
            letterSpacing: '0.02em',
          }}
        >
          M
        </text>
        <line
          x1="42"
          y1="81"
          x2="78"
          y2="81"
          style={{ stroke: 'var(--theme-gold, #9B7C44)' }}
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <text
          x="60"
          y="93"
          textAnchor="middle"
          style={{
            fill: 'var(--theme-text-muted, #4E4E54)',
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
      className={`rounded-full overflow-hidden bg-[#FFFFFF] border border-[var(--theme-border-strong)] shadow-[var(--theme-shadow)] flex items-center justify-center ${className}`}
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
