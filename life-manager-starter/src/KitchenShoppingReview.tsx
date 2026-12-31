import type {StoredRecord} from './recordsRepository';
export type ShoppingReviewItem={title:string;quantity:string;inPantry:boolean};
export function shoppingReview(records:StoredRecord[]):ShoppingReviewItem[]{
 const rows=records.filter(r=>r.workspaceId==='personal');
 const pantry=new Set(rows.filter(r=>r.moduleId==='pantry-inventory'&&r.values.stage==='stocked').map(r=>r.values.title?.trim().toLocaleLowerCase()).filter(Boolean));
 return rows.filter(r=>r.moduleId==='groceries'&&r.values.checked!=='true'&&r.values.title?.trim()).map(r=>({title:r.values.title,quantity:r.values.quantity||'',inPantry:pantry.has(r.values.title.trim().toLocaleLowerCase())}));
}
export function KitchenShoppingReview({records,onNavigate}:{records:StoredRecord[];onNavigate:(page:string)=>void}){
 const items=shoppingReview(records);
 return <section className="kitchen-shopping-review" aria-label="Shopping and pantry review"><header><h2>Before you shop</h2><p>Review unchecked grocery items against pantry entries marked stocked. Matching names are only reminders to double-check quantities.</p></header>{items.length?<ul>{items.slice(0,8).map((item,index)=><li key={`${item.title}-${index}`}><strong>{item.title}</strong><span>{item.quantity}</span>{item.inPantry&&<small>Also listed as stocked in pantry</small>}</li>)}</ul>:<p>No unchecked grocery items to review.</p>}<div className="kitchen-review-actions"><button type="button" onClick={()=>onNavigate('grocery-list')}>Review grocery list →</button><button type="button" onClick={()=>onNavigate('pantry-inventory')}>Check pantry →</button></div></section>;
}
