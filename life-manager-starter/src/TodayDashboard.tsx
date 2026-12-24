import {useCallback,useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
function todayKey():string {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function completed(item:StoredRecord):boolean {return item.values.completed==='true';}
export function TodayDashboard({user}:{user:User}) {
 const [records,setRecords]=useState<StoredRecord[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const refresh=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database is not configured.');setLoading(false);return;}try{const result=await createRecordsRepository(db,user.uid).list();setRecords(result.filter(item=>item.workspaceId==='personal'&&item.values&&typeof item.values==='object'));}catch{setRecords([]);setError('Dashboard data could not be loaded. Check your connection and permissions.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void refresh();},[refresh]);
 const day=todayKey();
 const tasks=records.filter(r=>r.moduleId==='tasks');
 const due=tasks.filter(r=>r.values.dueDate===day);
 const open=due.filter(r=>!completed(r));
 const priority=tasks.filter(r=>r.values.priority==='high'&&!completed(r)).slice(0,5);
 const done=tasks.filter(completed).length;
 const percent=tasks.length?Math.round(done/tasks.length*100):null;
 const meals=records.filter(r=>r.moduleId==='meals'&&r.values.dueDate===day);
 const chores=records.filter(r=>r.moduleId==='household'&&r.values.dueDate===day);
 const exercise=records.filter(r=>r.moduleId==='exercise'&&r.values.dueDate===day);
 const intentions=records.filter(r=>r.moduleId==='prayers').length;
 return <section aria-labelledby="today-title"><h2 id="today-title">Today</h2><p>{new Intl.DateTimeFormat(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(new Date())}</p><button type="button" onClick={()=>void refresh()} disabled={loading}>Refresh dashboard</button>{loading?<p role="status">Loading your day...</p>:error?<p role="alert">{error}</p>:<div className="dashboard-grid"><article className="dashboard-card"><h3>Today's tasks</h3>{open.length?<ul>{open.map(t=><li key={t.id}>{t.values.title}</li>)}</ul>:<p>No open tasks due today.</p>}<p>{percent===null?'No tasks to measure yet.':`${percent}% of all recorded tasks marked complete.`}</p></article><article className="dashboard-card"><h3>Top priorities</h3>{priority.length?<ul>{priority.map(t=><li key={t.id}>{t.values.title}</li>)}</ul>:<p>No high-priority tasks recorded.</p>}</article><article className="dashboard-card"><h3>Dinner and meals</h3>{meals.length?<ul>{meals.map(m=><li key={m.id}>{m.values.slot||'meal'}: {m.values.title}</li>)}</ul>:<p>No meal plan recorded for today.</p>}</article><article className="dashboard-card"><h3>Daily chores</h3>{chores.length?<ul>{chores.map(c=><li key={c.id}>{c.values.title}</li>)}</ul>:<p>No chores scheduled for today.</p>}</article><article className="dashboard-card"><h3>Movement</h3>{exercise.length?<ul>{exercise.map(e=><li key={e.id}>{e.values.title} · {e.values.minutes||'?'} minutes</li>)}</ul>:<p>No exercise scheduled today.</p>}</article><article className="dashboard-card"><h3>Prayer</h3><p>{intentions===0?'No private intentions recorded.':`${intentions} private intention${intentions===1?'':'s'} saved.`}</p><p>Intention details are not shown on the dashboard.</p></article><article className="dashboard-card"><h3>Calendar, weather and Mass readings</h3><p>Not connected yet. No calendar events, forecasts or readings are being invented.</p></article></div>}<p className="warning">Pre-release dashboard. Only personal, owner-scoped records are displayed. External integrations and automatic reminders are not active.</p></section>;
}
