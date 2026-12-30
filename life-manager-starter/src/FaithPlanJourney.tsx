import {useEffect,useState} from 'react';
import type {StoredRecord} from './recordsRepository';
import type {FaithPlanId} from './FaithPlanningPages';
import './faith-plan-journey.css';
import './faith-plan-centers.css';
type Props={kind:FaithPlanId;stages:readonly string[];items:StoredRecord[];filter:string;onFilter:(value:string)=>void;onFocus:(record:StoredRecord)=>void;onNew:()=>void;onAdvance?:(record:StoredRecord,next:string)=>void;busy?:boolean};
const content:Record<FaithPlanId,{title:string;intro:string;action:string;empty:string}>= {
 'confession-planner':{title:'Preparation pathway',intro:'A private checklist of practical preparations. Do not record sins or confessional details.',action:'Add preparation step',empty:'Begin with a practical preparation step.'},
 'adoration-planner':{title:'Visit horizon',intro:'A quiet timeline of planned and completed visits.',action:'Plan a visit',empty:'Plan your first visit.'},
 'catholic-family-activities':{title:'Family activity studio',intro:'Move family faith ideas from inspiration to a shared memory.',action:'Add an activity',empty:'Collect an activity idea.'},
 'homily-notes':{title:'Takeaway notebook',intro:'Keep one memorable action close to the words that inspired it.',action:'Capture a homily',empty:'Capture your first homily takeaway.'},
 'retreat-planner':{title:'Retreat itinerary',intro:'Arrange sessions along a gentle agenda.',action:'Add a session',empty:'Start your retreat itinerary.'},
 'spiritual-goals':{title:'Growth constellation',intro:'See the small steps you are practicing without pressure or streaks.',action:'Set a goal',empty:'Choose one achievable next step.'},
 'saints-library':{title:'Saints study shelf',intro:'Browse your own references and favorites. Verify biographical details independently.',action:'Add a saint',empty:'Place your first study reference on the shelf.'}
};
const dateValue=(r:StoredRecord)=>r.values.date||'';
const stageValue=(r:StoredRecord,stages:readonly string[])=>stages.includes(r.values.stage)?r.values.stage:stages[0];
export function FaithPlanJourney({kind,stages,items,filter,onFilter,onFocus,onNew,onAdvance,busy=false}:Props){
 const [selected,setSelected]=useState<string|null>(null);useEffect(()=>setSelected(null),[kind]);
 const info=content[kind];const ordered=[...items].sort((a,b)=>dateValue(a).localeCompare(dateValue(b))||a.id.localeCompare(b.id));
 const visible=ordered.filter(r=>filter==='all'||stageValue(r,stages)===filter);const active=visible.find(r=>r.id===selected)??visible[0];
 const choose=(r:StoredRecord)=>setSelected(r.id);
 const stageButton=(stage:string,label?:string)=><button type="button" key={stage} aria-pressed={filter===stage} onClick={()=>{setSelected(null);onFilter(filter===stage?'all':stage);}}>{label??stage}<span>{items.filter(r=>stageValue(r,stages)===stage).length}</span></button>;
 const entry=(r:StoredRecord,caption?:string)=><button type="button" key={r.id} className="faith-center-entry" aria-pressed={active?.id===r.id} onClick={()=>choose(r)}><strong>{r.values.title}</strong><small>{caption??dateValue(r)}</small></button>;
 const detail=active&&<article className="faith-center-detail" aria-live="polite"><p className="faith-eyebrow">Selected entry</p><h3>{active.values.title}</h3><p>{stageValue(active,stages)}{dateValue(active)?' · '+dateValue(active):''}</p>{active.values.extra&&<p className="faith-center-emphasis">{active.values.extra}</p>}{active.values.notes&&<p className="faith-center-note">{active.values.notes}</p>}<div className="faith-center-actions"><button type="button" onClick={()=>onFocus(active)}>Open and edit →</button>{onAdvance&&stages.map(stage=><button type="button" key={stage} disabled={busy||stageValue(active,stages)===stage} onClick={()=>onAdvance(active,stage)} aria-label={'Move '+active.values.title+' to '+stage}>{stageValue(active,stages)===stage?'✓ ':''}{stage}</button>)}</div></article>;
 return <section className={'faith-center faith-center-'+kind} aria-label={info.title}>
 <header className="faith-center-header"><div><p className="faith-eyebrow">A place to return to</p><h2>{info.title}</h2><p>{info.intro}</p></div><button type="button" onClick={onNew}>{info.action} →</button></header>
 {kind==='confession-planner'&&<div className="faith-center-checklist"><div className="faith-center-check-steps">{stages.map((stage,i)=><div key={stage}><span>{i+1}</span><strong>{stage}</strong>{stageButton(stage,'View')}</div>)}</div><div className="faith-center-check-items">{visible.map(r=><div key={r.id} className="faith-center-check-row"><span aria-hidden="true">{stageValue(r,stages)===stages[2]?'✓':'○'}</span>{entry(r,stageValue(r,stages))}</div>)}</div></div>}
 {kind==='adoration-planner'&&<div className="faith-center-timeline"><div className="faith-center-key">{stages.map(s=>stageButton(s))}</div><ol>{visible.map(r=><li key={r.id}><time>{dateValue(r)||'Date to choose'}</time>{entry(r,r.values.extra||stageValue(r,stages))}</li>)}</ol></div>}
 {kind==='catholic-family-activities'&&<div className="faith-center-studio"><div className="faith-center-key">{stages.map(s=>stageButton(s))}</div><div className="faith-center-idea-wall">{visible.map((r,i)=><div className="faith-center-idea" key={r.id}><span aria-hidden="true">{['✿','✧','❀'][i%3]}</span>{entry(r,r.values.extra||stageValue(r,stages))}</div>)}</div></div>}
 {kind==='homily-notes'&&<div className="faith-center-notebook"><div className="faith-center-key">{stages.map(s=>stageButton(s))}</div><div className="faith-center-pages"><nav aria-label="Homily entries">{visible.map(r=>entry(r,dateValue(r)||'Undated reflection'))}</nav><div className="faith-center-paper"><p className="faith-eyebrow">One action to carry forward</p><blockquote>{active?.values.extra||'Choose a note to revisit its takeaway.'}</blockquote><p>{active?.values.notes||''}</p></div></div></div>}
 {kind==='retreat-planner'&&<div className="faith-center-agenda"><div className="faith-center-key">{stages.map(s=>stageButton(s))}</div><ol>{visible.map((r,i)=><li key={r.id}><span className="faith-center-agenda-number">{String(i+1).padStart(2,'0')}</span>{entry(r,dateValue(r)||r.values.extra||'Date to choose')}</li>)}</ol></div>}
 {kind==='spiritual-goals'&&<div className="faith-center-growth"><div className="faith-center-key">{stages.map(s=>stageButton(s))}</div><div className="faith-center-growth-field">{visible.map((r,i)=><div key={r.id} className={'faith-center-growth-node faith-center-growth-node-'+(i%3)}><span aria-hidden="true">✧</span>{entry(r,r.values.extra||stageValue(r,stages))}</div>)}</div></div>}
 {kind==='saints-library'&&<div className="faith-center-library"><div className="faith-center-key">{stages.map(s=>stageButton(s))}</div><div className="faith-center-books">{visible.map((r,i)=><div className={'faith-center-book faith-center-book-'+(i%4)} key={r.id}>{entry(r,r.values.extra||stageValue(r,stages))}</div>)}</div></div>}
 {!visible.length&&<p className="faith-center-empty">{items.length?'No entries in this stage. Choose another stage or show all.':info.empty}</p>}{detail}{filter!=='all'&&<button type="button" className="faith-center-reset" onClick={()=>{setSelected(null);onFilter('all');}}>Show all entries</button>}
 </section>;
}
