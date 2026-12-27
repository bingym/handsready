import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'outline';
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', asChild, children, ...props }, ref) => {
    const variants = {
      default: 'bg-white text-slate-900 border border-slate-300 hover:bg-slate-50',
      primary: 'bg-slate-900 text-white hover:bg-slate-800',
      secondary: 'bg-slate-200 text-slate-900 hover:bg-slate-300',
      outline: 'border border-slate-300 bg-white hover:bg-slate-50',
    };

    if (asChild) {
      return <span className={cn('inline-block', className)}>{children}</span>;
    }

    return (
      <button
        type="button"
        className={cn(
          'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
          variants[variant],
          className,
        )}
        ref={ref}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
