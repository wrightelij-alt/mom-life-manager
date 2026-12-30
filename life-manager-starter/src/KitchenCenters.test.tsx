import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import type {StoredRecord} from './recordsRepository';
import {GroceryAisle,RecipeLectern,MealWeekPath} from './KitchenCenters';
const noop=()=>{};
const grocery:StoredRecord={id:'g',moduleId:'groceries',workspaceId:'personal',values:{title:'Apples',quantity:'2',category:'produce',listName:'Main',checked:'true'}};
const recipe:StoredRecord={id:'r',moduleId:'recipes',workspaceId:'personal',values:{title:'Apple pie',ingredients:'Apples\nFlour',instructions:'Mix and bake.'}};
const meal:StoredRecord={id:'m',moduleId:'meals',workspaceId:'personal',values:{title:'Soup',dueDate:'2026-12-28',slot:'dinner',ingredients:'Carrots'}};
describe('Kitchen centerpieces',()=>{
 it('grocery aisle shows checked progress and category',()=>{const html=renderToStaticMarkup(<GroceryAisle items={[grocery]} list="Main" onList={noop} onToggle={noop} onEdit={noop} onRemove={noop} busy={false}/>);expect(html).toContain('1 of 1');expect(html).toContain('Apples');expect(html).toContain('produce');expect(html).toContain('checked=""');});
 it('cookbook presents ingredients and instructions',()=>{const html=renderToStaticMarkup(<RecipeLectern recipes={[recipe]} search="" onSearch={noop} onEdit={noop} onRemove={noop} busy={false}/>);expect(html).toContain('Apple pie');expect(html).toContain('Mix and bake.');expect(html).toContain('Ingredients');});
 it('week path shows seven days and grocery review',()=>{const html=renderToStaticMarkup(<MealWeekPath start="2026-12-28" items={[meal]} onPlan={noop} onEdit={noop} onRemove={noop} onReview={noop} busy={false}/>);expect(html).toContain('Soup');expect(html).toContain('Review groceries');expect(html).toContain('Plan dinner');expect((html.match(/planned<\/span>/g)||[]).length).toBe(7);});
 it('empty states remain useful',()=>{const html=renderToStaticMarkup(<RecipeLectern recipes={[]} search="" onSearch={noop} onEdit={noop} onRemove={noop} busy/>);expect(html).toContain('Your first recipe will appear here.');});
});
