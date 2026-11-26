import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  iconRight,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'relative inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050811] disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none whitespace-nowrap active:scale-[0.98]';

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-1.5 rounded-lg gap-1.5 min-h-[36px]',
    md: 'text-sm px-5 py-2.5 rounded-lg gap-2 min-h-[42px]',
    lg: 'text-base px-7 py-3.5 rounded-xl gap-2.5 min-h-[48px]',
  };

  const variantStyles = {
    primary:
      'bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold shadow-[0_0_24px_-4px_rgba(34,211,238,0.45)] hover:shadow-[0_0_30px_-2px_rgba(34,211,238,0.65)] hover:-translate-y-0.5 border border-cyan-300/40',
    secondary:
      'bg-slate-900/80 hover:bg-slate-800/90 text-slate-100 border border-slate-700/80 hover:border-cyan-400/40 shadow-sm backdrop-blur-md',
    outline:
      'bg-transparent hover:bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400/60 transition-colors',
    ghost:
      'bg-transparent hover:bg-slate-800/60 text-slate-300 hover:text-white transition-colors',
    danger:
      'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 hover:text-rose-200 border border-rose-500/40 hover:border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.2)] transition-colors',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-current" />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {icon && <span className="shrink-0">{icon}</span>}
          <span>{children}</span>
          {iconRight && <span className="shrink-0">{iconRight}</span>}
        </>
      )}
    </button>
  );
};
