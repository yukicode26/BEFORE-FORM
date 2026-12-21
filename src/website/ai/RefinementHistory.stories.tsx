import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import { Application } from '../application/Application';
import { ProjectStore } from '../application/store';
import { refinementHistoryFixture } from './refinementHistory.fixtures';
function Fixture({accepted=false,legacy=false}:{accepted?:boolean;legacy?:boolean}) {
 const [pending]=useState(async()=>{
  const f=await refinementHistoryFixture();
  if(accepted){f.store.decideRefinement(f.id,f.record.id,['layout','motion']);await f.store.settled();}
  if(legacy){const raw=JSON.parse(f.adapter.raw!);raw.projects[0].session.history[5].summary='Made a creative remix';f.adapter.raw=JSON.stringify(raw);}
  // Recreate the store from persisted bytes, as after a page reload.
  const store=new ProjectStore(f.adapter);await store.load();return store;
 });
 const [store,setStore]=useState<ProjectStore>();useEffect(()=>{let alive=true;void pending.then(value=>{if(alive)setStore(value);});return()=>{alive=false;};},[pending]);
 return store?<Application store={store}/>:<p>Loading an isolated history fixture…</p>;
}
const meta={title:'BEFORE FORM/Refinement History',component:Application,tags:['autodocs'],parameters:{layout:'fullscreen',a11y:{test:'error'},docs:{description:{component:'History regression for partial Mock acceptance. A fictional five-version project locks palette/typography, proposes art/layout/motion and accepts only layout/motion into v6. Studio, accepted provenance and History use the same saved revision ID. Fresh-store reload and restore keep v6 as v5 is restored into v7. Older generic remix summaries are labelled from existing acceptance metadata without migrating or renumbering data. All fixtures use isolated memory storage and no AI traffic.'}}},render:()=> <Fixture/>} satisfies Meta<typeof Application>;
export default meta;type Story=StoryObj<typeof meta>;
export const AcceptedVersionImmediatelyVisible:Story={play:async({canvasElement})=>{
 const c=within(canvasElement);await c.findByRole('region',{name:'Before and after refinement'});
 await userEvent.click(c.getByRole('checkbox',{name:'Accept layout'}));await userEvent.click(c.getByRole('checkbox',{name:'Accept motion'}));await userEvent.click(c.getByRole('button',{name:'Review selected changes'}));const d=await within(canvasElement.ownerDocument.body).findByRole('dialog',{name:'Accept these selected creative changes?'});await userEvent.click(within(d).getByRole('button',{name:'Accept selected changes'}));
 await waitFor(()=>expect(c.getByText(/Accepted elements: Layout, Motion · saved as v6/)).toBeVisible());await expect(c.getByText('v6 · 3/5 approved · 2/5 locked')).toBeVisible();await expect(c.getByLabelText('Lock colour palette',{exact:true})).toBeChecked();await expect(c.getByLabelText('Lock typography',{exact:true})).toBeChecked();
 await userEvent.click(c.getByRole('button',{name:'05 History'}));const history=within(c.getByRole('region',{name:'Creative version history'}));await expect(history.getByRole('button',{name:'Inspect v6'})).toBeVisible();await expect(history.getByRole('heading',{name:'Accepted AI refinement · Layout, Motion'})).toBeVisible();await userEvent.click(history.getByRole('button',{name:'Inspect v6'}));await expect(c.getByRole('complementary',{name:'Version 6 snapshot'})).toBeVisible();
}};
export const ReloadAndRestoreKeepsAcceptedVersion:Story={render:()=> <Fixture accepted/>,play:async({canvasElement})=>{
 const c=within(canvasElement);await expect(await c.findByText(/Accepted elements: Layout, Motion · saved as v6/)).toBeVisible();await userEvent.click(c.getByRole('button',{name:'05 History'}));await expect(c.getByRole('button',{name:'Inspect v6'})).toBeVisible();await userEvent.click(c.getByRole('button',{name:'Restore v5'}));await expect(c.getByText('v7 · 0/5 approved · 2/5 locked')).toBeVisible();await expect(c.getByRole('button',{name:'Inspect v6'})).toBeVisible();await expect(c.getByRole('button',{name:'Inspect v7'})).toBeVisible();await userEvent.click(c.getByRole('button',{name:'Projects'}));await userEvent.click(c.getByRole('button',{name:'project7'}));await expect(c.getByText('v7 · 0/5 approved · 2/5 locked')).toBeVisible();
}};
export const ExistingGenericHistoryIsIdentifiable:Story={render:()=> <Fixture accepted legacy/>,play:async({canvasElement})=>{const c=within(canvasElement);await c.findByText(/Accepted elements: Layout, Motion · saved as v6/);await userEvent.click(c.getByRole('button',{name:'05 History'}));await expect(c.getByRole('heading',{name:'Accepted AI refinement · Layout, Motion'})).toBeVisible();await expect(c.getByRole('button',{name:'Inspect v6'})).toBeVisible();}};
