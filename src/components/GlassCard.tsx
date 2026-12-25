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
  opacity = 86,
  blur = 20,
  radius = 22,
  className = '',
  style,
  ...rest
}: GlassCardProps) {
  const safeBlur = Math.min(36, Math.max(4, blur));
  const mergedStyle: React.CSSProperties = {
    backgroundColor: 'var(--theme-surface)',
    borderColor: 'var(--theme-border)',
    boxShadow: 'var(--theme-shadow)',
    backdropFilter: `blur(${safeBlur}px) saturate(135%)`,
    WebkitBackdropFilter: `blur(${safeBlur}px) saturate(135%)`,
    borderRadius: `${radius}px`,
    opacity: opacity < 55 ? Math.max(0.72, opacity / 100 + 0.25) : 1,
    ...style,
  };

  return (
    <div
      className={`border transition-colors duration-200 ${className}`}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </div>
  );
}
