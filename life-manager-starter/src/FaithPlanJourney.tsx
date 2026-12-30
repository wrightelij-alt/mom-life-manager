import type { StoredRecord } from './recordsRepository';
import type { FaithPlanId } from './FaithPlanningPages';
import './faith-plan-journey.css';

type Props={kind:FaithPlanId;stages:readonly string[];items:StoredRecord[];filter:string;onFilter:(value:string)=>void;onFocus:(record:StoredRecord)=>void;onNew:()=>void};
const focal:Record<FaithPlanId,{title:string;intro:string;action:string;symbol:string}>= {
 'confession-planner':{title:'A path of preparation',intro:'Move through practical preparation steps without recording sins or confessional details.',action:'Add a preparation step',symbol:'✦'},
 'adoration-planner':{title:'Your quiet visit timeline',intro:'See upcoming visits and moments of prayer in one gentle sequence.',action:'Plan a visit',symbol:'◷'},
 'catholic-family-activities':{title:'A season of family faith',intro:'Bring an idea from inspiration to a shared memory.',action:'Plan an activity',symbol:'✿'},
 'homily-notes':{title:'One takeaway to carry forward',intro:'Capture a homily, reflect on it, and return to the action it inspired.',action:'Capture a homily',symbol:'❧'},
 'retreat-planner':{title:'Your retreat unfolding',intro:'Give each session a place in your retreat journey.',action:'Add a session',symbol:'⌁'},
 'spiritual-goals':{title:'Small steps, lasting growth',intro:'See what is planned, what is being practiced, and what has been completed.',action:'Choose a next step',symbol:'✧'},
 'saints-library':{title:'Your personal saints shelf',intro:'Explore, study, and favorite saints using your own verified references.',action:'Add to your shelf',symbol:'✺'},
};
export function FaithPlanJourney({kind,stages,items,filter,onFilter,onFocus,onNew}:Props){
 const info=focal[kind];
 const count=(stage:string)=>items.filter(item=>(item.values.stage||stages[0])===stage).length;
 const sorted=[...items].sort((a,b)=>(a.values.date||'9999').localeCompare(b.values.date||'9999'));
 const featured=sorted.filter(item=>filter==='all'||(item.values.stage||stages[0])===filter).slice(0,5);
 return <section className={'faith-journey faith-journey-'+kind} aria-label={info.title}>
  <header><span className="faith-journey-symbol" aria-hidden="true">{info.symbol}</span><p className="faith-eyebrow">Your personal journey</p><h2>{info.title}</h2><p>{info.intro}</p></header>
  <div className="faith-journey-stages" role="group" aria-label="Filter by progress stage">{stages.map((stage,index)=><button type="button" key={stage} aria-pressed={filter===stage} onClick={()=>onFilter(filter===stage?'all':stage)}><span className="faith-journey-step">{index+1}</span><strong>{stage}</strong><span>{count(stage)} saved</span></button>)}</div>
  <div className="faith-journey-focus"><div><h3>{kind==='saints-library'?'On your study shelf':kind==='homily-notes'?'Thoughts worth revisiting':kind==='spiritual-goals'?'Steps in motion':kind==='catholic-family-activities'?'Ideas to bring to life':kind==='confession-planner'?'Preparation in view':kind==='adoration-planner'?'Visits to remember':'Your next sessions'}</h3><p>{filter==='all'?'Showing your recent entries':'Showing '+filter+' entries'}</p></div><button type="button" onClick={onNew}>{info.action} →</button></div>
  {featured.length>0?<ol className="faith-journey-preview">{featured.map(item=><li key={item.id}><button type="button" onClick={()=>onFocus(item)}><span className="faith-journey-entry-title">{item.values.title}</span><span>{item.values.date||item.values.stage||'Open to revisit'}</span></button></li>)}</ol>:<p className="faith-journey-empty">{items.length?'Nothing in this stage yet. Select another stage to explore.':'This space is ready for your first entry.'}</p>}
  {filter!=='all'&&<button type="button" className="faith-journey-clear" onClick={()=>onFilter('all')}>Show all entries</button>}
 </section>;
}
