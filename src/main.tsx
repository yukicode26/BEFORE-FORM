import './index.css';
import {StrictMode,Suspense,lazy} from 'react';
import {createRoot} from 'react-dom/client';
import {rootScreen} from './website/application/navigation';
import {Application} from './website/application/Application';
import {BootBoundary,OpeningWorkspace} from './website/production/BootBoundary';
import './website/production/boot.css';
const DevelopmentEntry=import.meta.env.DEV?lazy(()=>import('./website/production/DevelopmentEntry')):null;
createRoot(document.getElementById('root')!).render(
 <StrictMode><BootBoundary><Suspense fallback={<OpeningWorkspace/>}>
  {DevelopmentEntry&&rootScreen(window.location.search)!=='application'?<DevelopmentEntry/>:<Application/>}
 </Suspense></BootBoundary></StrictMode>,
);
