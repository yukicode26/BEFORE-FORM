import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import { Workspace } from './BeforeForm';
const meta = { title: 'BEFORE FORM/Workspace', component: Workspace, tags: ['autodocs'], parameters: { layout: 'fullscreen', a11y: { test: 'error' }, docs: { description: { component: 'Three isolated exploration workspaces sharing deterministic mock data. Starts at Explore with a sample project. New project starts an empty journey. Workflow links preserve draft state. Saves and version restoration are session-only. No AI service is connected.' } } }, args: { concept: 'fieldnotes' } } satisfies Meta<typeof Workspace>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Fieldnotes: Story = { play: async ({ canvasElement }) => {
  const c = within(canvasElement);
  await userEvent.click(c.getByRole('button', { name: 'Refine Quiet Growth ↗' }));
  await userEvent.type(c.getByLabelText('Your creative notes'), 'Keep it welcoming.');
  await userEvent.click(c.getByRole('button', { name: 'Save version' }));
  await userEvent.clear(c.getByLabelText('Your creative notes'));
  await userEvent.click(c.getByRole('button', { name: 'Restore v1' }));
  await expect(c.getByLabelText('Your creative notes')).toHaveValue('Keep it welcoming.');
  await userEvent.click(c.getByRole('button', { name: 'Preview creative brief →' }));
  await expect(c.getByLabelText('Creative brief preview')).toHaveTextContent('Keep it welcoming.');
} };
export const LightTable: Story = { args: { concept: 'light-table' }, play: async ({ canvasElement }) => {
  const c = within(canvasElement);
  await userEvent.click(c.getByRole('button', { name: 'Pin Night Garden' }));
  await expect(c.getByRole('button', { name: 'Pin Night Garden' })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.type(c.getByLabelText('Working notes'), 'Keep the evening feel.');
  await userEvent.click(c.getByRole('button', { name: 'Develop pinned direction →' }));
  await expect(c.getByLabelText('Your creative notes')).toHaveValue('Keep the evening feel.');
} };
export const Viewfinder: Story = { args: { concept: 'viewfinder' } };
export const NewProject: Story = { play: async ({ canvasElement }) => {
  const c = within(canvasElement);
  await userEvent.click(c.getByRole('button', { name: '+ New project' }));
  await expect(c.getByLabelText('Project name')).toHaveValue('');
  await userEvent.click(c.getByRole('button', { name: /03 Explore/ }));
  await expect(c.getByText('Your canvas is waiting.')).toBeVisible();
} };

export const GenerationRetry: Story = { play: async ({ canvasElement }) => {
  const c = within(canvasElement);
  await userEvent.click(c.getByRole('button', { name: '02 Discover' }));
  await userEvent.click(c.getByLabelText('Simulate error (demo test)'));
  await userEvent.click(c.getByRole('button', { name: 'Explore creative directions →' }));
  await waitFor(() => expect(c.getByRole('status')).toHaveTextContent('The simulated generation failed'), { timeout: 3000 });
  await userEvent.click(c.getByLabelText('Simulate error (demo test)'));
  await userEvent.click(c.getByRole('button', { name: 'Explore creative directions →' }));
  await waitFor(() => expect(c.getByRole('button', { name: 'Refine Quiet Growth ↗' })).toBeVisible(), { timeout: 3000 });
} };
