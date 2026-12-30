import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';

type IntentionStatus='active'|'answered'|'archived';
const statuses: IntentionStatus[]=['active','answered','archived'];
const statusOf=(item:StoredRecord):IntentionStatus=>statuses.includes(item.values.status as IntentionStatus)?item.values.status as IntentionStatus:'active';

export function PrayerIntentions({user}:{user:User}) {
  const [title,setTitle]=useState('');const [notes,setNotes]=useState('');
  const [items,setItems]=useState<StoredRecord[]>([]);const [editing,setEditing]=useState<string|null>(null);
  const [status,setStatus]=useState<IntentionStatus>('active');const [filter,setFilter]=useState<'all'|IntentionStatus>('active');
  const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const repo=db?createRecordsRepository(db,user.uid):null;
  const reload=useCallback(async()=>{
    setLoading(true);setError('');
    if(!db){setError('Database is not configured.');setLoading(false);return;}
    try{const rows=await createRecordsRepository(db,user.uid).list();setItems(rows.filter(r=>r.moduleId==='prayers'&&r.workspaceId==='personal'&&typeof r.values?.title==='string'));}
    catch{setError('Could not load prayer intentions. Your saved data has not been changed.');}
    finally{setLoading(false);}
  },[user.uid]);
  useEffect(()=>{void reload();},[reload]);
  const resetForm=()=>{setEditing(null);setTitle('');setNotes('');setStatus('active');};
  async function save(event:FormEvent){
    event.preventDefault();const cleanTitle=title.trim();const cleanNotes=notes.trim();
    if(!repo||busy||!cleanTitle||cleanTitle.length>160||cleanNotes.length>2000)return;
    setBusy(true);setError('');
    try{const values={title:cleanTitle,details:cleanNotes,status};
      if(editing){const original=items.find(item=>item.id===editing);await repo.update(editing,{...original?.values,...values});}
      else await repo.create({moduleId:'prayers',workspaceId:'personal',values});
      resetForm();await reload();
    }catch{setError('Save failed. Your form has been preserved. Please retry.');}
    finally{setBusy(false);}
  }
  async function updateStatus(item:StoredRecord,next:IntentionStatus){
    if(!repo||busy)return;setBusy(true);setError('');
    try{await repo.update(item.id,{...item.values,status:next});await reload();}
    catch{setError('Could not update this intention.');}finally{setBusy(false);}
  }
  async function remove(item:StoredRecord){
    if(!repo||busy||!window.confirm('Delete this prayer intention?'))return;
    setBusy(true);setError('');
    try{await repo.remove(item.id);if(editing===item.id)resetForm();await reload();}
    catch{setError('Delete failed. Please retry.');}finally{setBusy(false);}
  }
  const shown=items.filter(item=>filter==='all'||statusOf(item)===filter);
  return <section aria-labelledby="prayer-heading">
    <h2 id="prayer-heading">Prayer intentions</h2>
    <p>Hold intentions in prayer, mark answers with gratitude, and archive those you want to remember.</p>
    <p className="warning">Private personal intentions only. During pre-release testing, use sample information and avoid confidential details about others.</p>
    {error&&<div role="alert" className="panel"><p>{error}</p><button type="button" disabled={loading||busy} onClick={()=>void reload()}>Retry loading</button></div>}
    <div className="panel"><h3>Intentions at a glance</h3><p>{items.filter(item=>statusOf(item)==='active').length} active · {items.filter(item=>statusOf(item)==='answered').length} answered · {items.filter(item=>statusOf(item)==='archived').length} archived</p><div role="group" aria-label="Filter intentions" style={{display:'flex',gap:'.5rem',flexWrap:'wrap'}}>{(['active','answered','archived','all'] as const).map(value=><button type="button" key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{value==='all'?'All':value[0].toUpperCase()+value.slice(1)}</button>)}</div></div>
    <form className="panel" onSubmit={e=>void save(e)}>
      <h3>{editing?'Edit intention':'Add an intention'}</h3>
      <label>Intention<input required maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} disabled={busy} placeholder="What would you like to pray for?"/></label>
      <label>Notes (optional)<textarea maxLength={2000} rows={3} value={notes} onChange={e=>setNotes(e.target.value)} disabled={busy}/></label>
      <label>Progress<select value={status} disabled={busy} onChange={e=>setStatus(e.target.value as IntentionStatus)}>{statuses.map(value=><option key={value} value={value}>{value}</option>)}</select></label>
      <div><button className="primary" type="submit" disabled={busy||!repo||!title.trim()}>{busy?'Saving...':editing?'Save changes':'Add intention'}</button>{editing&&<button type="button" disabled={busy} onClick={resetForm}>Cancel editing</button>}</div>
    </form>
    <h3>Saved intentions {loading?'':`(${shown.length} shown)`}</h3>
    {loading?<p role="status">Loading intentions...</p>:error&&!items.length?<p>Unable to display intentions until loading succeeds.</p>:shown.length===0?<div className="panel"><p>{items.length?'No intentions match this filter.':'No intentions saved yet. Add your first intention above.'}</p></div>:<div className="records">{shown.map(item=><article className="panel" key={item.id}><h4 style={{overflowWrap:'anywhere'}}>{String(item.values.title)}</h4><p>Progress: {statusOf(item)}</p>{item.values.details&&<p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{String(item.values.details)}</p>}<div style={{display:'flex',flexWrap:'wrap',gap:'.5rem'}}>{statusOf(item)==='active'&&<button type="button" disabled={busy} onClick={()=>void updateStatus(item,'answered')}>Mark answered</button>}{statusOf(item)!=='archived'&&<button type="button" disabled={busy} onClick={()=>void updateStatus(item,'archived')}>Archive</button>}{statusOf(item)!=='active'&&<button type="button" disabled={busy} onClick={()=>void updateStatus(item,'active')}>Return to active</button>}<button type="button" disabled={busy} onClick={()=>{setEditing(item.id);setTitle(String(item.values.title));setNotes(String(item.values.details||''));setStatus(statusOf(item));}}>Edit</button><button type="button" disabled={busy} onClick={()=>void remove(item)}>Delete</button></div></article>)}</div>}
  </section>;
}
