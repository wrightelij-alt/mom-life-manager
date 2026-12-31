import {useState} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
import './pantry-restock.css';
const normalized=(s:string)=>s.trim().toLocaleLowerCase();
export function restockCandidates(records:StoredRecord[]){
 const personal=records.filter(r=>r.workspaceId==='personal');
 const listed=new Set(personal.filter(r=>r.moduleId==='groceries'&&r.values.checked!=='true').map(r=>normalized(r.values.title||'')));
 return personal.filter(r=>r.moduleId==='pantry-inventory'&&['running low','restock'].includes(r.values.stage)&&r.values.title?.trim()&&!listed.has(normalized(r.values.title)));
}
export function PantryRestock({user,records,onAdded}:{user:User;records:StoredRecord[];onAdded:()=>Promise<void>}){
 const [busy,setBusy]=useState<string|null>(null),[error,setError]=useState(''),[message,setMessage]=useState('');
 const candidates=restockCandidates(records);
 async function add(item:StoredRecord){if(!db||busy)return;setBusy(item.id);setError('');setMessage('');try{
  const repo=createRecordsRepository(db,user.uid);
  const latest=await repo.list();
  if(!restockCandidates(latest).some(r=>r.id===item.id)){setMessage(`${item.values.title} is already on your grocery list or no longer needs restocking.`);await onAdded();return;}
  await repo.create({moduleId:'groceries',workspaceId:'personal',values:{title:item.values.title.trim(),quantity:'1',category:'other',listName:'Main',checked:'false'}});
  setMessage(`${item.values.title} added to your Main grocery list. Review the quantity before shopping.`);
  await onAdded();
 }catch{setError('Could not add the item. Please try again.');}finally{setBusy(null);}}
 return <section className="pantry-restock" aria-label="Pantry restock suggestions"><h2>Restock from your pantry</h2><p>Items you marked low or needing restock can be added to your Main grocery list. Quantities default to 1 for review.</p>{candidates.length?<ul>{candidates.map(r=><li key={r.id}><strong>{r.values.title}</strong><span>{r.values.stage}</span><button type="button" disabled={busy!==null||!db} onClick={()=>void add(r)}>{busy===r.id?'Adding…':'Add to groceries →'}</button></li>)}</ul>:<p>No unlisted pantry items marked low or needing restock.</p>}{message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}</section>;
}
