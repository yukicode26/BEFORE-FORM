import { Application } from '../application/Application';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import { RefinementPanel } from './RefinementPanel';
import { ProjectStore } from '../application/store';
import { MemoryStorageAdapter } from '../application/storage';
import { setLock, elements } from '../fieldnotes-refined/domain';
import { draftFor } from '../application/model';
import '../application/application.css';
import './ai.css';
function Preview({locked=false}:{locked?:boolean}) {
 const [store]=useState(()=>{const s=new ProjectStore(new MemoryStorageAdapter());void s.load().then(()=>{const id=s.create('AFTER HOURS',true);if(locked){let session=s.getSnapshot().library.projects[0].session;for(const k of elements)session=setLock(session,k,true);s.updateCreative(id,session,draftFor(session));}});return s;});
 const state=useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot),project=state.library.projects[0];
 return <div className="bf refined application" data-theme="light"><div className="direction-generation">{project?<RefinementPanel project={project} store={store} mode="mock" model="claude-haiku-5-5" maximum={.0028672} blocked generationBusy={false} onBusy={()=>{}} refreshUsage={()=>{}} focus={null}/>:<p>Opening sample…</p>}</div></div>;
}
const meta={title:'BEFORE FORM/Creative Intelligence',component:Preview,tags:['autodocs'],parameters:{layout:'fullscreen',a11y:{test:'error'},docs:{description:{component:'Stage 5 selective refinement reuses the existing mode/model controls and server usage ledger. Mock is default and deterministic; no story makes a provider request. Choose requested unlocked elements, English/Japanese feedback and explicit output language. Before/after proposals persist independently; accept a subset through confirmation, or reject. Changed approvals are cleared and versions retained. Pending manual remix can supply coherence context without changing its manual workflow. Stale proposals cannot replace newer decisions. Loading, cancellation, error and all-locked states are covered.'}}},render:()=> <Preview/>} satisfies Meta<typeof Preview>;
export default meta;type Story=StoryObj<typeof meta>;
async function open(canvasElement:HTMLElement){const c=within(canvasElement);await userEvent.click(await c.findByText('Refine selected elements',{selector:'summary',exact:false}));return c;}
export const ReviewAndSelectiveAcceptance:Story={play:async({canvasElement})=>{
 const c=await open(canvasElement);await userEvent.type(c.getByLabelText('Requested creative changes — English or Japanese'),'Make the layout calmer.');await userEvent.click(c.getByRole('button',{name:'Propose selected changes'}));
 await waitFor(()=>expect(c.getByText('Success — refinement saved. Your working direction is unchanged.')).toBeVisible());await expect(c.getByRole('region',{name:'Before and after refinement'})).toBeVisible();
 for(const name of ['colour palette','typography','art direction','motion'])await userEvent.click(c.getByRole('checkbox',{name:`Accept ${name}`}));
 await userEvent.click(c.getByRole('button',{name:'Review selected changes'}));const d=await within(canvasElement.ownerDocument.body).findByRole('dialog',{name:'Accept these selected creative changes?'});await userEvent.click(within(d).getByRole('button',{name:'Accept selected changes'}));await waitFor(()=>expect(c.getByText(/Accepted elements: Layout/)).toBeVisible());
}};
export const JapaneseErrorAndCancel:Story={play:async({canvasElement})=>{
 const c=await open(canvasElement);await userEvent.selectOptions(c.getByLabelText('Project output language'),'ja');await userEvent.type(c.getByLabelText('Requested creative changes — English or Japanese'),'余白を増やしてください');
 await userEvent.click(c.getByRole('checkbox',{name:'Simulate refinement error'}));await userEvent.click(c.getByRole('button',{name:'Propose selected changes'}));await waitFor(()=>expect(c.getAllByText('Simulated refinement failed. Your working direction is unchanged.')[0]).toBeVisible());
 await userEvent.click(c.getByRole('checkbox',{name:'Simulate refinement error'}));await userEvent.click(c.getByRole('button',{name:'Propose selected changes'}));await userEvent.click(c.getByRole('button',{name:'Cancel refinement'}));await waitFor(()=>expect(c.getAllByText(/Cancelled\. A Live request/)[0]).toBeVisible());
 await userEvent.selectOptions(c.getByLabelText('Refinement operation'),'remix');await userEvent.click(c.getByRole('button',{name:'Propose selected changes'}));await waitFor(()=>expect(c.getByText('Success — refinement saved. Your working direction is unchanged.')).toBeVisible());await expect(c.getByText(/選択した要素を整理/)).toBeVisible();
}};
export const AllLocked:Story={render:()=> <Preview locked/>,play:async({canvasElement})=>{const c=await open(canvasElement);await expect(c.getByText('All five elements are locked. Unlock an element in Studio before refining.')).toBeVisible();await expect(c.getByRole('button',{name:'Propose selected changes'})).toBeDisabled();}};

