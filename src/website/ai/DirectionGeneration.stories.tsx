import { StrictMode, useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import { Application } from '../application/Application';
import { ProjectStore } from '../application/store';
import { MemoryStorageAdapter } from '../application/storage';
import { approve, setLock } from '../fieldnotes-refined/domain';
import { draftFor } from '../application/model';
import { toSources } from './service';
import { parseDirections } from './protocol';
import { liveFixture } from './generation.fixtures';
import type { GenerationStatus } from './generation';
function seed(status: GenerationStatus = 'success') {
  const store = new ProjectStore(new MemoryStorageAdapter());
  return store.load().then(()=>{
    const id = store.create('AFTER HOURS',true), p = store.getSnapshot().library.projects[0];
    const session = setLock(approve(p.session),'palette',true); store.updateCreative(id,session,draftFor(session));
    store.recordGeneration(id,{ id:'fixture-stage4b',projectId:id,projectName:'AFTER HOURS',brief:p.session.current.project,model:'claude-haiku-5-5',mode:'live',startedAt:'2026-12-17T21:23:09.316Z',finishedAt:status==='generating'?null:'2026-12-17T21:23:23.415Z',status,directions:status==='success'?toSources(parseDirections(liveFixture)):[],usage:status==='success'?liveFixture.usage:null,message:'Recorded Stage 4B fixture replay. No new API request.' });
    return store;
  });
}
const meta = { title:'BEFORE FORM/Live Creative Generation',component:Application,tags:['autodocs'],parameters:{layout:'fullscreen',a11y:{test:'error'},docs:{description:{component:'Stage 4C automatically saves independent proposal sets and provenance. Model selection stays server-allowlisted and budget-enforced. Mock is always default. Apply uses the existing Remix domain logic and preserves exact locks and unchanged approvals. Stories replay the saved fictional Stage 4B response without any provider calls. Legacy imports expose their saved directions with unknown provenance rather than inventing Live metadata.'}}},render:function Render(){const [store]=useState(()=>new ProjectStore(new MemoryStorageAdapter()));return <Application store={store}/>;}} satisfies Meta<typeof Application>;
export default meta;type Story=StoryObj<typeof meta>;
export const ReadyAndCancel:Story={play:async({canvasElement})=>{
  const c=within(canvasElement);await userEvent.click(await c.findByRole('button',{name:'Create AFTER HOURS sample'}));await userEvent.click(c.getByText('Generate three creative directions',{selector:'summary',exact:false}));
  await expect(c.getByLabelText('Direction generation mode')).toHaveValue('mock');await expect(c.getByLabelText('Claude model')).toHaveValue('claude-haiku-5-5');
  await userEvent.selectOptions(c.getByLabelText('Claude model'),'claude-opus-5-5');await expect(c.getByText(/Maximum estimate \$0.114688/)).toBeVisible();
  await userEvent.click(c.getByRole('button',{name:'Generate three directions'}));await expect(c.getByRole('button',{name:'Generating three directions…'})).toBeDisabled();await userEvent.click(c.getByRole('button',{name:'Cancel generation'}));
  await waitFor(()=>expect(c.getByText(/^Cancelled ·/)).toBeVisible());
}};
export const SavedLiveFixture:Story={render:function Render(){const [store]=useState(()=>seed());return <LoadedStore pending={store}/>;},play:async({canvasElement})=>{
  const c=within(canvasElement),body=within(canvasElement.ownerDocument.body);
  await expect(await c.findByRole('heading',{name:'Lamplight Greenhouse'})).toBeVisible();await expect(c.getByText(/Live AI response/)).toBeVisible();
  await userEvent.click(c.getByRole('button',{name:'Inspect Field Notes Studio'}));await expect(c.getByText('Colour palette · Locked — preserved')).toBeVisible();
  await userEvent.click(c.getByRole('button',{name:'Apply selected proposal'}));const dialog=await body.findByRole('dialog',{name:'Apply this proposal to your working direction?'});
  await userEvent.click(within(dialog).getByRole('button',{name:'Apply unlocked elements'}));
  await expect(c.getByLabelText('Lock colour palette',{exact:true})).toBeChecked();
  await userEvent.click(c.getByRole('button',{name:'Projects'}));await userEvent.click(c.getByRole('button',{name:'AFTER HOURS'}));
  await expect(c.getByRole('heading',{name:'Lamplight Greenhouse'})).toBeVisible();
}};
function LoadedStore({pending}:{pending:Promise<ProjectStore>}){const [store,setStore]=useState<ProjectStore>();useEffect(()=>{let active=true;void pending.then(s=>{if(active)setStore(s);});return()=>{active=false;};},[pending]);return store?<Application store={store}/>:<p>Opening saved fixture…</p>;}
export const FailedHistory:Story={render:function Render(){const [store]=useState(()=>seed('failed'));return <LoadedStore pending={store}/>;},play:async({canvasElement})=>{const c=within(canvasElement);await c.findByLabelText('Saved generation');await expect(c.getAllByText('Recorded Stage 4B fixture replay. No new API request.',{exact:true})[0]).toBeVisible();}};

export const InterruptedHistory:Story={render:function Render(){const [store]=useState(()=>seed('generating'));return <StrictMode><LoadedStore pending={store}/></StrictMode>;},play:async({canvasElement})=>{const c=within(canvasElement);await c.findByLabelText('Saved generation');await expect(c.getAllByText('The previous session ended before a result was saved. It may have been billed; inspect server usage.',{exact:true})[0]).toBeVisible();await expect(c.getByLabelText('Direction generation mode')).toHaveValue('mock');}};
