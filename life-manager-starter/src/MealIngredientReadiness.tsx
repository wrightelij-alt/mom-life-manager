import type {StoredRecord} from './recordsRepository';
import {planMealGroceryItems} from './mealGrocery';
import './meal-ingredient-readiness.css';
const active:Record<string,string[]>={'pantry-inventory':['stocked'],'fridge-inventory':['fresh','use soon'],'freezer-inventory':['stored','planned to use']};
const normalized=(value:string)=>value.trim().toLocaleLowerCase();
export type MealReadiness={id:string;title:string;date:string;listed:string[];stock:string[];unlisted:string[]};
export function mealReadiness(records:StoredRecord[],today:string):MealReadiness[]{
 const rows=records.filter(r=>r.workspaceId==='personal');
 const groceries=rows.filter(r=>r.moduleId==='groceries'&&r.values.checked!=='true').map(r=>({title:r.values.title,listName:r.values.listName||'Main'}));
 const stock=new Set(rows.filter(r=>active[r.moduleId]?.includes(r.values.stage)&&r.values.title?.trim()).map(r=>normalized(r.values.title)));
 return rows.filter(r=>r.moduleId==='meals'&&r.values.dueDate>=today&&r.values.ingredients?.trim()).sort((a,b)=>a.values.dueDate.localeCompare(b.values.dueDate)).slice(0,7).map(r=>{
  const ingredients=planMealGroceryItems(r.values.ingredients,'Main',groceries);
  const stocked=ingredients.items.filter(i=>stock.has(normalized(i)));
  return {id:r.id,title:r.values.title,date:r.values.dueDate,listed:ingredients.alreadyListed,stock:stocked,unlisted:ingredients.items.filter(i=>!stock.has(normalized(i)))};
 });
}
export function MealIngredientReadiness({records,onNavigate}:{records:StoredRecord[];onNavigate:(page:string)=>void}){
 const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const meals=mealReadiness(records,today);
 return <section className="meal-readiness" aria-label="Upcoming meal ingredient review"><h2>What do upcoming meals need?</h2><p>Compare recipe ingredients with your Main grocery list and items recorded in stock. Quantities and ingredient names may differ, so review before shopping.</p>{meals.length?<ul>{meals.map(m=><li key={m.id}><strong>{m.date} · {m.title}</strong><span>{m.listed.length} already listed · {m.stock.length} recorded in stock · {m.unlisted.length} to review</span>{m.unlisted.length>0&&<small>Review: {m.unlisted.join(', ')}</small>}</li>)}</ul>:<p>No upcoming meals with ingredients recorded.</p>}<button type="button" onClick={()=>onNavigate('weekly-meal-planner')}>Review meals and add ingredients →</button></section>;
}
