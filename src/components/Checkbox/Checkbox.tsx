
import type { ComponentPropsWithRef } from 'react';

type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type'> & {
  label: string;
};

export function Checkbox({
  label,
  className = '',
  ...props
}: CheckboxProps) {
  return (
    <label className="inline-flex min-h-11 items-center gap-2 py-2.5">
      <input
        type="checkbox"
        className={`h-4 w-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:accent-disabled-foreground ${className}`}
        {...props}
      />
      <span className="text-body text-foreground">
        {label}
      </span>
    </label>
  );
}
