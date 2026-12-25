import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord,type RecordValues} from './recordsRepository';
import {nextOccurrence,type RepeatRule} from './recurrence';
import {completeTaskTransaction} from './completeTaskTransaction';

const repeatRules:RepeatRule[]=['none','daily','weekly','monthly','yearly'];
const priorities=['low','normal','high'] as const;
function validDate(value:string):boolean {if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;try{nextOccurrence(value,'daily');return true;}catch{return false;}}
function clean(values:RecordValues):RecordValues {return {title:(values.title||'').trim(),details:(values.details||'').trim(),dueDate:values.dueDate||'',priority:priorities.includes(values.priority as typeof priorities[number])?values.priority:'normal',recurrence:repeatRules.includes(values.recurrence as RepeatRule)?values.recurrence:'none',completed:values.completed==='true'?'true':'false'};}
export function TaskManager({user}:{user:User}) {
 const [items,setItems]=useState<StoredRecord[]>([]);
 const [draft,setDraft]=useState<RecordValues>({title:'',details:'',dueDate:'',priority:'normal',recurrence:'none',completed:'false'});
 const [editing,setEditing]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const repo=db?createRecordsRepository(db,user.uid):null;
 const reload=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database is not configured.');setLoading(false);return;}try{const rows=await createRecordsRepository(db,user.uid).list();setItems(rows.filter(r=>r.moduleId==='tasks'&&r.workspaceId==='personal'&&r.values&&typeof r.values.title==='string'));}catch{setError('Tasks could not be loaded. Check connection and permissions.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void reload();},[reload]);
 const reset=()=>{setEditing(null);setDraft({title:'',details:'',dueDate:'',priority:'normal',recurrence:'none',completed:'false'});};
 const prepared=clean(draft);
 const invalid=!prepared.title|| (!!prepared.dueDate&&!validDate(prepared.dueDate)) || (prepared.recurrence!=='none'&&!prepared.dueDate);
 let next:string|null=null;
 if(prepared.dueDate&&validDate(prepared.dueDate)){next=nextOccurrence(prepared.dueDate,prepared.recurrence as RepeatRule);}
 async function submit(event:FormEvent){event.preventDefault();if(!repo||busy||invalid)return;setBusy(true);setError('');try{if(editing)await repo.update(editing,prepared);else await repo.create({moduleId:'tasks',workspaceId:'personal',values:prepared});reset();await reload();}catch{setError('Save failed. Your form is preserved for retry.');}finally{setBusy(false);}}
 async function setComplete(item:StoredRecord,done:boolean){if(!repo||!db||busy)return;setBusy(true);setError('');try{if(done){const updated=await completeTaskTransaction(db,user.uid,item.id,item.values.dueDate||'');await reload();if(!updated)setError('This task changed elsewhere. The latest version was loaded.');return;}await repo.update(item.id,{...item.values,completed:'false'});await reload();}catch{setError('Could not update task. Please retry.');}finally{setBusy(false);}}
 async function remove(item:StoredRecord){if(!repo||busy||!window.confirm(`Delete task "${item.values.title}"?`))return;setBusy(true);setError('');try{await repo.remove(item.id);await reload();}catch{setError('Delete failed. Please retry.');}finally{setBusy(false);}}
 return <section><h2>Tasks</h2><p className="warning">Pre-release test workflow. Personal tasks only; do not enter sensitive information. Recurring tasks advance when completed; reminders are not active.</p>{error&&<p role="alert">{error}</p>}<form className="panel" onSubmit={submit}><h3>{editing?'Edit task':'Add task'}</h3><label>Task title<input required maxLength={160} value={draft.title||''} onChange={e=>setDraft(v=>({...v,title:e.target.value}))}/></label><label>Notes<input value={draft.details||''} onChange={e=>setDraft(v=>({...v,details:e.target.value}))}/></label><label>Due date<input type="date" value={draft.dueDate||''} onChange={e=>setDraft(v=>({...v,dueDate:e.target.value}))}/></label><label>Priority<select value={draft.priority||'normal'} onChange={e=>setDraft(v=>({...v,priority:e.target.value}))}>{priorities.map(p=><option key={p} value={p}>{p}</option>)}</select></label><label>Repeat preview<select value={draft.recurrence||'none'} onChange={e=>setDraft(v=>({...v,recurrence:e.target.value}))}>{repeatRules.map(r=><option key={r} value={r}>{r}</option>)}</select></label>{next&&<p role="status">Next due date after completion: {next}. No reminders are sent.</p>}{prepared.recurrence!=='none'&&!prepared.dueDate&&<p role="alert">Choose a due date to preview recurrence.</p>}<button className="primary" type="submit" disabled={busy||invalid}>{busy?'Saving...':editing?'Save task':'Add task'}</button>{editing&&<button type="button" onClick={reset}>Cancel edit</button>}</form><h3>Personal tasks</h3>{loading?<p role="status">Loading tasks...</p>:items.length===0?<p>No tasks recorded yet.</p>:<div className="records">{items.map(item=><article key={item.id}><strong>{item.values.title}</strong><p>Due: {item.values.dueDate||'Not set'} · Priority: {item.values.priority||'normal'}</p><p>{item.values.details}</p><label><input type="checkbox" checked={item.values.completed==='true'} disabled={busy} onChange={e=>void setComplete(item,e.target.checked)}/> Complete</label><button type="button" disabled={busy} onClick={()=>{setEditing(item.id);setDraft({...item.values});}}>Edit</button><button type="button" disabled={busy} onClick={()=>void remove(item)}>Delete</button></article>)}</div>}</section>;
}
