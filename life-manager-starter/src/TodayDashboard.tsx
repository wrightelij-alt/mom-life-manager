import {useCallback,useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
import {Button,StateMessage} from './ui';
import {TodayFocus} from './TodayFocus';
import './today-dashboard-soft.css';
function todayKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function TodayDashboard({user}:{user:User}){
 const [records,setRecords]=useState<StoredRecord[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const refresh=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database is not configured.');setLoading(false);return;}try{const rows=await createRecordsRepository(db,user.uid).list();setRecords(rows.filter(r=>r.workspaceId==='personal'&&r.values&&typeof r.values==='object'));}catch{setError('Dashboard data could not be loaded. Check your connection and permissions.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void refresh();},[refresh]);
 const day=todayKey();const tasks=records.filter(r=>r.moduleId==='tasks');
 const groups=[{title:'Meals',label:'Kitchen',items:records.filter(r=>r.moduleId==='meals'&&r.values.dueDate===day),render:(r:StoredRecord)=>`${r.values.slot||'Meal'}: ${r.values.title}`},{title:'Home care',label:'Home',items:records.filter(r=>r.moduleId==='household'&&r.values.dueDate===day),render:(r:StoredRecord)=>r.values.title},{title:'Movement',label:'Wellness',items:records.filter(r=>r.moduleId==='exercise'&&r.values.dueDate===day),render:(r:StoredRecord)=>`${r.values.title} · ${r.values.minutes||'?'} minutes`}];
 async function toggle(task:StoredRecord){if(!db||busy)return;setBusy(true);setError('');try{await createRecordsRepository(db,user.uid).update(task.id,{...task.values,completed:task.values.completed==='true'?'false':'true'});await refresh();}catch{setError('Could not update this task. Try again.');}finally{setBusy(false);}}
 return <section className="today-dashboard" aria-labelledby="today-title"><header className="page-heading"><div><p className="eyebrow">Personal workspace</p><h1 id="today-title">Today</h1><time dateTime={day}>{new Intl.DateTimeFormat(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(new Date())}</time></div><Button className="page-heading__action" variant="quiet" onClick={()=>void refresh()} disabled={loading||busy}>Refresh dashboard</Button></header>
 {loading?<StateMessage kind="loading" title="Getting things ready">Loading your day...</StateMessage>:error&&!records.length?<StateMessage kind="error" title="Your dashboard is unavailable">{error}</StateMessage>:<><TodayFocus tasks={tasks} day={day} onToggle={task=>void toggle(task)} busy={busy||loading}/><div className="today-soft-stream" aria-label="Other parts of today">{groups.map(g=><section key={g.title}><p className="eyebrow">{g.label}</p><h2>{g.title}</h2>{g.items.length?<ul>{g.items.map(r=><li key={r.id}>{g.render(r)}</li>)}</ul>:<p>Nothing scheduled for today.</p>}</section>)}<section><p className="eyebrow">Private</p><h2>Prayer</h2><p>{records.filter(r=>r.moduleId==='prayers').length} saved intentions</p><small>Intention details stay off the dashboard.</small></section></div><p className="today-soft-note">Calendar, weather and Mass readings are not connected. No external information is invented.</p></>}
 {error&&records.length>0&&<p role="alert">{error}</p>}<p className="warning">Pre-release workspace. Only personal, owner-scoped records are displayed. Automatic reminders and external integrations are not active.</p></section>;
}
