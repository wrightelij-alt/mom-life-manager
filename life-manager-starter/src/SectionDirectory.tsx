import {useState} from 'react';
import {blueprintSections} from './navigationBlueprint';
import {livingSpecs} from './LivingSectionCatalog';
import {familySpecs} from './FamilyStudio';
import {personalSpecs} from './PersonalSectionStudio';
import './section-directory.css';
const special:Record<string,string>={'Today Dashboard':'home','Tomorrow Dashboard':'tomorrow-dashboard','Daily Briefing':'daily-briefing','Master Calendar':'master-calendar','Task Manager':'tasks','Projects':'planning-projects','Goals':'planning-goals','Habit Tracker':'planning-habits','Routines':'planning-routines','Prayer Intentions':'prayer-intentions','Catholic Home Dashboard':'spiritual-home','Weekly Meal Planner':'weekly-meal-planner','Recipe Book':'recipe-book','Grocery List':'grocery-list','Exercise Planner':'exercise-planner','Rule-Based Automations':'settings-rule-based-automations','Settings':'settings-settings','Navigation Customization':'settings-navigation-customization'};
export function blueprintRoute(name:string):string|undefined{const family=Object.entries(familySpecs).find(([,s])=>s.title===name);const personal=Object.entries(personalSpecs).find(([,s])=>s.title===name);return special[name]||(family?'family-'+family[0]:undefined)||(personal?'personal-'+personal[0]:undefined)||livingSpecs.find(s=>s.title===name)?.id;}
export function SectionDirectory({sectionId,onNavigate}:{sectionId:string;onNavigate:(id:string)=>void}){
 const section=blueprintSections.find(s=>s.id===sectionId);const [query,setQuery]=useState('');
 if(!section)return <p role="alert">Section unavailable.</p>;
 const pages=section.pages.filter(name=>name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
 return <section className="section-directory" aria-label={`${section.title} pages`}><header><p className="eyebrow">Your workspace</p><h1>{section.title}</h1><p>Choose a page to continue. Pages still being built are listed for orientation, not presented as working features.</p></header><label>Find a page<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search this section"/></label><div className="section-directory-list">{pages.map((name,index)=>{const route=blueprintRoute(name);return <article key={name}><span aria-hidden="true">{String(index+1).padStart(2,'0')}</span><div><h2>{name}</h2><small>{route?'Development preview':'Approved · not yet implemented'}</small></div>{route?<button type="button" onClick={()=>onNavigate(route)}>Open page →</button>:<span className="section-directory-pending">Coming later</span>}</article>;})}</div>{!pages.length&&<p>No matching pages.</p>}</section>;
}
