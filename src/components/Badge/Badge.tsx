
import type { ComponentPropsWithRef } from 'react';

type BadgeProps = ComponentPropsWithRef<'span'> & {
  variant?: 'default' | 'success' | 'error';
};

const variantStyles = {
  default: 'bg-primary text-primary-foreground',
  success: 'bg-success-light text-success',
  error: 'bg-error-light text-error',
};

export function Badge({
  children,
  variant = 'default',
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-caption ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
