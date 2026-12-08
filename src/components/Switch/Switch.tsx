import type { ComponentPropsWithRef } from 'react';

type SwitchProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'role' | 'children'> & {
  label: string;
};

export function Switch({ label, className = '', ...props }: SwitchProps) {
  return (
    <label className={`inline-flex min-h-11 items-center gap-3 text-body text-foreground ${className}`}>
      <span className="relative inline-flex shrink-0">
        <input {...props} type="checkbox" role="switch" className="peer sr-only" />
        <span
          aria-hidden="true"
          className="h-6 w-11 rounded-full border border-input-border bg-surface peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring peer-disabled:cursor-not-allowed peer-disabled:border-border peer-disabled:bg-disabled"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1 top-1 size-4 rounded-full bg-foreground peer-checked:translate-x-5 peer-checked:bg-primary-foreground peer-disabled:bg-disabled-foreground"
        />
      </span>
      {label}
    </label>
  );
}
