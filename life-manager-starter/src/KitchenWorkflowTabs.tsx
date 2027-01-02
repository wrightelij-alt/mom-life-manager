import {useState,type ReactNode} from 'react';
import './kitchen-workflow-tabs.css';
export type KitchenWorkflow='plan'|'stock'|'shop';
const labels:Record<KitchenWorkflow,{title:string;description:string}>={plan:{title:'Plan meals',description:'Schedule recipes and check ingredients'},stock:{title:'Know your stock',description:'Update inventory and restock'},shop:{title:'Prepare shopping',description:'Review groceries and prepare a cart'}};
export function KitchenWorkflowTabs({plan,stock,shop}:{plan:ReactNode;stock:ReactNode;shop:ReactNode}){
 const [active,setActive]=useState<KitchenWorkflow>('plan');
 const content={plan,stock,shop};
 return <section className="kitchen-workflow" aria-label="Kitchen workflow"><nav aria-label="Choose a kitchen task">{(Object.keys(labels) as KitchenWorkflow[]).map(key=><button type="button" key={key} aria-pressed={active===key} onClick={()=>setActive(key)}><strong>{labels[key].title}</strong><small>{labels[key].description}</small></button>)}</nav><div className="kitchen-workflow-content" aria-live="polite">{content[active]}</div></section>;
}
