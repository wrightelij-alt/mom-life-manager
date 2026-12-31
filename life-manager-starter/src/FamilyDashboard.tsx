import {useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
import {familySpecs,type FamilyKind} from './FamilyStudio';
import './family-dashboard.css';
const groups=[
 {title:'People & connection',pages:['child-profiles','husband-hub','family-meetings']},
 {title:'Shared responsibilities',pages:['chores','allowance-and-rewards']},
 {title:'Memories & celebrations',pages:['family-traditions','gift-planner','family-activities']},
] as const;
export function familyDashboardCount(rows:StoredRecord[],kind:FamilyKind){return rows.filter(r=>r.workspaceId==='personal'&&r.moduleId===`family-${kind}`).length;}
export function FamilyDashboard({user,onNavigate}:{user:User;onNavigate:(page:string)=>void}){
 const [rows,setRows]=useState<StoredRecord[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let active=true;if(!db){setError('Database unavailable.');setLoading(false);return;}createRecordsRepository(db,user.uid).list().then(result=>{if(active)setRows(result.filter(r=>r.workspaceId==='personal'));}).catch(()=>{if(active)setError('Could not load family overview.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[user.uid]);
 const count=groups.reduce((sum,group)=>sum+group.pages.reduce((n,id)=>n+familyDashboardCount(rows,id as FamilyKind),0),0);
 return <section className="family-dashboard"><header><p className="eyebrow">Family · connected overview</p><h1>Family Constellation</h1><p>Find shared responsibilities, important conversations, and traditions in one place without displaying private notes on the dashboard.</p></header><div className="family-dashboard-heart"><strong>{loading?'…':count}</strong><span>saved family entries</span><p>Choose a part of family life to open its own workspace.</p></div><div className="family-dashboard-path">{groups.map(group=><section key={group.title}><h2>{group.title}</h2>{group.pages.map(id=>{const spec=familySpecs[id as FamilyKind];return <button type="button" key={id} onClick={()=>onNavigate('family-'+id)}><strong>{spec.title} ↗</strong><small>{loading?'Loading…':`${familyDashboardCount(rows,id as FamilyKind)} saved entries`}</small></button>;})}</section>)}</div>{error&&<p role="alert">{error}</p>}<p className="warning">Owner-only family records. No shared accounts or private profile details are exposed here.</p></section>;
}
