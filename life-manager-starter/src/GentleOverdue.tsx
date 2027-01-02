import {useState} from 'react';
import type {StoredRecord} from './recordsRepository';
export function overdueTasks(rows:StoredRecord[],today:string){return rows.filter(r=>r.workspaceId==='personal'&&r.moduleId==='tasks'&&r.values.completed!=='true'&&typeof r.values.dueDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.values.dueDate)&&r.values.dueDate<today).sort((a,b)=>a.values.dueDate.localeCompare(b.values.dueDate));}
export function GentleOverdue({records,today,onNavigate}:{records:StoredRecord[];today:string;onNavigate?:(page:string)=>void}){
 const [expanded,setExpanded]=useState(false);const items=overdueTasks(records,today);
 if(!items.length)return null;
 return <details className="today-gentle-overdue"><summary>{items.length} unfinished task{items.length===1?'':'s'} with earlier due dates</summary><p>Dates are a reference, not a judgment. You choose what needs attention. Nothing is automatically marked urgent or rescheduled.</p><ul>{(expanded?items:items.slice(0,3)).map(r=><li key={r.id}><span>{r.values.title||'Untitled task'} · {r.values.dueDate}</span></li>)}</ul>{items.length>3&&<button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'Show fewer tasks':`Show all ${items.length} tasks`}</button>}<button type="button" disabled={!onNavigate} onClick={()=>onNavigate?.('tasks')}>Review in Task Manager</button></details>;
}
