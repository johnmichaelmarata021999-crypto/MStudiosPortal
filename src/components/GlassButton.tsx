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
      ? 'px-4 py-2 text-sm min-h-[44px]'
      : size === 'lg'
        ? 'px-6 py-3.5 text-[17px] min-h-[56px]'
        : 'px-5 py-2.5 text-[15px] min-h-[48px]';

  const variantClasses =
    variant === 'primary'
      ? 'ms-primary-btn font-semibold'
      : variant === 'outline'
        ? 'bg-[var(--theme-surface)] text-[var(--theme-text)] border border-[var(--theme-border-strong)] hover:bg-[var(--theme-surface-hover)] hover:border-[var(--theme-accent)] font-medium'
        : variant === 'danger'
          ? 'bg-red-700 text-white border border-red-800 hover:bg-red-800 font-semibold'
          : 'ms-glass-button font-medium';

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-2xl whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-[3px] focus-visible:outline-[var(--theme-focus)] focus-visible:outline-offset-2 ${sizeClasses} ${variantClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
