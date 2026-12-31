import {describe,it,expect} from 'vitest';
import {restockCandidates} from './PantryRestock';
import type {StoredRecord} from './recordsRepository';
const item=(id:string,moduleId:string,title:string,stage:string,checked='false'):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title,stage,checked}});
describe('pantry to groceries',()=>{it('offers low stock not already on unchecked grocery list',()=>{const rows=[item('a','pantry-inventory','Milk','running low'),item('b','pantry-inventory','Rice','restock'),item('c','groceries','milk','', 'false')];expect(restockCandidates(rows).map(r=>r.id)).toEqual(['b']);});it('ignores stocked pantry items',()=>{expect(restockCandidates([item('a','pantry-inventory','Rice','stocked')])).toHaveLength(0);});});
