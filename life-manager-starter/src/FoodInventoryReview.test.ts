import {describe,it,expect} from 'vitest';
import {datedFoodInventory} from './FoodInventoryReview';
import type {StoredRecord} from './recordsRepository';
const item=(id:string,moduleId:string,useBy:string):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title:id,useBy}});
describe('food inventory date review',()=>{it('orders only dated food inventory entries',()=>{expect(datedFoodInventory([item('b','fridge-inventory','2027-02-01'),item('a','pantry-inventory','2027-01-01'),item('c','household-supplies','2027-01-02')]).map(r=>r.id)).toEqual(['a','b']);});});
