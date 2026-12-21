import {Component,type ReactNode} from 'react';
import {Button} from '../../components';
import '../before-form/before-form.css';
import '../fieldnotes-refined/fieldnotes-refined.css';
export function OpeningWorkspace(){return <main className="bf refined boot-state" aria-busy="true"><h1>Opening your notebook…</h1><p role="status">Loading your workspace. Saved projects stay on this browser.</p></main>;}
export class BootBoundary extends Component<{children:ReactNode},{failed:boolean;message:string}> {
 state={failed:false,message:''};
 static getDerivedStateFromError(){return {failed:true,message:''};}
 backup=()=>{
  try{const raw=localStorage.getItem('before-form.projects');if(raw===null){this.setState({message:'No saved notebook data was found at this browser address.'});return;}
   const url=URL.createObjectURL(new Blob([raw],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='before-form-storage-recovery.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),0);this.setState({message:'Original stored data downloaded for recovery. Keep it private.'});
  }catch{this.setState({message:'Browser storage or downloads are unavailable. Keep this browser profile and address; do not clear its saved data.'});}
 };
 render(){return this.state.failed?<main className="bf refined boot-state"><h1>The notebook could not open.</h1><p role="alert">Your saved projects have not been cleared. Reload to try again. If the problem continues, keep a recovery copy before changing browser settings.</p><div className="actions"><Button onClick={()=>window.location.reload()}>Reload workspace</Button><Button variant="secondary" onClick={this.backup}>Download original stored data</Button></div><p role="status">{this.state.message}</p></main>:this.props.children;}
}
