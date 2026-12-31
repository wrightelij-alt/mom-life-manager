import {useCallback,useEffect,useRef,useState,type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
import {PrayerIntentions} from './PrayerIntentions';
import {ReflectionPath} from './ReflectionPath';
import './reflection-path.css';
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
export function SpiritualHome({user}:{user:User}){
 const [entries,setEntries]=useState<StoredRecord[]>([]);const [date,setDate]=useState(today());const [reflection,setReflection]=useState('');const [editing,setEditing]=useState<string|null>(null);const [busy,setBusy]=useState(false);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const editor=useRef<HTMLTextAreaElement>(null);
 const repo=db?createRecordsRepository(db,user.uid):null;
 const load=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database is not configured.');setLoading(false);return;}try{const records=await createRecordsRepository(db,user.uid).list();setEntries(records.filter(r=>r.moduleId==='spiritual-reflection'&&r.workspaceId==='personal'&&typeof r.values?.title==='string').sort((a,b)=>String(b.values.title).localeCompare(String(a.values.title))));}catch{setError('Unable to load reflections. Try again.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void load();},[load]);
 const clear=()=>{setEditing(null);setReflection('');setDate(today());};
 const beginPrompt=(question:string)=>{setEditing(null);setDate(today());setReflection(current=>current.trim()?current:question+'\n\n');requestAnimationFrame(()=>{editor.current?.scrollIntoView({behavior:'smooth',block:'center'});editor.current?.focus();});};
 async function save(e:FormEvent){e.preventDefault();if(!repo||busy||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!reflection.trim()||reflection.trim().length>4000)return;setBusy(true);setError('');try{const values={title:date,details:reflection.trim()};if(editing)await repo.update(editing,values);else await repo.create({moduleId:'spiritual-reflection',workspaceId:'personal',values});clear();await load();}catch{setError('Could not save. Your reflection remains in the form.');}finally{setBusy(false);}}
 async function remove(entry:StoredRecord){if(!repo||busy||!window.confirm('Delete this reflection?'))return;setBusy(true);setError('');try{await repo.remove(entry.id);if(editing===entry.id)clear();await load();}catch{setError('Delete failed. Please retry.');}finally{setBusy(false);}}
 return <section aria-labelledby="spiritual-home-title">
  <h2 id="spiritual-home-title">A place to begin</h2><p>Start with a quiet moment, then return to the prayers and reflections you've saved.</p>
  <ReflectionPath onChoose={beginPrompt}/>
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,340px),1fr))',gap:'1.2rem',alignItems:'start'}}>
   <form className="panel" onSubmit={e=>void save(e)}><h3>{editing?'Revisit a reflection':'Put this moment into words'}</h3><p>Your writing is private to your signed-in account.</p><label>Date<input type="date" required value={date} disabled={busy} onChange={e=>setDate(e.target.value)}/></label><label>Reflection<textarea ref={editor} required rows={8} maxLength={4000} value={reflection} disabled={busy} onChange={e=>setReflection(e.target.value)} placeholder="Start wherever you are today..."/></label><button className="primary" type="submit" disabled={busy||!repo||!date||!reflection.trim()}>{busy?'Saving...':editing?'Save changes':'Save reflection'}</button>{editing&&<button type="button" disabled={busy} onClick={clear}>Cancel editing</button>}</form>
   <section aria-label="Reflection archive"><h3>Moments to revisit {loading?'':`· ${entries.length}`}</h3>{error&&<div className="panel" role="alert"><p>{error}</p><button type="button" disabled={loading||busy} onClick={()=>void load()}>Retry loading</button></div>}{loading?<p role="status">Loading reflections...</p>:error&&!entries.length?<p>Reflections are unavailable until loading succeeds.</p>:entries.length===0?<div className="panel"><p>Your first reflection will appear here. There is no need to write every day.</p></div>:<div style={{display:'grid',gap:'.75rem'}}>{entries.map(entry=><article className="panel" key={entry.id}><h4>{entry.values.title}</h4><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{entry.values.details}</p><button type="button" disabled={busy} onClick={()=>{setEditing(entry.id);setDate(String(entry.values.title));setReflection(String(entry.values.details||''));editor.current?.focus();}}>Revisit & edit</button><button type="button" disabled={busy} onClick={()=>void remove(entry)}>Delete</button></article>)}</div>}</section>
  </div>
  <div style={{marginTop:'2rem'}}><PrayerIntentions user={user}/></div>
 </section>;
}
