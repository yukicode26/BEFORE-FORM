
import type { ComponentPropsWithRef } from 'react';

type AlertProps = ComponentPropsWithRef<'div'> & {
  variant?: 'success' | 'error';
};

const variantStyles = {
  success: 'bg-success-light text-success',
  error: 'bg-error-light text-error',
};

export function Alert({
  children,
  variant = 'success',
  className = '',
  ...props
}: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-lg p-4 ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
