
import type { ComponentPropsWithRef } from 'react';

type CardProps = ComponentPropsWithRef<'div'>;

export function Card({
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-lg border border-border bg-surface p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
