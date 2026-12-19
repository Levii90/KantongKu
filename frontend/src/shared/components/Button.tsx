import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#1E3A8A] hover:bg-[#172554] text-white shadow-sm shadow-[#1E3A8A]/20 focus:ring-[#1E3A8A]/30 dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] dark:shadow-[#3B82F6]/25 dark:focus:ring-[#3B82F6]/40',
  secondary:
    'border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 focus:ring-slate-300 dark:border-white/[0.08] dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-200 dark:focus:ring-slate-700',
  danger:
    'bg-rose-600 hover:bg-rose-500 text-white shadow-sm shadow-rose-600/20 focus:ring-rose-500/40',
  ghost:
    'text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:ring-slate-300 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70 dark:focus:ring-slate-700',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs rounded-full',
  md: 'px-4 py-2.5 text-xs rounded-full',
  lg: 'px-5 py-3 text-sm rounded-full',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98] ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isLoading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
