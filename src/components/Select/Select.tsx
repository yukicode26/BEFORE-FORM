import type { ComponentPropsWithRef } from 'react';
import { fieldControlStyles } from '../fieldControlStyles';

type SelectProps = ComponentPropsWithRef<'select'> & {
  error?: boolean;
};

export function Select({
  className = '',
  error = false,
  multiple,
  size,
  'aria-invalid': ariaInvalid,
  ...props
}: SelectProps) {
  const isDropdown = !multiple && (size ?? 1) <= 1;

  return (
    <span className="relative block">
      <select
        {...props}
        multiple={multiple}
        size={size}
        aria-invalid={error || ariaInvalid}
        className={`block ${fieldControlStyles} ${error ? 'border-error' : 'border-input-border'} ${isDropdown ? 'peer appearance-none pr-12 forced-colors:appearance-auto forced-colors:pr-4' : ''} ${className}`}
      />
      {isDropdown && (
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 16 16"
          fill="none"
          className={`pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 ${error ? 'text-error' : 'text-muted'} peer-disabled:text-disabled-foreground forced-colors:hidden`}
        >
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}
