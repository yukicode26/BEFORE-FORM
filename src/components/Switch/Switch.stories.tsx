import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Switch } from './Switch';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { description: { component: 'Use Switch for an on or off setting. Use Checkbox for consent or a list of independent selections. Provide a stable, visible label and link extra help with `aria-describedby` when needed. Use `checked` with `onChange` or use `defaultChecked` for native state. Space toggles the setting and the thumb moves between two positions. See ContactForm and use the Theme toolbar to preview both themes.' } },
  },
  args: { label: 'Include a copy' },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole('switch', { name: 'Include a copy' });
    await expect(control).not.toBeChecked();
    await userEvent.click(canvas.getByText('Include a copy'));
    await expect(control).toBeChecked();
    control.focus();
    await userEvent.keyboard('[Space]');
    await expect(control).not.toBeChecked();
  },
};

export const Controlled: Story = {
  args: { checked: true },
  render: function ControlledSwitch(args) {
    const [checked, setChecked] = useState(args.checked ?? false);
    return <Switch {...args} checked={checked} onChange={(event) => setChecked(event.currentTarget.checked)} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole('switch', { name: 'Include a copy' });
    await expect(control).toBeChecked();
    await userEvent.click(canvas.getByText('Include a copy'));
    await expect(control).not.toBeChecked();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultChecked: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole('switch', { name: 'Include a copy' });
    await expect(control).toBeDisabled();
    await userEvent.click(canvas.getByText('Include a copy'));
    await expect(control).toBeChecked();
  },
};
