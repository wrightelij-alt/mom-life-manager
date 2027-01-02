import './today-section-shortcuts.css';
import { isPageReleased } from './release';
const shortcuts=[{title:'Master Calendar',id:'master-calendar',detail:'See the days ahead'},{title:'Family Hub',id:'family-family-hub',detail:'Shared plans and traditions'},{title:'Personal Compass',id:'personal-personal-dashboard',detail:'Your own priorities'},{title:'Travel Map',id:'personal-travel-dashboard',detail:'Trips and packing'}] as const;
export function TodaySectionShortcuts({onNavigate}:{onNavigate?:(page:string)=>void}){
 const visible=shortcuts.filter(item=>isPageReleased(item.id));
 if(!onNavigate||!visible.length)return null;
 return <section className="today-section-shortcuts" aria-label="Explore your workspace"><h2>Where would you like to go?</h2><div>{visible.map(item=><button type="button" key={item.id} onClick={()=>onNavigate(item.id)}><strong>{item.title} ↗</strong><small>{item.detail}</small></button>)}</div></section>;
}
