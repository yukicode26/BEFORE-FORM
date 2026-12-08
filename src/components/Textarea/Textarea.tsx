import type { ComponentPropsWithRef } from 'react';
import { fieldControlStyles } from '../fieldControlStyles';

type TextareaProps = ComponentPropsWithRef<'textarea'> & {
  error?: boolean;
};

export function Textarea({
  className = '',
  error = false,
  'aria-invalid': ariaInvalid,
  ...props
}: TextareaProps) {
  return (
    <textarea
      {...props}
      aria-invalid={error || ariaInvalid}
      className={`${fieldControlStyles} placeholder:text-muted disabled:placeholder:text-disabled-foreground ${error ? 'border-error' : 'border-input-border'} ${className}`}
    />
  );
}