function SavedWorkspace(){
 const [pending]=useState(async()=>{
  const store=new ProjectStore(new MemoryStorageAdapter());await store.load();const id=store.create('AFTER HOURS',true),p=store.getSnapshot().library.projects[0];
  const {refinementValues}=await import('./refinement');const {parseRefinementRequest}=await import('./refinementProtocol');
  const request=parseRefinementRequest({operation:'refine-direction',requestId:crypto.randomUUID(),model:'claude-haiku-5-5',brief:p.session.current.project,context:refinementValues(p.session.current.decisions),locks:p.session.current.locks,requested:['layout'],feedback:'Keep it calm',constraints:'',outputLanguage:'en',purpose:'refine'});
  store.recordRefinement(id,{id:request.requestId,projectId:id,baseRevision:1,baseline:p.session.current.decisions,request,startedAt:'2026-12-18T12:00:00.000Z',finishedAt:'2026-12-18T12:00:01.000Z',mode:'mock',status:'success',result:{changes:{layout:'A calm one-column layout.'},rationale:'Saved refinement remains visible after opening the project.'},usage:null,message:'Saved fixture',disposition:'pending',accepted:[],appliedRevision:null});return store;
 });
 const [loaded,setLoaded]=useState<{store:ProjectStore}|null>(null);
 useEffect(()=>{let alive=true;void pending.then(store=>{if(alive)setLoaded({store});});return()=>{alive=false;};},[pending]);
 return loaded?<Application store={loaded.store}/>:<p>Restoring saved refinement…</p>;
}
export const SavedProposalRestored:Story={render:()=> <SavedWorkspace/>,play:async({canvasElement})=>{const c=within(canvasElement);await expect(await c.findByText('Saved refinement remains visible after opening the project.')).toBeVisible();await expect(c.getByLabelText('Saved refinement')).toBeVisible();await userEvent.click(c.getByRole('button',{name:'Projects'}));await userEvent.click(c.getByRole('button',{name:'AFTER HOURS'}));await expect(c.getByText('Saved refinement remains visible after opening the project.')).toBeVisible();}};

function IsolatedApplication(){const [store]=useState(()=>new ProjectStore(new MemoryStorageAdapter()));return <Application store={store}/>;}
export const IncompleteProjectCanOpenRefinement:Story={render:()=> <IsolatedApplication/>,play:async({canvasElement})=>{
 const c=within(canvasElement);await userEvent.type(await c.findByLabelText('New project name'),'Empty brief regression');await userEvent.click(c.getByRole('button',{name:'Create project'}));
 await userEvent.click(c.getByLabelText('Lock colour palette',{exact:true}));await userEvent.click(c.getByLabelText('Lock typography',{exact:true}));const open=c.getByRole('button',{name:'Regenerate unlocked'});await expect(open).toBeEnabled();await userEvent.click(open);
 await expect(c.getByRole('heading',{name:'A considered next step.'})).toBeVisible();await expect(c.getByText(/3 remaining discovery answer/)).toBeVisible();await expect(c.getByRole('button',{name:'Propose selected changes'})).toBeDisabled();await expect(c.getByLabelText('Saved refinement')).toHaveValue('');await expect(c.getByLabelText('Direction generation mode')).toHaveValue('mock');
}};
export const MockWithExhaustedLiveBudget:Story={render:()=> <IsolatedApplication/>,play:async({canvasElement})=>{
 const c=within(canvasElement),originalFetch=window.fetch;let generateCalls=0,statusCalls=0;
 window.fetch=async(input,init)=>{const url=String(input);if(url==='/api/ai/status'){statusCalls++;return new Response(JSON.stringify({ready:false,token:'a'.repeat(64),model:'claude-haiku-5-5',reason:'Live disabled — isolated test fixture.',usage:{estimatedUsd:.1,requests:1,limitUsd:.1,maxRequests:1,remainingUsd:0}}),{headers:{'content-type':'application/json'}});}if(url.startsWith('/api/ai/')){generateCalls++;throw new Error('Mock must not call an AI endpoint.');}return originalFetch(input,init);};
 try{
  await userEvent.click(await c.findByRole('button',{name:'Create AFTER HOURS sample'}));await userEvent.click(c.getByLabelText('Lock colour palette',{exact:true}));await userEvent.click(c.getByLabelText('Lock typography',{exact:true}));await userEvent.click(c.getByRole('button',{name:'Regenerate unlocked'}));await userEvent.click(c.getByRole('button',{name:'Check local server'}));
  await expect(await c.findByText('Live disabled — isolated test fixture.')).toBeVisible();await expect(c.getByLabelText('Direction generation mode')).toHaveValue('mock');await userEvent.type(c.getByLabelText('Requested creative changes — English or Japanese'),'Make the layout calmer.');await expect(c.getByRole('button',{name:'Propose selected changes'})).toBeEnabled();await userEvent.click(c.getByRole('button',{name:'Propose selected changes'}));
  await waitFor(()=>expect(c.getByText('Success — refinement saved. Your working direction is unchanged.')).toBeVisible());const comparison=c.getByRole('region',{name:'Before and after refinement'});await expect(within(comparison).getByText('Colour palette · Locked — preserved')).toBeVisible();await expect(within(comparison).getByText('Typography · Locked — preserved')).toBeVisible();await expect(c.getByLabelText('Lock colour palette',{exact:true})).toBeChecked();await expect(c.getByLabelText('Lock typography',{exact:true})).toBeChecked();await expect(statusCalls).toBe(1);await expect(generateCalls).toBe(0);
 }finally{window.fetch=originalFetch;}
}};
