import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import { Application } from './Application';
import { MemoryStorageAdapter } from './storage';
import { ProjectStore } from './store';
import { remixFixture } from './remix.fixtures';
import { encodeLibrary } from './schema';

const meta = {
  title: 'BEFORE FORM/Application Foundation', component: Application, tags: ['autodocs'],
  parameters: { layout: 'fullscreen', a11y: { test: 'error' }, docs: { description: { component: 'Stage 3 project management using the approved Fieldnotes workspace. Stories use isolated in-memory storage; the application route uses localStorage. Projects autosave drafts, history, locks, approvals, handoffs and mock usage. JSON import always creates a new identity. Delete and recovery operations require confirmation. Corrupt/incompatible data is preserved until explicit recovery. Stage 8 Remix selectors also expose all successful saved proposal sets with collision-free references. Manual Remix records the exact generation and direction for each borrowed element; approved handoff exports retain that provenance. Original proposal sets and legacy selections remain read-only and available. No AI request is required.' } } },
  render: function Render() { const [store] = useState(() => new ProjectStore(new MemoryStorageAdapter())); return <Application store={store} />; },
} satisfies Meta<typeof Application>;
export default meta;
type Story = StoryObj<typeof meta>;
export const EmptyLibrary: Story = {};
export const ProjectLifecycle: Story = { play: async ({ canvasElement }) => {
  const c = within(canvasElement), body = within(canvasElement.ownerDocument.body);
  const input = await c.findByLabelText('New project name');
  await userEvent.type(input, 'A new studio');
  await userEvent.click(c.getByRole('button', { name: 'Create project' }));
  await userEvent.click(await c.findByRole('button', { name: 'Projects' }));
  const row = c.getByRole('article', { name: 'A new studio' });
  await userEvent.click(within(row).getByRole('button', { name: 'Rename' }));
  const rename = await body.findByRole('dialog', { name: 'Rename project' });
  await userEvent.clear(within(rename).getByLabelText('Project name'));
  await userEvent.type(within(rename).getByLabelText('Project name'), ' ');
  await userEvent.click(within(rename).getByRole('button', { name: 'Save name' }));
  await expect(within(rename).getByRole('alert')).toHaveTextContent('between 1 and 120');
  await userEvent.clear(within(rename).getByLabelText('Project name'));
  await userEvent.type(within(rename).getByLabelText('Project name'), 'Renamed studio');
  await userEvent.click(within(rename).getByRole('button', { name: 'Save name' }));
  const renamed = await c.findByRole('article', { name: 'Renamed studio' });
  await userEvent.click(within(renamed).getByRole('button', { name: 'Duplicate' }));
  await expect(c.getAllByRole('article')).toHaveLength(2);
  const copy = c.getByRole('article', { name: 'Renamed studio (copy)' });
  await userEvent.click(within(copy).getByRole('button', { name: 'Delete' }));
  const dialog = await body.findByRole('dialog', { name: 'Delete project?' });
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
  await expect(c.getAllByRole('article')).toHaveLength(2);
  await userEvent.click(within(copy).getByRole('button', { name: 'Delete' }));
  await userEvent.click(within(await body.findByRole('dialog', { name: 'Delete project?' })).getByRole('button', { name: 'Delete project' }));
  await expect(c.getAllByRole('article')).toHaveLength(1);
} };
export const SavedWorkspace: Story = { play: async ({ canvasElement }) => {
  const c = within(canvasElement);
  await userEvent.click(await c.findByRole('button', { name: 'Create AFTER HOURS sample' }));
  await userEvent.click(c.getByLabelText('Lock colour palette', { exact: true }));
  await waitFor(() => expect(c.getByText('Saved on this device')).toBeVisible());
  await userEvent.click(c.getByRole('button', { name: 'Projects' }));
  await userEvent.click(c.getByRole('button', { name: 'AFTER HOURS' }));
  await expect(c.getByLabelText('Lock colour palette', { exact: true })).toBeChecked();
} };
export const PendingInputsPersist: Story = { play: async ({ canvasElement }) => {
  const c=within(canvasElement);
  await userEvent.click(await c.findByRole('button',{name:'Create AFTER HOURS sample'}));
  await userEvent.type(c.getByLabelText('Creative feedback'), 'Keep the care advice clear.');
  await waitFor(()=>expect(c.getByText('Saved on this device')).toBeVisible());
  await userEvent.click(c.getByRole('button',{name:'Projects'}));
  await userEvent.click(c.getByRole('button',{name:'AFTER HOURS'}));
  await expect(c.getByLabelText('Creative feedback')).toHaveValue('Keep the care advice clear.');
  await expect(c.getByRole('button',{name:'Approve current draft'})).toBeDisabled();
} };
export const CorruptStorage: Story = {
  render: function Render() { const [store]=useState(()=>{const adapter=new MemoryStorageAdapter();adapter.raw='corrupt original';return new ProjectStore(adapter);});return <Application store={store}/>; },
  play:async({canvasElement})=>{ const c=within(canvasElement);await expect(await c.findByRole('alert')).toHaveTextContent('Original data is untouched'); },
};
export const FailedStorage: Story = {
  render: function Render() { const [store]=useState(()=>{const adapter=new MemoryStorageAdapter();adapter.write=async()=>{throw new Error('Storage quota reached');};return new ProjectStore(adapter);});return <Application store={store}/>; },
  play:async({canvasElement})=>{const c=within(canvasElement);await userEvent.click(await c.findByRole('button',{name:'Create AFTER HOURS sample'}));await expect(await c.findByRole('alert')).toHaveTextContent('not saved');await expect(c.getByRole('button',{name:'Export project JSON'})).toBeEnabled();},
};
export const GenerateDirectionSet: Story = { parameters: { docs: { description: { story: 'Stage 4A: Mock is the default. Three proposals are reviewed and saved as an independent project; the original notebook and its lock remain unchanged. No server or live API is used.' } } }, play: async ({ canvasElement }) => {
  const c = within(canvasElement);
  await userEvent.click(await c.findByRole('button', { name: 'Create AFTER HOURS sample' }));
  await userEvent.click(c.getByLabelText('Lock colour palette', { exact: true }));
  await userEvent.click(c.getByText('Generate three creative directions', { exact: false, selector: 'summary' }));
  await expect(c.getByLabelText('Direction generation mode')).toHaveValue('mock');
  await userEvent.click(c.getByRole('button', { name: /^Generate three directions$/ }));
  await userEvent.click(await c.findByRole('button', { name: 'Keep directions as a new project draft' }));
  await expect(c.getByLabelText('Lock colour palette', { exact: true })).toBeChecked();
  await userEvent.click(c.getByRole('button', { name: 'Projects' }));
  await expect(c.getAllByRole('article')).toHaveLength(2);
} };
export const OpenRecordedLiveReview: Story = { parameters: { docs: { description: { story: 'The same production preview entry point opens the saved real Stage 4B response locally, without generation or replacing existing projects. Reopening selects the same notebook.' } } }, play: async ({ canvasElement }) => {
  const c=within(canvasElement);
  await userEvent.type(await c.findByLabelText('New project name'),'My existing project');await userEvent.click(c.getByRole('button',{name:'Create project'}));
  await userEvent.click(c.getByRole('button',{name:'Open saved Claude directions'}));
  await expect(await c.findByRole('heading',{name:'Lamplight Greenhouse'})).toBeVisible();await expect(c.getByText(/Live AI response/)).toBeVisible();
  await expect(c.getByLabelText('Direction generation mode')).toHaveValue('mock');await expect(c.getByLabelText('Claude model')).toHaveValue('claude-haiku-5-5');
  await userEvent.click(c.getByRole('button',{name:'Inspect Field Notes Studio'}));await expect(c.getByText('Colour palette · Locked — preserved')).toBeVisible();
  await userEvent.click(c.getByRole('button',{name:'Open saved Claude directions'}));await userEvent.click(c.getByRole('button',{name:'Projects'}));
  await expect(c.getByRole('article',{name:'My existing project'})).toBeVisible();await expect(c.getAllByRole('article')).toHaveLength(2);
} };
export const ProjectsCompareNavigation:Story={play:async({canvasElement})=>{
 const c=within(canvasElement);await userEvent.click(await c.findByRole('button',{name:'Open saved Claude directions'}));await c.findByRole('heading',{name:'Lamplight Greenhouse'});
 await userEvent.click(c.getByRole('button',{name:'Projects'}));const row=c.getByRole('article',{name:'AFTER HOURS — Claude live review'});await expect(within(row).getByText(/Lamplight Greenhouse · Field Notes Studio · Night Shift Market/)).toBeVisible();
 await userEvent.click(within(row).getByRole('button',{name:'Compare saved directions'}));
 for(const name of ['Lamplight Greenhouse','Field Notes Studio','Night Shift Market'])await expect(c.getByRole('heading',{name})).toBeVisible();
 await expect(c.getByRole('heading',{name:'Generated directions'})).toHaveFocus();await expect(c.getByRole('link',{name:/BEFORE FORM Fieldnotes/})).toHaveAttribute('href','/?concept=fieldnotes-app&view=projects');
 await userEvent.click(c.getByRole('button',{name:'Inspect Night Shift Market'}));await expect(c.getByRole('region',{name:'Current and selected proposal comparison'})).toBeVisible();
}};
export const SavedProposalRemix: Story = {
  parameters: { docs: { description: { story: 'Synthetic UNWRITTEN regression fixture (not the user’s actual brief or live response). Four Fracture Press elements plus Liquid Drafts motion can be mixed manually, approved and exported with per-element Live-generation provenance. No provider request.' } } },
  render: function Render() {
    const [store] = useState(() => {
      const adapter = new MemoryStorageAdapter(), project = remixFixture();
      adapter.raw = encodeLibrary({ schemaVersion: 2, activeProjectId: project.id, projects: [project] });
      return new ProjectStore(adapter);
    });
    return <Application store={store} />;
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole('button', { name: '04 Remix' }));
    await expect(c.getByLabelText('Left direction')).toHaveValue('saved:0:0');
    await expect(c.getByLabelText('Right direction')).toHaveValue('saved:0:1');
    await userEvent.selectOptions(c.getByLabelText('Left direction'), 'saved:0:0');
    await userEvent.selectOptions(c.getByLabelText('Right direction'), 'saved:0:1');
    for (const name of ['colour palette', 'typography', 'art direction', 'layout']) await userEvent.click(c.getByRole('button', { name: `Borrow ${name} from Fracture Press` }));
    await userEvent.click(c.getByRole('button', { name: 'Borrow motion from Liquid Drafts' }));
    await userEvent.click(c.getByRole('button', { name: 'Apply remix as new draft' }));
    await expect(c.getByText('Remix saved as a new draft. Your original directions are unchanged.')).toBeVisible();
    await userEvent.click(c.getByRole('button', { name: 'Review working draft →' }));
    await expect(c.getAllByText('From Fracture Press')).toHaveLength(4);
    await expect(c.getByText('From Liquid Drafts')).toBeVisible();
    await userEvent.click(c.getByRole('button', { name: 'Approve current draft' }));
    await userEvent.click(c.getByRole('button', { name: '06 Handoff' }));
    await waitFor(() => expect(c.getByRole('button', { name: 'Download JSON' })).toBeEnabled());
    await expect(c.getByLabelText('Structured developer handoff')).toHaveTextContent('Generation request: "synthetic-unwritten-generation"');
    await userEvent.selectOptions(c.getByLabelText('Preview section'), 'json');
    const contract = JSON.parse(c.getByLabelText('Structured developer handoff').textContent!);
    await expect(contract.decisions.map((d: { source: string }) => d.source)).toEqual(['Fracture Press', 'Fracture Press', 'Fracture Press', 'Fracture Press', 'Liquid Drafts']);
    await expect(contract.decisions.every((d: { provenance: { mode: string } }) => d.provenance.mode === 'live')).toBe(true);
    await userEvent.click(c.getByRole('button', { name: 'Projects' }));
    await userEvent.click(c.getByRole('button', { name: 'UNWRITTEN' }));
    await userEvent.click(c.getByRole('button', { name: '04 Remix' }));
    await expect(c.getByRole('combobox', { name: /^Motion$/ })).toHaveValue('saved:0:1');
  },
};
