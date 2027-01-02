import {useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import type {StoredRecord} from './recordsRepository';

function key(uid:string){return `mom-life-quick-wins:${uid}`;}
function read(uid:string):string[]{try{const value=JSON.parse(localStorage.getItem(key(uid))||'[]');return Array.isArray(value)?[...new Set(value.filter((x):x is string=>typeof x==='string'))]:[];}catch{return [];}}
function save(uid:string,ids:string[]){try{localStorage.setItem(key(uid),JSON.stringify(ids));}catch{/* Preferences are optional. */}}
export function quickWinTasks(records:StoredRecord[],marked:string[]){return records.filter(r=>r.workspaceId==='personal'&&r.moduleId==='tasks'&&r.values.completed!=='true'&&marked.includes(r.id));}
export function QuickWins({user,records,onNavigate}:{user:User;records:StoredRecord[];onNavigate?:(page:string)=>void}){
 const [marked,setMarked]=useState<string[]>(()=>read(user.uid));
 const [candidate,setCandidate]=useState('');
 const [showAll,setShowAll]=useState(false);
 useEffect(()=>{setMarked(read(user.uid));setCandidate('');setShowAll(false);},[user.uid]);
 const tasks=records.filter(r=>r.workspaceId==='personal'&&r.moduleId==='tasks'&&r.values.completed!=='true');
 const chosen=quickWinTasks(records,marked);
 const visible=showAll?chosen:chosen.slice(0,5);
 function change(ids:string[]){const next=[...new Set(ids)];setMarked(next);save(user.uid,next);}
 return <details className="today-quick-wins"><summary>Quick wins ({chosen.length})</summary><p>You decide what feels manageable. This list is a local shortcut, not another task tracker.</p><label>Choose an unfinished task to keep handy<select value={candidate} onChange={e=>setCandidate(e.target.value)}><option value="">Choose a task</option>{tasks.filter(r=>!marked.includes(r.id)).map(r=><option key={r.id} value={r.id}>{r.values.title||'Untitled task'}</option>)}</select></label><button type="button" disabled={!candidate||!tasks.some(r=>r.id===candidate&&!marked.includes(r.id))} onClick={()=>{change([...marked,candidate]);setCandidate('');}}>Add quick win</button>{chosen.length?<ul>{visible.map(r=><li key={r.id}><span>{r.values.title||'Untitled task'}</span><button type="button" disabled={!onNavigate} onClick={()=>onNavigate?.('tasks')}>Open Task Manager</button><button type="button" onClick={()=>change(marked.filter(id=>id!==r.id))}>Remove shortcut</button></li>)}</ul>:<p>No quick wins chosen yet. That's okay.</p>}{chosen.length>5&&<button type="button" aria-expanded={showAll} onClick={()=>setShowAll(v=>!v)}>{showAll?'Show fewer quick wins':`Show all ${chosen.length} quick wins`}</button>}</details>;
}