import { useEffect, type ReactNode } from 'react';
import { previewPages } from './sectionNavigation';
import './faith-reference-experience.css';
const groups = [
  { title: 'Begin here', pages: ['spiritual-home','prayer-dashboard','prayer-intentions','spiritual-journal'] },
  { title: 'Pray & worship', pages: ['rosary-companion','divine-mercy-chaplet','liturgy-of-the-hours','daily-mass-readings'] },
  { title: 'Seasons & discovery', pages: ['liturgical-calendar','saints-library','catholic-family-activities'] },
  { title: 'Grow in faith', pages: ['confession-planner','adoration-planner','homily-notes','retreat-planner','spiritual-goals'] },
] as const;
const descriptions: Record<string,string> = {
  'spiritual-home':'A gentle place to begin your day with reflection and prayer.',
  'prayer-dashboard':'Return to the prayers and practices that matter to you.',
  'prayer-intentions':'Carry intentions, celebrate answered prayers, and make room for hope.',
  'spiritual-journal':'Give your reflections a quiet, private place to grow.',
  'rosary-companion':'Move through the mysteries, one prayer and one decade at a time.',
  'divine-mercy-chaplet':'A focused companion for the Chaplet of Divine Mercy.',
  'liturgy-of-the-hours':'Pray with the rhythm of the Church throughout the day.',
  'daily-mass-readings':'Find today’s Scripture references and official readings.',
  'liturgical-calendar':'Follow the seasons, celebrations, and colors of the Church year.',
  'saints-library':'Build a personal shelf of saints to discover and revisit.',
  'catholic-family-activities':'Bring the liturgical year into everyday family life.',
  'confession-planner':'Prepare thoughtfully and privately for the sacrament.',
  'adoration-planner':'Make space for quiet visits and prayerful reflection.',
  'homily-notes':'Keep what stayed with you after Mass.',
  'retreat-planner':'Give a retreat its own rhythm, preparation, and follow-through.',
  'spiritual-goals':'Choose small, meaningful steps for your spiritual life.',
};
export function FaithExperience({ page, onNavigate, children }: { page: string; onNavigate: (id:string)=>void; children:ReactNode }) {
  const current = previewPages.find(item=>item.section==='faith'&&item.id===page);
  useEffect(()=>{
    const navigateHash=()=>{const id=decodeURIComponent(window.location.hash.slice(1));if(!previewPages.some(item=>item.section==='faith'&&item.id===id))return;onNavigate(id);window.history.replaceState(null,'',window.location.pathname+window.location.search);window.scrollTo({top:0,behavior:'smooth'});};
    window.addEventListener('hashchange',navigateHash);
    return ()=>window.removeEventListener('hashchange',navigateHash);
  },[onNavigate]);
  return <div className="faith-experience">
    <header className="faith-intro"><p className="faith-eyebrow">Mom Life Manager · Faith</p><h1>{current?.label ?? 'A place for faith'}</h1><p>{descriptions[page] ?? 'A personal space for prayer, reflection, and growth.'}</p></header>
    <div className="faith-body">{children}</div>
    <nav className="faith-page-picker" aria-label="Explore Faith pages" style={{marginTop:'2rem'}}><details><summary style={{cursor:'pointer',fontWeight:700,padding:'.5rem'}}>Explore other Faith pages</summary><div className="faith-nav-groups" style={{marginTop:'1rem'}}>{groups.map(group=><div className="faith-nav-group" key={group.title}><h3>{group.title}</h3><div className="faith-nav-links">{group.pages.map(id=>{const item=previewPages.find(p=>p.id===id);return item?<button key={id} type="button" aria-current={page===id?'page':undefined} onClick={()=>{onNavigate(id);window.scrollTo({top:0,behavior:'smooth'});}}>{item.label}</button>:null;})}</div></div>)}</div></details></nav>
  </div>;
}
