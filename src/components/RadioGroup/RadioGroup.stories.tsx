import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { RadioGroup } from './RadioGroup';

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { description: { component: 'Use RadioGroup when exactly one choice from a short list should be visible. Use Select for a longer list or Checkbox for independent choices. Supply a visible legend, a name unique to the group in its form, and distinct option values. Native radios handle arrow keys, required validation, and form reset. See ContactForm and use the Theme toolbar to preview both themes.' } },
  },
  args: {
    legend: 'Reply method',
    name: 'reply',
    required: true,
    options: [
      { value: 'email', label: 'Email' },
      { value: 'phone', label: 'Phone (unavailable)', disabled: true },
      { value: 'none', label: 'No reply' },
    ],
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Required: Story = {
  play: async ({ canvasElement }) => {
    const group = within(within(canvasElement).getByRole('group', { name: 'Reply method' }));
    const email = group.getByRole('radio', { name: 'Email' });
    const noReply = group.getByRole('radio', { name: 'No reply' });
    await expect(email).toBeInvalid();
    await expect(group.getByRole('radio', { name: 'Phone (unavailable)' })).toBeDisabled();
    await userEvent.click(email);
    await expect(email).toBeChecked();
    await userEvent.keyboard('[ArrowRight]');
    await expect(noReply).toHaveFocus();
    await expect(noReply).toBeChecked();
    await expect(email).not.toBeChecked();
    await expect(noReply).toBeValid();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'email' },
  play: async ({ canvasElement }) => {
    const email = within(canvasElement).getByRole('radio', { name: 'Email' });
    await expect(email).toBeChecked();
    await expect(email).toBeDisabled();
  },
};
