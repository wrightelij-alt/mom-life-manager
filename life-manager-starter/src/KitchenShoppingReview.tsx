import type {StoredRecord} from './recordsRepository';
export type ShoppingReviewItem={title:string;quantity:string;inPantry:boolean;locations:string[];stockNotes:string[]};
const activeStages:Record<string,string[]>={'pantry-inventory':['stocked'],'fridge-inventory':['fresh','use soon'],'freezer-inventory':['stored','planned to use']};
const normalize=(s:string)=>s.trim().toLocaleLowerCase();
export function shoppingReview(records:StoredRecord[]):ShoppingReviewItem[]{
 const rows=records.filter(r=>r.workspaceId==='personal');
 const inventory=rows.filter(r=>activeStages[r.moduleId]?.includes(r.values.stage)&&r.values.title?.trim());
 return rows.filter(r=>r.moduleId==='groceries'&&r.values.checked!=='true'&&r.values.title?.trim()).map(r=>{
  const matching=inventory.filter(item=>normalize(item.values.title)===normalize(r.values.title));
  return {title:r.values.title,quantity:r.values.quantity||'',inPantry:matching.some(item=>item.moduleId==='pantry-inventory'),locations:[...new Set(matching.map(item=>item.moduleId.replace('-inventory','')))],stockNotes:matching.map(item=>`${item.moduleId.replace('-inventory','')}: ${item.values.quantity||item.values.extra||'quantity not recorded'}`)};
 });
}
export function KitchenShoppingReview({records,onNavigate}:{records:StoredRecord[];onNavigate:(page:string)=>void}){
 const items=shoppingReview(records);
 return <section className="kitchen-shopping-review" aria-label="Shopping and inventory review"><header><h2>Before you shop</h2><p>Compare unchecked grocery items with your pantry, fridge, and freezer records. Matches are reminders to verify what you have, not automatic removals or quantity calculations.</p></header>{items.length?<ul>{items.slice(0,12).map((item,index)=><li key={`${item.title}-${index}`}><strong>{item.title}</strong><span>Needed: {item.quantity||'quantity not set'}</span>{item.locations.length>0&&<small>Check stock: {item.stockNotes.join(' · ')}</small>}</li>)}</ul>:<p>No unchecked grocery items to review.</p>}<div className="kitchen-review-actions"><button type="button" onClick={()=>onNavigate('grocery-list')}>Review grocery list →</button><button type="button" onClick={()=>onNavigate('pantry-inventory')}>Check pantry →</button><button type="button" onClick={()=>onNavigate('fridge-inventory')}>Check fridge →</button><button type="button" onClick={()=>onNavigate('freezer-inventory')}>Check freezer →</button></div></section>;
}
