import {useEffect,useState} from 'react';
import type {User} from 'firebase/auth';
import type {StoredRecord} from './recordsRepository';
import {overdueHomeCare} from './TodayHorizon';
function key(uid:string){return `mom-life-last-today:${uid}`;}
function localDay(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function read(uid:string){try{const value=localStorage.getItem(key(uid))||'';return /^\d{4}-\d{2}-\d{2}$/.test(value)?value:'';}catch{return '';}}
export function WelcomeBack({user,records,onNavigate}:{user:User;records:StoredRecord[];onNavigate?:(id:string)=>void}){
 const [previous,setPrevious]=useState(()=>read(user.uid));const [dismissed,setDismissed]=useState(false);
 useEffect(()=>{const last=read(user.uid);setPrevious(last);setDismissed(false);try{localStorage.setItem(key(user.uid),localDay());}catch{/* Last visit is optional local preference. */}},[user.uid]);
 const today=localDay(),unfinished=records.filter(r=>r.workspaceId==='personal'&&r.moduleId==='tasks'&&r.values.completed!=='true');
 const overdue=overdueHomeCare(records,today);
 if(!previous||previous===today||dismissed)return null;
 return <section className="today-welcome-back" aria-label="Welcome back"><div><p className="eyebrow">A gentle place to restart</p><h2>Welcome back</h2><p>Last opened Today: <time dateTime={previous}>{previous}</time>. You can pick up where you left off, one thing at a time.</p><p>{unfinished.length} unfinished task{unfinished.length===1?'':'s'} available{overdue.length?` · ${overdue.length} home-care item${overdue.length===1?'':'s'} to review`:''}. Nothing has been rescheduled.</p></div><div className="today-welcome-back-actions"><button type="button" disabled={!onNavigate} onClick={()=>onNavigate?.('tasks')}>See my tasks</button><button type="button" onClick={()=>setDismissed(true)}>Not now</button></div></section>;
}
