
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { expect, fn, userEvent, within } from 'storybook/test';


const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          "Use Button for actions such as saving or submitting a form. Use an anchor or a router link when the destination is a URL.",
          "Choose `primary` for the main action or `secondary` for a supporting action. Sizes are `small`, `medium` (the default), and `large`. Native button props are forwarded. The default `type` is `button`, so set `type=\"submit\"` for a form submit action.",
          "Give the button a clear accessible name and preserve its keyboard focus outline. Both `disabled` and `loading` prevent activation. Loading also sets `aria-busy` and replaces the visible label with “Loading...”.",
          "See the Primary, Secondary, Disabled, and Loading stories. Pair a primary Save with a secondary Cancel in the parent layout. Both variants use theme-specific colours. The Secondary Dark story is fixed to dark for comparison.",
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
  },
} satisfies Meta<typeof Button>;


export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Click me',
  },
};

function contrast(first: string, second: string) {
  function luminance(color: string) {
    const channels = color.match(/[\d.]+/g)?.slice(0, 3) ?? [];
    if (channels.length !== 3) throw new Error(`Expected a computed RGB colour, received ${color}`);
    return channels.reduce((sum, channel, index) => {
      const value = Number(channel) / 255;
      const linear = value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      return sum + linear * [0.2126, 0.7152, 0.0722][index];
    }, 0);
  }
  const a = luminance(first) + 0.05;
  const b = luminance(second) + 0.05;
  return Math.max(a, b) / Math.min(a, b);
}

export const Secondary: Story = {
  parameters: { a11y: { test: 'error' } },
  args: {
    children: 'Cancel',
    variant: 'secondary',
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Cancel' });
    const theme = button.closest('[data-theme]');
    if (!theme) throw new Error('Expected a themed story canvas');
    const { backgroundColor, color, borderTopColor } = getComputedStyle(button);
    await expect(contrast(color, backgroundColor)).toBeGreaterThanOrEqual(4.5);
    await expect(contrast(borderTopColor, backgroundColor)).toBeGreaterThanOrEqual(3);
    await expect(contrast(borderTopColor, getComputedStyle(theme).backgroundColor)).toBeGreaterThanOrEqual(3);
  },
};

export const SecondaryDark: Story = {
  ...Secondary,
  globals: { theme: 'dark' },
};

export const Disabled: Story = {
  args: {
    children: 'Submit',
    disabled: true,
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Submit' });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Clickable: Story = {
  parameters: { a11y: { test: 'error' } },
  args: {
    children: 'Click me',
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Click me' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};


export const Loading: Story = {
  args: {
    children: 'Submit',
    loading: true,
    onClick: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Loading...' });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};


