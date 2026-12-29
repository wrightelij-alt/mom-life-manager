import {useCallback,useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
import {BentoCard,StateMessage} from './ui';

function tomorrow(){const d=new Date();d.setDate(d.getDate()+1);return {key:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,label:new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(d)};}
export function TomorrowDashboard({user}:{user:User}){
 const [items,setItems]=useState<StoredRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const load=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database not configured.');setLoading(false);return;}try{const rows=await createRecordsRepository(db,user.uid).list();setItems(rows.filter(r=>r.workspaceId==='personal'));}catch{setError('Tomorrow’s information could not be loaded.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void load();},[load]);
 const day=tomorrow();const tasks=items.filter(i=>i.moduleId==='tasks'&&i.values?.dueDate===day.key&&i.values.completed!=='true');const chores=items.filter(i=>i.moduleId==='household'&&i.values?.dueDate===day.key&&i.values.status!=='done');const meals=items.filter(i=>i.moduleId==='meals'&&i.values?.dueDate===day.key);const exercise=items.filter(i=>i.moduleId==='exercise'&&i.values?.dueDate===day.key);
 const list=(rows:StoredRecord[],empty:string)=>(rows.length?<ul>{rows.map(i=><li key={i.id}>{i.values.title}</li>)}</ul>:<p>{empty}</p>);
 return <section className="today-dashboard" aria-labelledby="tomorrow-title"><header className="page-heading"><div><h1 id="tomorrow-title">Tomorrow Dashboard</h1><p><time dateTime={day.key}>{day.label}</time></p></div><button type="button" disabled={loading} onClick={()=>void load()}>Refresh</button></header>
 {loading?<StateMessage kind="loading" title="Preparing tomorrow">Loading your plans...</StateMessage>:error?<div role="alert" className="panel"><p>{error}</p><button type="button" onClick={()=>void load()}>Retry loading</button></div>:<div className="dashboard-grid"><BentoCard title="Tomorrow's checklist" eyebrow="Tasks" featured>{list(tasks,'No open tasks due tomorrow.')}</BentoCard><BentoCard title="Meals and preparation" eyebrow="Kitchen">{list(meals,'No meals scheduled. Check the Meal Planner for preparation.')}</BentoCard><BentoCard title="Chores" eyebrow="Home">{list(chores,'No chores due tomorrow.')}</BentoCard><BentoCard title="Movement" eyebrow="Wellness">{list(exercise,'No exercise scheduled tomorrow.')}</BentoCard><BentoCard title="Calendar and weather" eyebrow="External connections"><p>Calendar synchronization and weather forecasts are not connected. No events or forecasts are invented.</p></BentoCard></div>}
 <p className="warning">Personal development preview. Plans shown are from saved records only.</p></section>;
}
