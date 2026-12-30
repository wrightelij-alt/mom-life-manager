import {useCallback,useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
const sets=['Joyful','Luminous','Sorrowful','Glorious'] as const;
const steps=['Opening','First decade','Second decade','Third decade','Fourth decade','Fifth decade','Closing'] as const;
export function RosaryCompanion({user}:{user:User}){
 const [set,setSet]=useState<(typeof sets)[number]>('Joyful');const [step,setStep]=useState(0);const [sessions,setSessions]=useState<StoredRecord[]>([]);const [busy,setBusy]=useState(false);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const repo=db?createRecordsRepository(db,user.uid):null;
 const load=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database unavailable.');setLoading(false);return;}try{const rows=await createRecordsRepository(db,user.uid).list();setSessions(rows.filter(r=>r.moduleId==='rosary-sessions'&&r.workspaceId==='personal'));}catch{setError('Could not load previous sessions.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void load();},[load]);
 async function save(){if(!repo||busy)return;setBusy(true);setError('');try{await repo.create({moduleId:'rosary-sessions',workspaceId:'personal',values:{title:`${set} mysteries`,step:String(step),status:step===steps.length-1?'completed':'in-progress',date:new Date().toISOString().slice(0,10)}});await load();}catch{setError('Could not save the session.');}finally{setBusy(false);}}
 return <section aria-labelledby="rosary-title"><h1 id="rosary-title">Rosary Companion</h1><p>Move through a personal Rosary session at your own pace.</p><p className="warning">Development preview. This is a progress guide, not a source of licensed prayer texts or an automatic mystery calendar.</p>{error&&<div className="panel" role="alert"><p>{error}</p><button type="button" onClick={()=>void load()} disabled={busy||loading}>Retry</button></div>}
 <div className="panel"><h2>Choose a mystery set</h2><div role="group" aria-label="Mystery set" style={{display:'flex',flexWrap:'wrap',gap:'.5rem'}}>{sets.map(s=><button type="button" key={s} aria-pressed={set===s} onClick={()=>{setSet(s);setStep(0);}}>{s}</button>)}</div></div>
 <div className="panel"><h2>{steps[step]}</h2><p>Step {step+1} of {steps.length} · {set} mysteries</p><progress max={steps.length} value={step+1} style={{width:'100%'}} aria-label="Rosary session progress"/><div style={{display:'flex',gap:'.5rem',flexWrap:'wrap'}}><button type="button" disabled={step===0} onClick={()=>setStep(s=>Math.max(0,s-1))}>Previous</button><button type="button" disabled={step===steps.length-1} onClick={()=>setStep(s=>Math.min(steps.length-1,s+1))}>Next step</button><button type="button" disabled={busy||!repo} onClick={()=>void save()}>{busy?'Saving...':'Save session'}</button><button type="button" onClick={()=>setStep(0)}>Start over</button></div></div>
 <section className="panel"><h2>Saved sessions</h2>{loading?<p role="status">Loading...</p>:sessions.length?<ul>{sessions.slice(0,10).map(r=><li key={r.id}>{r.values.date||'Undated'} · {r.values.title||'Rosary'} · {r.values.status||'saved'}</li>)}</ul>:<p>No saved sessions yet.</p>}</section></section>;
}
