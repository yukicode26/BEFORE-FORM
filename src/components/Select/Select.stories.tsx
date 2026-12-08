import { useId } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Select } from './Select';

const meta = {
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { description: { component: 'Use Select for a list of native options. Use RadioGroup when a short list should stay visible. Supply option or optgroup children, link a visible label with an ID, and associate help or errors via `aria-describedby`. The `error` prop marks the control invalid. The decorative chevron is used for single-choice dropdowns. Forced colours and listboxes retain native appearance. See ContactForm and use the Theme toolbar to preview both themes.' } },
  },
  args: { defaultValue: '', required: true },
  render: function Field(args) {
    const id = useId();
    return (
      <div className="grid gap-2">
        <label htmlFor={id}>Topic</label>
        <Select {...args} id={id} aria-describedby={`${id}-description`}>
          <option value="" disabled>Choose a topic</option>
          <optgroup label="Product">
            <option value="feedback">Feedback</option>
            <option value="question">Question</option>
          </optgroup>
        </Select>
        <p id={`${id}-description`} className={args.error ? 'text-error' : 'text-muted'}>
          {args.error ? 'Choose a topic before submitting.' : 'Choose the topic that best fits your message.'}
        </p>
      </div>
    );
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const GroupedOptions: Story = {
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('combobox', { name: 'Topic' });
    const chevron = field.parentElement?.querySelector('svg');
    if (!chevron) throw new globalThis.Error('Expected a decorative chevron');
    await expect(chevron).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(chevron).pointerEvents).toBe('none');
    if (matchMedia('(forced-colors: active)').matches) {
      await expect(chevron).not.toBeVisible();
      await expect(getComputedStyle(field).appearance).toBe('auto');
    } else {
      const control = field.getBoundingClientRect();
      const icon = chevron.getBoundingClientRect();
      await expect(icon.width).toBeCloseTo(16);
      await expect(icon.height).toBeCloseTo(16);
      await expect(control.right - icon.right).toBeCloseTo(16);
      await expect(icon.top + icon.height / 2).toBeCloseTo(control.top + control.height / 2);
    }
    await expect(field).toHaveAccessibleDescription('Choose the topic that best fits your message.');
    await expect(within(field).getByRole('group', { name: 'Product' })).toBeInTheDocument();
    await expect(field).toBeInvalid();
    await userEvent.selectOptions(field, 'feedback');
    await expect(field).toHaveValue('feedback');
    await expect(field).toBeValid();
  },
};

export const Error: Story = {
  args: { error: true },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('combobox', { name: 'Topic' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription('Choose a topic before submitting.');
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'feedback' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('combobox', { name: 'Topic' })).toBeDisabled();
  },
};

export const Multiple: Story = {
  args: { multiple: true, defaultValue: [], size: 3 },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('listbox', { name: 'Topic' });
    await userEvent.selectOptions(field, ['feedback', 'question']);
    await expect(field).toHaveValue(['feedback', 'question']);
    await expect(field.parentElement?.querySelector('svg')).toBeNull();
  },
};
