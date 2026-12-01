import React from 'react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export function GlassButton({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...rest
}: GlassButtonProps) {
  const sizeClasses =
    size === 'sm'
      ? 'px-3.5 py-2 text-xs min-h-[40px]'
      : size === 'lg'
        ? 'px-6 py-3.5 text-sm min-h-[48px]'
        : 'px-4 py-2.5 text-sm min-h-[44px]';

  const variantClasses =
    variant === 'primary'
      ? 'bg-[#09090B]/92 backdrop-blur-md text-white border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_12px_28px_-8px_rgba(9,9,11,0.42)] hover:bg-black'
      : variant === 'outline'
        ? 'bg-white/45 backdrop-blur-md text-[#09090B] border border-[#09090B]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white/80'
        : variant === 'danger'
          ? 'bg-red-900/90 text-white border border-red-800 hover:bg-red-900'
          : 'ms-glass-button text-[#09090B]';

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-medium whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F6] ${sizeClasses} ${variantClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
