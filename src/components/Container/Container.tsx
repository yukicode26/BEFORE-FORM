import type { ComponentPropsWithRef } from 'react';

type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export type ContainerProps = ComponentPropsWithRef<'div'> & {
  /** Maximum width, including horizontal padding. */
  size?: ContainerSize;
};

const widths: Record<ContainerSize, string> = {
  sm: 'max-w-xl',
  md: 'max-w-3xl',
  lg: 'max-w-5xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
};

export function Container({ size = 'lg', className = '', ...props }: ContainerProps) {
  return (
    <div
      {...props}
      className={`mx-auto w-full min-w-0 px-4 sm:px-6 lg:px-8 ${widths[size]} ${className}`}
    />
  );
}
