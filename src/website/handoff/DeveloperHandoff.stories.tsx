import {useEffect,useState,useSyncExternalStore} from 'react';
import type {Meta,StoryObj} from '@storybook/react-vite';
import {expect,userEvent,within,waitFor} from 'storybook/test';
import {DeveloperHandoff} from './DeveloperHandoff';
import {ProjectStore} from '../application/store';
import {MemoryStorageAdapter} from '../application/storage';
import {makeProject,backupProject,draftFor} from '../application/model';
import {approve,setLock} from '../fieldnotes-refined/domain';
import '../fieldnotes-refined/fieldnotes-refined.css';
import '../application/application.css';
class StoryStorage extends MemoryStorageAdapter {
 fail=false;
 setFailure(value:boolean){this.fail=value;}
 override async write(expected:string|null,next:string){if(this.fail)throw new Error('Storage is full');return super.write(expected,next);}
}
function HandoffExample({state='approved',storageFailure=false}:{state?:'approved'|'partial'|'pending'|'unsaved';storageFailure?:boolean}){
 const [adapter]=useState(()=>new StoryStorage()),[store]=useState(()=>new ProjectStore(adapter));
 const snapshot=useSyncExternalStore(store.subscribe,store.getSnapshot);
 useEffect(()=>{let active=true;void(async()=>{await store.load();if(!active||store.getSnapshot().library.projects.length)return;const p=makeProject('AFTER HOURS',true);p.session=setLock(p.session,'typography',true);if(state==='approved'||state==='unsaved')p.session=approve(p.session);if(state==='partial')p.session=approve(p.session,'palette');p.editor=draftFor(p.session);if(state==='unsaved')p.editor.note='Feedback not yet applied';store.import(backupProject(p));await store.settled();adapter.setFailure(storageFailure);})();return()=>{active=false;};},[adapter,store,state,storageFailure]);
 const p=snapshot.library.projects[0];
 return <div className="bf refined"><main className="workspace" aria-label="Handoff story">{snapshot.error&&<p role="alert">{snapshot.error}</p>}{p?<DeveloperHandoff project={p} store={store} unsaved={state==='unsaved'} storageReady={!snapshot.dirty&&!snapshot.saving&&!snapshot.blocked&&!snapshot.error} reviewControl={<button type="button">Review decisions</button>}/>:<p>Opening example…</p>}</main></div>;
}
const meta={title:'BEFORE FORM/Developer Handoff',component:HandoffExample,tags:['autodocs'],parameters:{layout:'fullscreen',a11y:{test:'error'},docs:{description:{component:'Stage 6 application-only Handoff. Uses the approved notebook layout and public Button/Select. Creative brief, tokens, implementation guide and Codex/Claude prompts share one versioned contract. Pending values are withheld. All five current decisions, complete saved context and healthy storage are required for copying or downloading. Locks do not imply approval. JSON here is a developer contract; Export project JSON remains the restorable backup. Every output saves/deduplicates an immutable snapshot. Legacy briefs stay unchanged. Stories use isolated memory storage and make no AI requests.'}}}} satisfies Meta<typeof HandoffExample>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Pending:Story={args:{state:'pending'},play:async({canvasElement})=>{const c=within(canvasElement);await expect(await c.findByRole('button',{name:'Download JSON'})).toBeDisabled();await expect(c.getByLabelText('Structured developer handoff')).toHaveTextContent('REVIEW REQUIRED');await expect(c.getByLabelText('Structured developer handoff')).not.toHaveTextContent('--creative-ink');}};
export const PartialApproval:Story={args:{state:'partial'},play:async({canvasElement})=>{const c=within(canvasElement);await expect(await c.findByRole('button',{name:'Copy approved handoff'})).toBeDisabled();await userEvent.selectOptions(c.getByLabelText('Preview section'),'tokens');await expect(c.getByLabelText('Structured developer handoff')).toHaveTextContent('--creative-ink');await expect(c.getByLabelText('Structured developer handoff')).not.toHaveTextContent('--creative-font-body');}};
export const ApprovedSections:Story={play:async({canvasElement})=>{const c=within(canvasElement);await waitFor(()=>expect(c.getByRole('button',{name:'Download JSON'})).toBeEnabled());for(const [view,text]of [['brief','Creative brief'],['tokens','--creative-ink'],['implementation','Acceptance checks'],['codex','You are Codex'],['claude','You are Claude'],['json','before-form-handoff']]){await userEvent.selectOptions(c.getByLabelText('Preview section'),view);await expect(c.getByLabelText('Structured developer handoff')).toHaveTextContent(text);}}};
export const UnappliedFeedback:Story={args:{state:'unsaved'},play:async({canvasElement})=>{const c=within(canvasElement);await expect(await c.findByRole('button',{name:'Download Markdown'})).toBeDisabled();await expect(c.getByText('Save or discard pending context and feedback edits before exporting.')).toBeVisible();}};
export const ClipboardFailure:Story={play:async({canvasElement})=>{const c=within(canvasElement);await waitFor(()=>expect(c.getByRole('button',{name:'Copy approved handoff'})).toBeEnabled());const descriptor=Object.getOwnPropertyDescriptor(navigator,'clipboard');Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('Permission denied');}}});try{await userEvent.click(c.getByRole('button',{name:'Copy approved handoff'}));await expect(await c.findByText(/Clipboard unavailable/)).toBeVisible();await expect(c.getByText('Saved handoff snapshots · 1')).toBeVisible();await expect(c.getByRole('button',{name:'Download JSON'})).toBeEnabled();}finally{if(descriptor)Object.defineProperty(navigator,'clipboard',descriptor);else Reflect.deleteProperty(navigator,'clipboard');}}};
export const StorageFailure:Story={args:{storageFailure:true},play:async({canvasElement})=>{const c=within(canvasElement);await waitFor(()=>expect(c.getByRole('button',{name:'Copy approved handoff'})).toBeEnabled());await userEvent.click(c.getByRole('button',{name:'Copy approved handoff'}));await expect(await c.findByText(/Nothing was exported/)).toBeVisible();await expect(c.getByRole('button',{name:'Download JSON'})).toBeDisabled();await expect(c.getByRole('alert')).toHaveTextContent('Storage is full');}};
