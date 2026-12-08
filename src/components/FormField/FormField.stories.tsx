
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { FormField } from './FormField';

const meta = {
  title: 'Components/FormField',
  component: FormField,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          "Use FormField for a text-like input that needs a visible label, with optional inline validation feedback. Use Input when another component already owns the label and description. For consent or a boolean option, use Checkbox.",
          "Pass a required string `label` and an optional string `errorMessage`. Native input props such as `type`, `name`, `required`, and `disabled` go to the underlying Input. The parent or the browser handles validation.",
          "The label is linked to the input automatically. If you supply an `id`, keep it unique. An error marks the input invalid, and the component adds its error ID to any existing `aria-describedby` IDs.",
          "See Error for a separate hint plus an error, and Multiple Fields for repeated fields. Compose fields inside a form or Card. Labels and error text use the current theme, and the input keeps its themed focus and disabled styles.",
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof FormField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Email address',
    placeholder: 'Enter your email',
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Email address');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(input).not.toHaveAttribute('aria-describedby');
  },
};

export const Error: Story = {
  parameters: { a11y: { test: 'error' } },
  args: {
    id: 'form-field-email',
    label: 'Email address',
    placeholder: 'Enter your email',
    errorMessage: 'Please enter a valid email address.',
    'aria-describedby': 'email-hint email-hint',
    'aria-invalid': false,
  },
  render: (args) => (
    <div>
      <p id="email-hint">Use your work email.</p>
      <FormField {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Email address');
    const hint = canvas.getByText('Use your work email.');
    const error = canvas.getByText('Please enter a valid email address.');

    await expect(input).toHaveAttribute('id', 'form-field-email');
    await expect(input).toHaveAttribute('aria-describedby', `${hint.id} ${error.id}`);
    await expect(input).toHaveAccessibleDescription('Use your work email. Please enter a valid email address.');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
  },
};

export const MultipleFields: Story = {
  args: { label: 'First email' },
  render: (args) => (
    <div className="space-y-4">
      <FormField {...args} errorMessage="First email is required." />
      <FormField label="Second email" errorMessage="Second email is required." />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByLabelText('First email');
    const second = canvas.getByLabelText('Second email');
    const firstError = canvas.getByText('First email is required.');
    const secondError = canvas.getByText('Second email is required.');
    const ids = [first.id, second.id, firstError.id, secondError.id];

    await expect(ids).not.toContain('');
    await expect(new Set(ids).size).toBe(ids.length);
    await expect(first).toHaveAccessibleDescription('First email is required.');
    await expect(second).toHaveAccessibleDescription('Second email is required.');
  },
};
