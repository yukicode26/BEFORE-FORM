import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Dialog } from './Dialog';

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    docs: { description: { component: 'Use Dialog for a focused task that needs a modal. Use Accordion for inline disclosure. Give the trigger and dialog clear labels. Pass an optional description and render Cancel or Save actions with the supplied close callback. Use open and onOpenChange for controlled state, or defaultOpen for uncontrolled state. The portal follows the trigger theme. Its content scrolls on small screens, and outside-click dismissal is opt-in.' } },
  },
  args: {
    triggerLabel: 'Open preferences',
    title: 'Preferences',
    description: 'Review your local settings.',
    children: (close) => <Button variant="secondary" onClick={close}>Cancel</Button>,
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, step }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Open preferences' });

    await step('Open the modal and contain focus', async () => {
      await userEvent.click(trigger);
      const dialog = await screen.findByRole('dialog', { name: 'Preferences' });
      await expect(dialog).toHaveAccessibleDescription('Review your local settings.');
      const close = within(dialog).getByRole('button', { name: 'Close' });
      const cancel = within(dialog).getByRole('button', { name: 'Cancel' });
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
      cancel.focus();
      await userEvent.tab();
      await expect(close).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(cancel).toHaveFocus();
    });

    await step('Dismiss by Escape and restore focus', async () => {
      await userEvent.keyboard('[Escape]');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
    });

    await step('Close with either explicit action', async () => {
      for (const name of ['Cancel', 'Close']) {
        await userEvent.click(trigger);
        const dialog = await screen.findByRole('dialog', { name: 'Preferences' });
        await userEvent.click(within(dialog).getByRole('button', { name }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      }
    });

    await step('Keep the dialog open when the backdrop is clicked by default', async () => {
      await userEvent.click(trigger);
      const dialog = await screen.findByRole('dialog', { name: 'Preferences' });
      const overlay = dialog.closest<HTMLElement>('[data-theme]');
      if (!overlay) throw new Error('Expected a themed modal overlay');
      await userEvent.click(overlay);
      await expect(dialog).toBeVisible();
      await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
  },
};

export const ControlledDark: Story = {
  globals: { theme: 'dark', viewport: { value: 'mobile1', isRotated: false } },
  args: { dismissOnOutsideClick: true },
  render: function ControlledDialog(args) {
    const [open, setOpen] = useState(false);
    return <Dialog {...args} open={open} onOpenChange={setOpen} />;
  },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Open preferences' });
    const surface = getComputedStyle(trigger).getPropertyValue('--surface').trim();
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Preferences' });
    const overlay = dialog.closest<HTMLElement>('[data-theme]');
    if (!overlay) throw new Error('Expected a themed modal overlay');
    await expect(canvasElement).not.toContainElement(dialog);
    await expect(overlay).toHaveAttribute('data-theme', 'dark');
    await expect(getComputedStyle(dialog).getPropertyValue('--surface').trim()).toBe(surface);
    await userEvent.click(overlay);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Scrollable: Story = {
  args: {
    defaultOpen: true,
    children: () => <div className="space-y-4">{Array.from({ length: 16 }, (_, index) => (
      <p key={index}>Preference {index + 1}. Review this item before closing the dialog.</p>
    ))}</div>,
  },
};
