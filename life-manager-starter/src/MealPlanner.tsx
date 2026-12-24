import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {db} from './firebase';
import {createRecordsRepository,type StoredRecord} from './recordsRepository';
import {mealSlots,validateMeal,weekDates,isFriday,type MealSlot} from './mealPlan';
function today():string {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function MealPlanner({user}:{user:User}) {
 const [start,setStart]=useState(today);
 const [date,setDate]=useState(today);
 const [slot,setSlot]=useState<MealSlot>('dinner');
 const [title,setTitle]=useState('');
 const [notes,setNotes]=useState('');
 const [items,setItems]=useState<StoredRecord[]>([]);
 const [editing,setEditing]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const repo=db?createRecordsRepository(db,user.uid):null;
 const reload=useCallback(async()=>{setLoading(true);setError('');if(!db){setError('Database is not configured.');setLoading(false);return;}try{const rows=await createRecordsRepository(db,user.uid).list();setItems(rows.filter(r=>r.moduleId==='meals'&&r.workspaceId==='personal'&&r.values&&typeof r.values.title==='string'));}catch{setError('Could not load meal plans. Check connection and permissions.');}finally{setLoading(false);}},[user.uid]);
 useEffect(()=>{void reload();},[reload]);
 const validation=validateMeal(date,slot,title);
 const dates=weekDates(start);
 async function save(event:FormEvent){event.preventDefault();if(!repo||busy||validation)return;setBusy(true);setError('');const values={title:title.trim(),dueDate:date,slot,details:notes.trim()};try{if(editing)await repo.update(editing,values);else await repo.create({moduleId:'meals',workspaceId:'personal',values});setTitle('');setNotes('');setEditing(null);await reload();}catch{setError('Meal was not saved. Your form is preserved.');}finally{setBusy(false);}}
 async function remove(item:StoredRecord){if(!repo||busy||!window.confirm(`Delete meal "${item.values.title}"?`))return;setBusy(true);setError('');try{await repo.remove(item.id);await reload();}catch{setError('Delete failed. Please retry.');}finally{setBusy(false);}}
 return <section><h2>Weekly meal planner</h2><p className="warning">Pre-release personal meal planner. No grocery order is placed. Do not enter sensitive information.</p>{error&&<p role="alert">{error}</p>}<label>Week starting<input type="date" value={start} onChange={e=>setStart(e.target.value||today())}/></label><div className="dashboard-grid">{dates.map(day=><article className="dashboard-card" key={day}><h3>{day}{isFriday(day)?' · Friday':''}</h3>{mealSlots.map(meal=><div key={meal}><strong>{meal}</strong><ul>{items.filter(item=>item.values.dueDate===day&&item.values.slot===meal).map(item=><li key={item.id}>{item.values.title} <button type="button" onClick={()=>{setEditing(item.id);setDate(day);setSlot(meal);setTitle(item.values.title);setNotes(item.values.details||'');}}>Edit</button><button type="button" disabled={busy} onClick={()=>void remove(item)}>Delete</button></li>)}</ul></div>)}</article>)}</div><form className="panel" onSubmit={save}><h3>{editing?'Edit meal':'Plan a meal'}</h3><label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>Meal<select value={slot} onChange={e=>setSlot(e.target.value as MealSlot)}>{mealSlots.map(s=><option key={s}>{s}</option>)}</select></label><label>Meal name<input required maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Preparation notes<input value={notes} onChange={e=>setNotes(e.target.value)}/></label><button type="submit" className="primary" disabled={busy||!!validation}>{busy?'Saving...':editing?'Save meal':'Add meal'}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setTitle('');setNotes('');}}>Cancel edit</button>}</form>{loading&&<p role="status">Loading meals...</p>}<p>Friday is labeled for meal-planning convenience. Meatless meals are not automatically assumed or enforced.</p></section>;
}
