import {useCallback,useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
const mysteries={
 Joyful:['The Annunciation','The Visitation','The Nativity','The Presentation in the Temple','The Finding in the Temple'],
 Luminous:['The Baptism of Jesus','The Wedding at Cana','The Proclamation of the Kingdom','The Transfiguration','The Institution of the Eucharist'],
 Sorrowful:['The Agony in the Garden','The Scourging at the Pillar','The Crowning with Thorns','The Carrying of the Cross','The Crucifixion'],
 Glorious:['The Resurrection','The Ascension','The Descent of the Holy Spirit','The Assumption of Mary','The Coronation of Mary']
} as const;
type MysterySet=keyof typeof mysteries;
const sets=Object.keys(mysteries) as MysterySet[];
const steps=['Opening','First decade','Second decade','Third decade','Fourth decade','Fifth decade','Closing'] as const;
export function RosaryCompanion({user}:{user:User}){
 const [set,setSet]=useState<MysterySet>('Joyful');const [step,setStep]=useState(0);const [sessions,setSessions]=useState<StoredRecord[]>([]);const [busy,setBusy]=useState(false);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const repo=db?createRecordsRepository(db,user.uid):null;
 const load=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database unavailable.');setLoading(false);return;}try{const rows=await createRecordsRepository(db,user.uid).list();setSessions(rows.filter(r=>r.moduleId==='rosary-sessions'&&r.workspaceId==='personal'));}catch{setError('Could not load previous sessions.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void load();},[load]);
 async function save(){if(!repo||busy)return;setBusy(true);setError('');try{await repo.create({moduleId:'rosary-sessions',workspaceId:'personal',values:{title:`${set} mysteries`,step:String(step),status:step===steps.length-1?'completed':'in-progress',date:new Date().toISOString().slice(0,10)}});await load();}catch{setError('Could not save the session.');}finally{setBusy(false);}}
 function resume(record:StoredRecord){const label=record.values.title||'';const savedSet=sets.find(item=>label===item+' mysteries');const savedStep=Number(record.values.step);if(!savedSet||!Number.isInteger(savedStep)||savedStep<0||savedStep>=steps.length){setError('This saved session cannot be resumed.');return;}setSet(savedSet);setStep(savedStep);setError('');}
 const mystery=step>=1&&step<=5?mysteries[set][step-1]:null;
 return <section aria-labelledby="rosary-title"><h1 id="rosary-title">Rosary Companion</h1><p>Move through a personal Rosary session at your own pace.</p><p className="warning">This is a progress and mystery guide, not an automatic liturgical schedule or a complete prayer text.</p>{error&&<div className="panel" role="alert"><p>{error}</p><button type="button" onClick={()=>void load()} disabled={busy||loading}>Retry</button></div>}
 <div className="panel"><h2>Choose a mystery set</h2><div role="group" aria-label="Mystery set" style={{display:'flex',flexWrap:'wrap',gap:'.5rem'}}>{sets.map(s=><button type="button" key={s} aria-pressed={set===s} onClick={()=>{setSet(s);setStep(0);}}>{s}</button>)}</div><ol>{mysteries[set].map(name=><li key={name}>{name}</li>)}</ol></div>
 <div className="panel"><h2>{steps[step]}</h2>{mystery&&<p><strong>Contemplate: {mystery}</strong></p>}<p>Step {step+1} of {steps.length} · {set} mysteries</p><progress max={steps.length} value={step+1} style={{width:'100%'}} aria-label="Rosary session progress"/><div style={{display:'flex',gap:'.5rem',flexWrap:'wrap'}}><button type="button" disabled={step===0} onClick={()=>setStep(s=>Math.max(0,s-1))}>Previous</button><button type="button" disabled={step===steps.length-1} onClick={()=>setStep(s=>Math.min(steps.length-1,s+1))}>Next step</button><button type="button" disabled={busy||!repo} onClick={()=>void save()}>{busy?'Saving...':'Save session'}</button><button type="button" onClick={()=>setStep(0)}>Start over</button></div></div>
 <section className="panel"><h2>Saved sessions</h2>{loading?<p role="status">Loading...</p>:sessions.length?<ul>{sessions.slice(0,10).map(r=><li key={r.id}>{r.values.date||'Undated'} · {r.values.title||'Rosary'} · {r.values.status||'saved'} <button type="button" onClick={()=>resume(r)}>Resume</button></li>)}</ul>:<p>No saved sessions yet.</p>}</section></section>;
}
