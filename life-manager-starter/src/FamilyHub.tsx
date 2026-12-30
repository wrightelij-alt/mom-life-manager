import {useCallback,useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';

const modules=[
 ['child-profiles','Child Profiles'],['husband-hub','Husband Hub'],['household','Family Chores'],
 ['allowance-rewards','Allowance & Rewards'],['family-meetings','Family Meetings'],
 ['family-traditions','Family Traditions'],['gift-planner','Gift Planner'],['family-activities','Family Activities']
] as const;
const relevant=new Set<string>(['family-hub',...modules.map(m=>m[0])]);
const due=(r:StoredRecord)=>r.values.date||r.values.dueDate||'';
const done=(r:StoredRecord)=>r.values.status==='done'||r.values.status==='completed';
export function FamilyHub({user}:{user:User}){
 const [items,setItems]=useState<StoredRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const load=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database is not configured.');setLoading(false);return;}try{const rows=await createRecordsRepository(db,user.uid).list();setItems(rows.filter(r=>r.workspaceId==='personal'&&relevant.has(r.moduleId)&&typeof r.values?.title==='string'));}catch{setError('Could not load the family overview.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void load();},[load]);
 const dated=items.filter(r=>due(r)&&!done(r)).sort((a,b)=>due(a).localeCompare(due(b)));
 const open=items.filter(r=>!done(r));
 return <section aria-labelledby="family-hub-title"><h1 id="family-hub-title">Family Hub</h1><p>A private snapshot of family plans, responsibilities and upcoming moments.</p><p className="warning">Development preview. Do not enter identifying or sensitive information.</p>
 {error&&<div role="alert" className="panel"><p>{error}</p><button type="button" onClick={()=>void load()}>Retry</button></div>}
 {loading?<p role="status">Loading family overview...</p>:<>
 <div className="dashboard-grid" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,260px),1fr))',gap:'1rem'}}>
 <article className="panel"><h2>Open responsibilities</h2><p><strong>{open.length}</strong> items across Family</p><p>{items.length-open.length} completed</p></article>
 <article className="panel"><h2>Coming up</h2>{dated.length?<ul>{dated.slice(0,5).map(r=><li key={r.id}><strong>{due(r)}</strong> · {r.values.title}</li>)}</ul>:<p>No upcoming dated plans yet.</p>}</article>
 <article className="panel"><h2>Family activities</h2><p>{items.filter(r=>r.moduleId==='family-activities'&&!done(r)).length} planned</p><p>{items.filter(r=>r.moduleId==='family-activities'&&done(r)).length} completed</p></article>
 <article className="panel"><h2>Household chores</h2><p>{items.filter(r=>r.moduleId==='household'&&!done(r)).length} open</p><p>{items.filter(r=>r.moduleId==='household'&&done(r)).length} completed</p></article>
 </div>
 <h2>Family areas</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))',gap:'0.75rem'}}>{modules.map(([id,label])=><article className="panel" key={id}><h3>{label}</h3><p>{items.filter(r=>r.moduleId===id&&!done(r)).length} active · {items.filter(r=>r.moduleId===id&&done(r)).length} completed</p></article>)}</div>
 </>}
 </section>;
}
