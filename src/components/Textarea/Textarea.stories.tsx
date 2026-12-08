import { useId } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Textarea } from './Textarea';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { description: { component: 'Use Textarea for multiline text. Use FormField for a single-line input. Link a visible label to the textarea ID and link help or errors via `aria-describedby`. The `error` prop marks the control invalid. Native props, resizing, and form validation are preserved. See ContactForm for composition and use the Theme toolbar to preview both themes.' } },
  },
  args: { rows: 4, required: true },
  render: function Field(args) {
    const id = useId();
    return (
      <div className="grid gap-2">
        <label htmlFor={id}>Message</label>
        <Textarea {...args} id={id} aria-describedby={`${id}-description`} />
        <p id={`${id}-description`} className={args.error ? 'text-error' : 'text-muted'}>
          {args.error ? 'Enter a message before submitting.' : 'Use sample details only.'}
        </p>
      </div>
    );
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Message' });
    await expect(field).toHaveAccessibleDescription('Use sample details only.');
    await expect(field).toBeInvalid();
    await userEvent.type(field, 'First line{Enter}Second line');
    await expect(field).toHaveValue('First line\nSecond line');
    await expect(field).toBeValid();
  },
};

export const Error: Story = {
  args: { error: true, required: false },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Message' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription('Enter a message before submitting.');
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Read-only example' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Message' })).toBeDisabled();
  },
};
