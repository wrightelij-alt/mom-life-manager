import {useEffect,useMemo,useState} from 'react';
import type {NavItem} from './FloatingNavigation';
import {auth} from './firebase';
import {blueprintSections} from './navigationBlueprint';
import {blueprintRoute} from './SectionDirectory';
import {dailyShortcutGroups} from './dailyShortcuts';
import {isPageReleased,isSectionReleased} from './release';
import './page-context-links.css';
const sections=blueprintSections.filter(s=>isSectionReleased(s.id));
const directory=(id:string)=>'section-'+id;
const pages=sections.flatMap(section=>section.pages.map(name=>({name,section:section.title,route:blueprintRoute(name)}))).filter((p):p is {name:string;section:string;route:string}=>Boolean(p.route)&&isPageReleased(p.route!));
const byRoute=new Map(pages.map(p=>[p.route,p]));
function storageKey(){return 'mom-life-page-navigation:'+ (auth?.currentUser?.uid||'preview');}
function readSaved():{favorites:string[];recent:string[]}{try{const parsed:unknown=JSON.parse(localStorage.getItem(storageKey())||'{}');if(parsed&&typeof parsed==='object'){const p=parsed as {favorites?:unknown;recent?:unknown};const valid=(v:unknown)=>Array.isArray(v)?v.filter((id):id is string=>typeof id==='string'&&byRoute.has(id)):[];return {favorites:valid(p.favorites),recent:valid(p.recent).slice(0,6)};}}catch{/* Storage can be unavailable. */}return {favorites:[],recent:[]};}
function persist(data:{favorites:string[];recent:string[]}){try{localStorage.setItem(storageKey(),JSON.stringify(data));}catch{/* Navigation remains usable without storage. */}}
function sectionFor(active:string){if(active==='home'||active==='tomorrow-dashboard'||active==='daily-briefing')return 'today';if(active.startsWith('section-'))return active.slice(8);return sections.find(s=>s.pages.some(name=>blueprintRoute(name)===active))?.id;}
/** Page context bar: two primary links stay visible; everything else waits behind one Menu button. */
export function PageContextLinks({items,active,onNavigate}:{items:NavItem[];active:string;onNavigate:(id:string)=>void}){
 const [saved,setSaved]=useState(readSaved);const [query,setQuery]=useState('');
 useEffect(()=>{if(!byRoute.has(active))return;setSaved(previous=>{const next={...previous,recent:[active,...previous.recent.filter(id=>id!==active)].slice(0,6)};persist(next);return next;});},[active]);
 const section=sectionFor(active);const directoryId=section?directory(section):'';
 const results=useMemo(()=>{const q=query.trim().toLocaleLowerCase();return q?pages.filter(p=>(p.name+' '+p.section).toLocaleLowerCase().includes(q)).slice(0,16):[];},[query]);
 const favorite=saved.favorites.includes(active);
 const toggleFavorite=()=>setSaved(previous=>{const favorites=previous.favorites.includes(active)?previous.favorites.filter(id=>id!==active):[...previous.favorites,active];const next={...previous,favorites};persist(next);return next;});
 const links=(ids:string[])=><div className="quick-page-list">{ids.map(id=>{const p=byRoute.get(id);return p?<button key={id} type="button" onClick={()=>onNavigate(id)}>{p.name}<small>{p.section}</small></button>:null;})}</div>;
 return <div className="page-context-links" aria-label="Page navigation">
  <div className="page-context-primary">
   <button type="button" onClick={()=>onNavigate('home')} aria-current={active==='home'?'page':undefined}>Today</button>
   {section&&items.some(i=>i.id===directoryId)&&active!==directoryId&&<button type="button" onClick={()=>onNavigate(directoryId)}>Back to {sections.find(s=>s.id===section)?.title||section} pages</button>}
  </div>
  <details className="page-menu">
   <summary>Menu</summary>
   <div className="page-menu-panel">
    {byRoute.has(active)&&<button type="button" className="page-favorite" aria-pressed={favorite} onClick={toggleFavorite}>{favorite?'Remove favorite':'Save favorite'}</button>}
    <details className="page-finder"><summary>Find a page</summary><label>Search page names and sections<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try packing, prayer, reading..."/></label>{query.trim()&&<div className="quick-page-list" aria-live="polite">{results.length?results.map(p=><button key={p.route} type="button" onClick={()=>{onNavigate(p.route);setQuery('');}}>{p.name}<small>{p.section}</small></button>):<p>No matching available pages.</p>}</div>}<p className="page-finder-hint">Searches page names only, not your private records.</p></details>
    <details><summary>Favorites and recently visited</summary><div className="page-context-columns"><section><h3>Favorites</h3>{saved.favorites.length?links(saved.favorites):<p>Open a page and choose Save favorite.</p>}</section><section><h3>Recently visited</h3>{saved.recent.length?links(saved.recent):<p>Pages you open will appear here.</p>}</section></div></details>
    <details><summary>Everyday shortcuts</summary><div className="daily-shortcut-groups">{dailyShortcutGroups.map(group=>{const items=group.items.filter(item=>byRoute.has(item.route));return items.length?<section key={group.title}><h3>{group.title}</h3><p>{group.description}</p><div className="quick-page-list">{items.map(item=><button type="button" key={item.route} onClick={()=>onNavigate(item.route)}>{item.label}</button>)}</div></section>:null;})}</div></details>
    <details><summary>Browse sections</summary><nav aria-label="Section shortcuts" className="quick-page-list">{sections.filter(s=>items.some(i=>i.id===directory(s.id))).map(s=><button type="button" key={s.id} onClick={()=>onNavigate(directory(s.id))}>{s.title}</button>)}</nav></details>
   </div>
  </details>
 </div>;
}
