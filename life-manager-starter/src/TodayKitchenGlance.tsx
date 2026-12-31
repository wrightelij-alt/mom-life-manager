import type {StoredRecord} from './recordsRepository';
import './today-kitchen-glance.css';
export function kitchenGlance(rows:StoredRecord[],day:string){
 const personal=rows.filter(r=>r.workspaceId==='personal');
 const meals=personal.filter(r=>r.moduleId==='meals'&&r.values.dueDate===day).sort((a,b)=>(['breakfast','lunch','dinner','snack'].indexOf(a.values.slot)-['breakfast','lunch','dinner','snack'].indexOf(b.values.slot)));
 const groceries=personal.filter(r=>r.moduleId==='groceries');
 const needed=groceries.filter(r=>r.values.checked!=='true');
 return {meals,needed:needed.length,total:groceries.length};
}
export function TodayKitchenGlance({records,day,onNavigate}:{records:StoredRecord[];day:string;onNavigate?:(id:string)=>void}){
 const {meals,needed,total}=kitchenGlance(records,day);
 return <section className="today-kitchen-glance" aria-label="Meals and groceries"><div><p className="eyebrow">At the family table</p><h2>Meals and groceries</h2><p>{meals.length?`${meals.length} meal${meals.length===1?'':'s'} planned for today.`:'No meals planned for today yet.'}</p><ul>{meals.map(r=><li key={r.id}><strong>{r.values.slot||'Meal'}</strong><span>{r.values.title}</span></li>)}</ul><button type="button" disabled={!onNavigate} onClick={()=>onNavigate?.('weekly-meal-planner')}>Open meal planner</button></div><div className="today-kitchen-list"><h3>Shopping list</h3><p>{total?`${needed} item${needed===1?'':'s'} still needed out of ${total}.`:'No grocery items saved yet.'}</p><button type="button" disabled={!onNavigate} onClick={()=>onNavigate?.('grocery-list')}>Open grocery list</button></div></section>;
}
