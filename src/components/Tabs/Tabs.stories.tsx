import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Tabs } from './Tabs';

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { description: { component: 'Use horizontal Tabs for related views on one page. Use links for separate destinations. Supply a group label and stable item IDs. Arrow keys move focus and select the panel by default. Manual activation requires Enter or Space. Use selectedId and onSelectionChange to control selection, or defaultSelectedId for an initial choice. The tab strip scrolls horizontally on narrow screens.' } },
  },
  args: {
    label: 'Preferences',
    defaultSelectedId: 'general',
    items: [
      { id: 'general', label: 'General', content: <p>General preferences</p> },
      { id: 'billing', label: 'Billing', content: <p>Billing preferences</p>, disabled: true },
      { id: 'appearance', label: 'Appearance', content: <p>Appearance preferences</p> },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const general = canvas.getByRole('tab', { name: 'General' });
    const appearance = canvas.getByRole('tab', { name: 'Appearance' });
    await expect(canvas.getByRole('tablist', { name: 'Preferences' })).toBeInTheDocument();
    await expect(canvas.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-disabled', 'true');
    await expect(canvas.getByRole('tabpanel', { name: 'General' })).toHaveTextContent('General preferences');
    await userEvent.click(general);
    await userEvent.keyboard('[ArrowRight]');
    await expect(appearance).toHaveFocus();
    await expect(appearance).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel', { name: 'Appearance' })).toHaveTextContent('Appearance preferences');
  },
};

export const ManualDark: Story = {
  globals: { theme: 'dark', viewport: { value: 'mobile1', isRotated: false } },
  args: { keyboardActivation: 'manual' },
  render: function ControlledTabs(args) {
    const [selectedId, setSelectedId] = useState('general');
    return <Tabs {...args} defaultSelectedId={undefined} selectedId={selectedId} onSelectionChange={setSelectedId} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: 'General' }));
    await userEvent.keyboard('[ArrowRight]');
    const appearance = canvas.getByRole('tab', { name: 'Appearance' });
    await expect(appearance).toHaveFocus();
    await expect(appearance).toHaveAttribute('aria-selected', 'false');
    await expect(canvas.getByRole('tabpanel', { name: 'General' })).toBeVisible();
    await userEvent.keyboard('[Enter]');
    await expect(canvas.getByRole('tabpanel', { name: 'Appearance' })).toBeVisible();
  },
};
