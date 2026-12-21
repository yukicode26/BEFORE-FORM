import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { FieldnotesRefined } from './FieldnotesRefined';

const meta = {
  title: 'BEFORE FORM/Fieldnotes Refined', component: FieldnotesRefined, tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen', a11y: { test: 'error' },
    docs: { description: { component: 'Stage 2 extends the Fieldnotes notebook without altering the Stage 1 prototypes. Lock any of five independent elements, regenerate unlocked choices, compare and remix original directions, inspect append-only history, and approve exact choices before handoff. Restoration clears approvals and creates a new version. Context or feedback edits require a fresh review. State is local to this mounted prototype; reloading resets it. AI is a deterministic mock behind a validated provider interface. No live service or credentials.' } },
  },
} satisfies Meta<typeof FieldnotesRefined>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Studio: Story = {};
export const LocksAndRegeneration: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const palette = canvasElement.querySelector('[data-element="palette"]')!;
    const previous = palette.querySelector('.element-palette')!.textContent;
    await userEvent.click(c.getByLabelText('Lock colour palette'));
    await userEvent.click(c.getByRole('button', { name: 'Regenerate unlocked' }));
    await waitFor(() => expect(c.getByRole('status')).toHaveTextContent('New draft ready'), { timeout: 4000 });
    await expect(palette.querySelector('.element-palette')).toHaveTextContent(previous!);
    await expect(canvasElement.querySelector('[data-element="typography"]')).toHaveTextContent('Arial Black');
  },
};
export const Remix: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByLabelText('Lock colour palette'));
    await userEvent.click(c.getByRole('button', { name: '04 Remix' }));
    await expect(c.getByRole('button', { name: 'Borrow colour palette from Night Garden' })).toBeDisabled();
    await userEvent.click(c.getByRole('button', { name: 'Borrow typography from Night Garden' }));
    await userEvent.selectOptions(c.getByLabelText('Art direction'), '2');
    await userEvent.click(c.getByRole('button', { name: 'Apply remix as new draft' }));
    await expect(c.getByRole('status')).toHaveTextContent('Your original directions are unchanged');
    await userEvent.click(c.getByRole('button', { name: 'Review working draft →' }));
    await expect(canvasElement.querySelector('[data-element="palette"]')).toHaveTextContent('#173D32');
    await expect(canvasElement.querySelector('[data-element="typography"]')).toHaveTextContent('Night Garden');
    await expect(canvasElement.querySelector('[data-element="artDirection"]')).toHaveTextContent('Common Ground');
  },
};
export const History: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Approve current draft' }));
    await userEvent.click(c.getByRole('button', { name: '05 History' }));
    await userEvent.click(c.getByRole('button', { name: 'Restore v1' }));
    await expect(c.getByRole('status')).toHaveTextContent('Version 1 restored as v3');
    await expect(c.getByRole('heading', { name: 'Approved all current decisions' })).toBeVisible();
    await userEvent.click(c.getByRole('button', { name: 'Inspect v2' }));
    await expect(c.getAllByText(/Approved in this snapshot/)).toHaveLength(5);
    await waitFor(() => expect(c.getByRole('complementary', { name: 'Version 2 snapshot' })).toHaveFocus());
  },
};
export const Handoff: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: '06 Handoff' }));
    await expect(c.getByRole('button', { name: 'Copy approved handoff' })).toBeDisabled();
    await expect(c.getByLabelText('Structured developer handoff')).not.toHaveTextContent('#173D32');
    await userEvent.click(c.getByRole('button', { name: 'Review decisions' }));
    await userEvent.click(c.getByRole('button', { name: 'Approve current draft' }));
    await userEvent.click(c.getByRole('button', { name: '06 Handoff' }));
    await expect(c.getByRole('button', { name: 'Copy approved handoff' })).toBeEnabled();
    await expect(c.getByLabelText('Structured developer handoff')).toHaveTextContent('#173D32');
  },
};
export const UnsavedFeedback: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Approve current draft' }));
    await userEvent.type(c.getByLabelText('Creative feedback'), 'Show opening hours first.');
    await expect(c.getByRole('button', { name: 'Regenerate unlocked' })).toBeDisabled();
    await userEvent.click(c.getByRole('button', { name: '06 Handoff' }));
    await expect(c.getByRole('button', { name: 'Download approved .txt' })).toBeDisabled();
    await userEvent.click(c.getByRole('button', { name: 'Review decisions' }));
    await userEvent.click(c.getByRole('button', { name: 'Save feedback' }));
    await expect(c.getAllByText('Needs review')).toHaveLength(5);
  },
};
