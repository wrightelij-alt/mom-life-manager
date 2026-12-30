import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {LivingInsights,budgetTotals} from './LivingInsights';
import {livingById} from './LivingSectionCatalog';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,stage:string,extra:string,date='2026-12-30'):StoredRecord=>({id,moduleId:'food-budget',workspaceId:'personal',values:{title:id,stage,extra,date}} as StoredRecord);
describe('specialized living page centerpieces',()=>{
 it('separates planned and recorded budget amounts',()=>{expect(budgetTotals([row('estimate','planned','50'),row('purchase','spent','20'),row('invalid','spent','oops')])).toEqual({planned:50,spent:20,difference:30});});
 it('renders cart preparation without checkout',()=>{const html=renderToStaticMarkup(<LivingInsights spec={livingById['online-grocery-ordering']} items={[row('Milk','in cart','1')]} onSelect={()=>{}} onStage={()=>{}} busy={false}/>);expect(html).toContain('Cart review');expect(html).toContain('Milk');expect(html).toContain('No retailer checkout');});
 it('renders stock attention separately from generic cards',()=>{const html=renderToStaticMarkup(<LivingInsights spec={livingById['pantry-inventory']} items={[row('Rice','running low','1 bag')]} onSelect={()=>{}} onStage={()=>{}} busy={false}/>);expect(html).toContain('Needs attention');expect(html).toContain('Rice');});
 it('offers next meal actions',()=>{const html=renderToStaticMarkup(<LivingInsights spec={livingById['meal-rotation']} items={[row('Pasta','up next','weekly')]} onSelect={()=>{}} onStage={()=>{}} busy={false}/>);expect(html).toContain('Mark served');});
});
