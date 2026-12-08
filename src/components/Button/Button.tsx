
import type { ComponentPropsWithRef } from 'react';

type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
};

export function Button({
  children,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const baseStyles =
    'rounded-lg cursor-pointer ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ' +
    'disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground';

  const variants = {
    primary: 'bg-primary text-primary-foreground enabled:hover:bg-primary-hover',
    secondary:
      'border border-input-border bg-surface text-foreground ' +
      'enabled:hover:bg-secondary-hover enabled:active:bg-secondary-active enabled:active:border-foreground ' +
      'disabled:border-border',
  };

  const sizes = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-6 py-3 text-base',
    large: 'px-8 py-4 text-lg',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
}
