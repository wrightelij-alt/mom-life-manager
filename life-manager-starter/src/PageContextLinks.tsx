import type {NavItem} from './FloatingNavigation';
import './page-context-links.css';
const sectionNames:Record<string,string>={today:'Today',planning:'Planning',family:'Family',faith:'Faith',kitchen:'Kitchen',home:'Home',wellness:'Wellness',personal:'Personal',settings:'Settings'};
function sectionFor(active:string):string|undefined{
 if(active==='home'||active==='tomorrow-dashboard'||active==='daily-briefing')return 'today';
 if(active.startsWith('section-'))return active.slice(8);
 if(active.startsWith('planning-')||active==='tasks'||active==='master-calendar')return 'planning';
 if(active.startsWith('family-')||active==='household-chores')return 'family';
 if(active.startsWith('faith-')||active==='spiritual-home'||active==='prayer-intentions')return 'faith';
 if(active.startsWith('personal-'))return 'personal';
 if(active.startsWith('settings-'))return 'settings';
 if(active==='meal-dashboard'||active==='weekly-meal-planner'||active==='recipe-book'||active==='grocery-list'||active.startsWith('kitchen-'))return 'kitchen';
 if(active.startsWith('home-'))return 'home';
 if(active.startsWith('wellness-')||active==='exercise-planner')return 'wellness';
 return undefined;
}
export function PageContextLinks({items,active,onNavigate}:{items:NavItem[];active:string;onNavigate:(id:string)=>void}){
 const section=sectionFor(active);const directoryId=section?'section-'+section:'';const hasDirectory=items.some(i=>i.id===directoryId);
 const sectionLinks=items.filter(i=>i.id.startsWith('section-'));
 return <div className="page-context-links" aria-label="Page navigation"><button type="button" onClick={()=>onNavigate('home')} aria-current={active==='home'?'page':undefined}>Today</button>{section&&hasDirectory&&active!==directoryId&&<button type="button" onClick={()=>onNavigate(directoryId)}>Back to {sectionNames[section]||section} pages</button>}<details><summary>Browse sections</summary><nav aria-label="Section shortcuts">{sectionLinks.map(item=><button type="button" key={item.id} aria-current={active===item.id?'page':undefined} onClick={()=>onNavigate(item.id)}>{item.label.replace(/^★\s*/, '').replace(/\s*· Pages$/, '')}</button>)}</nav></details></div>;
}
