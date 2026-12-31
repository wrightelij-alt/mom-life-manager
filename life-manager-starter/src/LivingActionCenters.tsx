import type {StoredRecord} from './recordsRepository';
import type {LivingSpec} from './LivingSectionCatalog';
import './living-action-centers.css';
export const actionCenterIds=['meal-prep-planner','laundry','home-repairs','decluttering','nutrition-tracker','stress-and-workload'] as const;
export function stageGroups(items:StoredRecord[],stages:readonly string[]){return stages.map(stage=>({stage,items:items.filter(r=>(r.values.stage||stages[0])===stage)}));}
export function LivingActionCenter({spec,items,onSelect,onStage,busy}:{spec:LivingSpec;items:StoredRecord[];onSelect:(id:string)=>void;onStage:(r:StoredRecord,s:string)=>void;busy:boolean}){
 if(!actionCenterIds.some(id=>id===spec.id))return null;
 const groups=stageGroups(items,spec.stages);
 const headings:Record<string,string>={'meal-prep-planner':'Prep station','laundry':'Laundry cycle','home-repairs':'Repair workbench','decluttering':'Clear-space progress','nutrition-tracker':'Meal reflection board','stress-and-workload':'Workload sorting table'};
 return <section className={`living-action-center living-action-${spec.id}`} aria-label={headings[spec.id]}><h3>{headings[spec.id]}</h3><p>{spec.id==='nutrition-tracker'?'Organize personal food notes without calories, targets, or judgments.':spec.id==='stress-and-workload'?'Move items through reflection and adjustment without medical interpretation.':'Move an entry forward directly from the central workspace.'}</p><div className="living-action-columns">{groups.map((group,index)=><section key={group.stage}><h4>{group.stage} <small>{group.items.length}</small></h4>{group.items.map(r=><article key={r.id}><button type="button" className="living-action-title" onClick={()=>onSelect(r.id)}>{r.values.title}</button>{r.values.date&&<small>{r.values.date}</small>}{index<groups.length-1&&<button type="button" disabled={busy} onClick={()=>onStage(r,groups[index+1].stage)}>Move to {groups[index+1].stage} →</button>}</article>)}{!group.items.length&&<p className="living-action-empty">Nothing here yet.</p>}</section>)}</div></section>;
}
