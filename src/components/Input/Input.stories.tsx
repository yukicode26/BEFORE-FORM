
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Input } from './Input';

const meta = {
  title: 'Components/Input',
  component: Input,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          "Use Input for a single-line native input when the parent already provides the label and feedback. Use FormField for a visible label and an inline error, Checkbox for a checkbox, or Textarea for multiline text.",
          "The default `type` is `text`. Native input props such as `name`, `autoComplete`, `required`, `disabled`, `value`, and `defaultValue` are forwarded. Set `error` to show the error border and set `aria-invalid` unless you explicitly supply that attribute.",
          "Provide a visible label linked to a unique `id` where possible, or an accessible name for a standalone input. Placeholder text does not name the control. Link separate help or error text with `aria-describedby`.",
          "See Default for typing, Disabled for a non-interactive field, and Error for an input paired with an error message. The fill, placeholder, border, and focus outline use the current light or dark tokens.",
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    'aria-label': 'Name',
    placeholder: 'Enter your name',
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Name' });
    await userEvent.type(input, 'Sample name');
    await expect(input).toHaveValue('Sample name');
  },
};

export const Disabled: Story = {
  args: {
    'aria-label': 'Name',
    placeholder: 'Enter your name',
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Name' })).toBeDisabled();
  },
};

export const Error: Story = {
  args: {
    'aria-label': 'Email address',
    'aria-describedby': 'input-email-error',
    placeholder: 'Enter your email',
    type: 'email',
    error: true,
  },
  render: (args) => (
    <div className="space-y-2">
      <Input {...args} />
      <p id="input-email-error" className="text-sm text-error">Enter a valid email address.</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email address' });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Enter a valid email address.');
  },
};
