import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Accordion } from './Accordion';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { description: { component: 'Use Accordion for related sections that may be collapsed inline. Use Tabs when users should switch between peer views. Supply a title, ID, and content for each item. Set headingLevel to fit the page outline. Enter and Space toggle the focused trigger. Use allowMultiple for independent expansion and defaultExpandedIds for the initial state.' } },
  },
  args: {
    items: [
      { id: 'general', title: 'General', content: <p>General help content</p> },
      { id: 'privacy', title: 'Privacy', content: <p>Privacy help content</p> },
      { id: 'billing', title: 'Billing', content: <p>Billing help content</p>, disabled: true },
    ],
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const general = within(canvas.getByRole('heading', { name: 'General', level: 3 })).getByRole('button');
    const privacy = canvas.getByRole('button', { name: 'Privacy' });
    await expect(canvas.getByRole('button', { name: 'Billing' })).toBeDisabled();
    general.focus();
    await userEvent.keyboard('[Enter]');
    await expect(general).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('General help content')).toBeVisible();
    await userEvent.tab();
    await expect(privacy).toHaveFocus();
    await userEvent.keyboard('[Space]');
    await expect(general).toHaveAttribute('aria-expanded', 'false');
    await expect(privacy).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('[Space]');
    await expect(privacy).toHaveAttribute('aria-expanded', 'false');
  },
};

export const MultipleDark: Story = {
  globals: { theme: 'dark', viewport: { value: 'mobile1', isRotated: false } },
  args: { allowMultiple: true, defaultExpandedIds: ['general'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Privacy' }));
    await expect(canvas.getByText('General help content')).toBeVisible();
    await expect(canvas.getByText('Privacy help content')).toBeVisible();
  },
};
