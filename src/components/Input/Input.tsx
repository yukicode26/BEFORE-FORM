
import type { ComponentPropsWithRef } from 'react';

type InputProps = ComponentPropsWithRef<'input'> & {
  error?: boolean;
};

export function Input({
  className = '',
  type = 'text',
  error = false,
  ...props
}: InputProps) {
  const baseStyles =
    'w-full rounded-lg border bg-background px-4 py-3 ' +
    'text-foreground placeholder:text-muted ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ' +
    'disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground disabled:placeholder:text-disabled-foreground';

  const border = error ? 'border-error' : 'border-input-border';

  return (
    <input
      type={type}
      aria-invalid={error || undefined}
      className={`${baseStyles} ${border} ${className}`}
      {...props}
    />
  );
}
