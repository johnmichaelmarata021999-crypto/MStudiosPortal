import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  opacity?: number;
  blur?: number;
  radius?: number;
  className?: string;
}

export function GlassCard({
  children,
  opacity = 74,
  blur = 20,
  radius = 24,
  className = '',
  style,
  ...rest
}: GlassCardProps) {
  const alpha = Math.min(0.96, Math.max(0.25, opacity / 100));
  const mergedStyle: React.CSSProperties = {
    background: `linear-gradient(145deg, rgba(255, 255, 255, ${alpha}) 0%, rgba(244, 244, 246, ${Math.max(0.22, alpha - 0.16)}) 100%)`,
    backdropFilter: `blur(${blur}px) saturate(145%)`,
    WebkitBackdropFilter: `blur(${blur}px) saturate(145%)`,
    borderRadius: `${radius}px`,
    ...style,
  };

  return (
    <div
      className={`border border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(9,9,11,0.05),0_22px_48px_-16px_rgba(9,9,11,0.16),0_0_0_1px_rgba(9,9,11,0.08)] ${className}`}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </div>
  );
}
