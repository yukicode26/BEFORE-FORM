import type {Meta,StoryObj} from '@storybook/react-vite';
import {expect,userEvent,within} from 'storybook/test';
import {BootBoundary,OpeningWorkspace} from './BootBoundary';
import './boot.css';
const meta={title:'BEFORE FORM/Production States',component:BootBoundary,args:{children:null},tags:['autodocs'],parameters:{layout:'fullscreen',a11y:{test:'error'},docs:{description:{component:'Startup boundary preserves browser storage on rendering or lazy-load failures. It offers a reload and raw recovery download, without logging project content or auto-clearing data. The public build loads Fieldnotes directly; archives are development-only. Opening state is non-blocking and announced.'}}}} satisfies Meta<typeof BootBoundary>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Opening:Story={render:()=> <OpeningWorkspace/>,play:async({canvasElement})=>{await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Saved projects stay on this browser');}};
function Broken():never{throw new Error('Intentional story render failure');}
export const RenderFailure:Story={render:()=> <BootBoundary><Broken/></BootBoundary>,play:async({canvasElement})=>{const c=within(canvasElement);await expect(c.getByRole('alert')).toHaveTextContent('have not been cleared');await expect(c.getByRole('button',{name:'Reload workspace'})).toBeVisible();const get=Storage.prototype.getItem;Storage.prototype.getItem=function(key){return key==='before-form.projects'?null:get.call(this,key);};try{await userEvent.click(c.getByRole('button',{name:'Download original stored data'}));await expect(c.getByRole('status')).toHaveTextContent('No saved notebook data was found');}finally{Storage.prototype.getItem=get;}}};
export const StorageUnavailable:Story={render:()=> <BootBoundary><Broken/></BootBoundary>,play:async({canvasElement})=>{
 const c=within(canvasElement),get=Storage.prototype.getItem;Storage.prototype.getItem=function(key){if(key==='before-form.projects')throw new DOMException('Blocked','SecurityError');return get.call(this,key);};
 try{await userEvent.click(c.getByRole('button',{name:'Download original stored data'}));await expect(c.getByRole('status')).toHaveTextContent('do not clear its saved data');}finally{Storage.prototype.getItem=get;}
}};
export const ExactRecoveryBytes:Story={render:()=> <BootBoundary><Broken/></BootBoundary>,play:async({canvasElement})=>{
 const c=within(canvasElement),raw='{"schemaVersion":99,"unrecognized":"keep these original bytes"}',get=Storage.prototype.getItem,create=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;let blob:Blob|undefined,filename='';
 Storage.prototype.getItem=function(key){return key==='before-form.projects'?raw:get.call(this,key);};URL.createObjectURL=function(value){if(value instanceof Blob)blob=value;return create.call(this,value);};HTMLAnchorElement.prototype.click=function(){filename=this.download;};
 try{await userEvent.click(c.getByRole('button',{name:'Download original stored data'}));await expect(c.getByRole('status')).toHaveTextContent('Original stored data downloaded');await expect(blob?.text()).resolves.toBe(raw);await expect(filename).toBe('before-form-storage-recovery.txt');}finally{Storage.prototype.getItem=get;URL.createObjectURL=create;HTMLAnchorElement.prototype.click=click;}
}};
