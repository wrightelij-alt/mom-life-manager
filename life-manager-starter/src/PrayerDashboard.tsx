import {useCallback,useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
const sources=[['prayer-intentions','Prayer intentions'],['spiritual-journal','Journal reflections'],['rosary-sessions','Rosary sessions'],['spiritual-goals','Spiritual goals']] as const;
export function PrayerDashboard({user}:{user:User}){
 const [items,setItems]=useState<StoredRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const load=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database unavailable.');setLoading(false);return;}try{const rows=await createRecordsRepository(db,user.uid).list();setItems(rows.filter(r=>r.workspaceId==='personal'&&sources.some(([id])=>id===r.moduleId)));}catch{setError('Could not load prayer overview.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void load();},[load]);
 const active=items.filter(r=>r.values.status!=='completed'&&r.values.status!=='done');
 return <section aria-labelledby="prayer-dash-title"><h1 id="prayer-dash-title">Prayer Dashboard</h1><p>A quiet overview of saved intentions, reflection and prayer practice.</p><p className="warning">Private development preview. This dashboard only reflects records actually saved in your account.</p>{error&&<div role="alert" className="panel"><p>{error}</p><button type="button" disabled={loading} onClick={()=>void load()}>Retry</button></div>}{loading?<p role="status">Loading prayer overview...</p>:<><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,230px),1fr))',gap:'1rem'}}>{sources.map(([id,label])=><article className="panel" key={id}><h2>{label}</h2><p><strong>{items.filter(r=>r.moduleId===id).length}</strong> saved</p>{id==='prayer-intentions'&&<p>{active.filter(r=>r.moduleId===id).length} active intentions</p>}</article>)}</div><section className="panel"><h2>Recent prayer activity</h2>{items.length?<ul>{items.slice(0,8).map(r=><li key={r.id}>{sources.find(([id])=>id===r.moduleId)?.[1]}: {r.values.title||'Saved session'}</li>)}</ul>:<p>No saved prayer activity yet. Begin with Prayer Intentions or Spiritual Journal.</p>}</section></>}</section>;
}
