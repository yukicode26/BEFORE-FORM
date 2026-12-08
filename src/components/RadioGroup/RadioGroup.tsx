import type { ComponentPropsWithRef } from 'react';

type RadioGroupProps = Omit<ComponentPropsWithRef<'fieldset'>, 'children' | 'defaultValue'> & {
  legend: string;
  name: string;
  options: readonly { value: string; label: string; disabled?: boolean }[];
  defaultValue?: string;
  required?: boolean;
};

export function RadioGroup({
  legend,
  name,
  options,
  defaultValue,
  required,
  className = '',
  ...props
}: RadioGroupProps) {
  return (
    <fieldset {...props} name={name} className={`min-w-0 ${className}`}>
      <legend className="text-caption font-medium text-foreground">{legend}</legend>
      {options.map(({ label, value, disabled }) => (
        <label key={value} className="flex min-h-11 items-center gap-2 py-2 text-body text-foreground">
          <input
            type="radio"
            name={name}
            value={value}
            defaultChecked={value === defaultValue}
            disabled={disabled}
            required={required && !disabled}
            className="size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:accent-disabled-foreground"
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
