import type { ComponentPropsWithRef } from 'react';

type SectionSpacing = 'sm' | 'md' | 'lg' | 'xl';

export type SectionProps = ComponentPropsWithRef<'section'> & {
  /** Vertical padding per side, with more space from the sm breakpoint. */
  spacing?: SectionSpacing;
  /** Background role in the active theme. */
  variant?: 'default' | 'surface';
};

const verticalPadding: Record<SectionSpacing, string> = {
  sm: 'py-6 sm:py-8',
  md: 'py-8 sm:py-12',
  lg: 'py-12 sm:py-16',
  xl: 'py-16 sm:py-24',
};

export function Section({ spacing = 'md', variant = 'default', className = '', ...props }: SectionProps) {
  return (
    <section
      {...props}
      className={`${variant === 'surface' ? 'bg-surface' : 'bg-background'} text-foreground ${verticalPadding[spacing]} ${className}`}
    />
  );
}
