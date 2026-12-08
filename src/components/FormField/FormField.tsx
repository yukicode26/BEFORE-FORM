
import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { Input } from '../Input/Input';

type FormFieldProps = ComponentPropsWithRef<'input'> & {
  label: string;
  errorMessage?: string;
};

export function FormField({
  label,
  errorMessage,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: FormFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${generatedId}-error`;
  const hasError = Boolean(errorMessage);
  const descriptionIds: string[] = describedBy?.match(/[^\t\n\f\r ]+/g) ?? [];
  if (hasError) descriptionIds.push(errorId);
  const description = [...new Set(descriptionIds)].join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-foreground">
        {label}
      </label>

      <Input
        {...props}
        id={inputId}
        error={hasError}
        aria-describedby={description}
        aria-invalid={hasError || ariaInvalid}
      />

      {errorMessage && (
        <p id={errorId} className="text-sm text-error">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
