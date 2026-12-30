import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {livingSpecs} from './LivingSectionCatalog';
import {LivingInsights} from './LivingInsights';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,stage:string):StoredRecord=>({id,moduleId:'acceptance',workspaceId:'personal',values:{title:'Example '+id,extra:'2',stage,date:'2026-12-30',notes:'Test detail'}} as StoredRecord);
describe('all 32 page centerpiece contracts',()=>{
 it('covers 14 Kitchen, 11 Home and 7 Wellness pages',()=>{expect(livingSpecs.filter(s=>s.section==='kitchen')).toHaveLength(14);expect(livingSpecs.filter(s=>s.section==='home')).toHaveLength(11);expect(livingSpecs.filter(s=>s.section==='wellness')).toHaveLength(7);});
 for(const spec of livingSpecs){it(`${spec.title} defines a distinct usable center and renders its insight safely`,()=>{
 expect(spec.feature.trim().length).toBeGreaterThan(5);
 expect(spec.stages.length).toBeGreaterThanOrEqual(3);
 const sample=[row('first',spec.stages[0]),row('second',spec.stages[1])];
 const html=renderToStaticMarkup(<LivingInsights spec={spec} items={sample} onSelect={()=>{}} onStage={()=>{}} busy={false}/>);
 expect(html).not.toContain('undefined');expect(html).not.toContain('NaN');
 if(['food-budget','online-grocery-ordering','pantry-inventory','fridge-inventory','freezer-inventory','household-supplies','hydration-tracker','walking-tracker','cleaning-schedule','home-maintenance','seasonal-home-prep','meal-rotation'].includes(spec.id))expect(html).toContain('living-insight');
 });}
});
