import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';

export const familyPages=[
 {id:'family-hub',label:'Family Hub',description:'Private overview of family activities and responsibilities.'},
 {id:'child-profiles',label:'Child Profiles',description:'Keep minimal, non-sensitive family reference notes. Do not enter identifying or medical details.'},
 {id:'husband-hub',label:'Husband Hub',description:'Private notes and shared-life planning, without shared accounts.'},
 {id:'family-chores',label:'Chores',description:'Track family responsibilities and completion.'},
 {id:'allowance-rewards',label:'Allowance and Rewards',description:'Record non-financial rewards and household agreements; no payments.'},
 {id:'family-meetings',label:'Family Meetings',description:'Record meeting agendas, decisions, and follow-ups.'},
 {id:'family-traditions',label:'Family Traditions',description:'Plan traditions and recurring family moments.'},
 {id:'gift-planner',label:'Gift Planner',description:'Keep gift ideas and occasions private.'},
 {id:'family-activities',label:'Family Activities',description:'Plan activities and dates for the family.'},
] as const;
export type FamilyPageId=typeof familyPages[number]['id'];
const dateKey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function FamilyPages({user,page}:{user:User;page:FamilyPageId}){
 const definition=familyPages.find(p=>p.id===page)!;
 const [records,setRecords]=useState<StoredRecord[]>([]);const [title,setTitle]=useState('');const [notes,setNotes]=useState('');const [date,setDate]=useState('');const [editing,setEditing]=useState<string|null>(null);const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [showCompleted,setShowCompleted]=useState(true);
 const repo=db?createRecordsRepository(db,user.uid):null;
 const load=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database not configured.');setLoading(false);return;}try{const all=await createRecordsRepository(db,user.uid).list();setRecords(all.filter(r=>r.moduleId===page&&r.workspaceId==='personal'&&typeof r.values?.title==='string'));}catch{setError('Could not load saved family records. Please retry.');}finally{setLoading(false);}},[user.uid,page]);
 useEffect(()=>{setTitle('');setNotes('');setDate('');setEditing(null);void load();},[load]);
 const reset=()=>{setTitle('');setNotes('');setDate('');setEditing(null);};
 async function save(e:FormEvent){e.preventDefault();if(!repo||busy||!title.trim()||title.trim().length>120||notes.length>2000||(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date)))return;setBusy(true);setError('');try{const old=records.find(r=>r.id===editing);const values={title:title.trim(),notes:notes.trim(),date,status:old?.values.status||'open'};if(editing)await repo.update(editing,values);else await repo.create({moduleId:page,workspaceId:'personal',values});reset();await load();}catch{setError('Save failed. Your form is still available.');}finally{setBusy(false);}}
 async function change(record:StoredRecord,values:Record<string,string>){if(!repo||busy)return;setBusy(true);setError('');try{await repo.update(record.id,values);await load();}catch{setError('Could not update this entry.');}finally{setBusy(false);}}
 async function remove(record:StoredRecord){if(!repo||busy||!window.confirm('Delete this family entry?'))return;setBusy(true);setError('');try{await repo.remove(record.id);if(editing===record.id)reset();await load();}catch{setError('Could not delete this entry.');}finally{setBusy(false);}}
 const shown=records.filter(r=>showCompleted||r.values.status!=='completed');const upcoming=records.filter(r=>r.values.date&&r.values.date>=dateKey(new Date())&&r.values.status!=='completed').sort((a,b)=>a.values.date.localeCompare(b.values.date));
 return <section aria-labelledby="family-title"><h1 id="family-title">{definition.label}</h1><p>{definition.description}</p><p className="warning">Private development preview. Use sample, non-sensitive information. No family sharing or notifications.</p>
 {page==='family-hub'&&<div className="panel"><h2>Family overview</h2><p>{records.filter(r=>r.values.status!=='completed').length} open entries · {records.filter(r=>r.values.status==='completed').length} completed</p><h3>Upcoming</h3>{upcoming.length?<ul>{upcoming.slice(0,8).map(r=><li key={r.id}>{r.values.date}: {r.values.title}</li>)}</ul>:<p>No upcoming family entries on this page.</p>}</div>}
 {error&&<div className="panel" role="alert"><p>{error}</p><button type="button" disabled={loading||busy} onClick={()=>void load()}>Retry</button></div>}
 <form className="panel" onSubmit={e=>void save(e)}><h2>{editing?'Edit entry':'Add entry'}</h2><label>Title<input required maxLength={120} value={title} disabled={busy} onChange={e=>setTitle(e.target.value)}/></label><label>Notes<textarea rows={3} maxLength={2000} value={notes} disabled={busy} onChange={e=>setNotes(e.target.value)}/></label><label>Optional date<input type="date" value={date} disabled={busy} onChange={e=>setDate(e.target.value)}/></label><button type="submit" className="primary" disabled={busy||!repo||!title.trim()}>{busy?'Saving...':editing?'Save changes':'Add entry'}</button>{editing&&<button type="button" onClick={reset} disabled={busy}>Cancel</button>}</form>
 <h2>Saved entries {loading?'':`(${records.length})`}</h2><label><input type="checkbox" checked={showCompleted} onChange={e=>setShowCompleted(e.target.checked)}/> Show completed entries</label>
 {loading?<p role="status">Loading...</p>:shown.length===0?<div className="panel"><p>{records.length?'No open entries.':'No entries yet.'}</p></div>:<div className="records">{shown.map(r=><article className="panel" key={r.id}><h3 style={{overflowWrap:'anywhere'}}>{r.values.title}</h3>{r.values.notes&&<p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{r.values.notes}</p>}{r.values.date&&<p>Date: {r.values.date}</p>}<p>Status: {r.values.status==='completed'?'Completed':'Open'}</p><button type="button" disabled={busy} onClick={()=>void change(r,{...r.values,status:r.values.status==='completed'?'open':'completed'})}>{r.values.status==='completed'?'Reopen':'Complete'}</button><button type="button" disabled={busy} onClick={()=>{setEditing(r.id);setTitle(r.values.title);setNotes(r.values.notes||'');setDate(r.values.date||'');}}>Edit</button><button type="button" disabled={busy} onClick={()=>void remove(r)}>Delete</button></article>)}</div>}
 </section>;
}
