import App from '../../App';
import {BeforeForm} from '../before-form/BeforeForm';
import {FieldnotesRefined} from '../fieldnotes-refined/FieldnotesRefined';
import {rootScreen} from '../application/navigation';
// This module is imported only in development; frozen prototypes stay out of dist.
export default function DevelopmentEntry(){const screen=rootScreen(window.location.search);return screen==='library'?<App/>:screen==='refined'?<FieldnotesRefined/>:<BeforeForm/>;}
