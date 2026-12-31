import {describe,it,expect} from 'vitest';
import {datedFoodInventory,foodInventory} from './FoodInventoryReview';
import type {StoredRecord} from './recordsRepository';
const item=(id:string,moduleId:string,useBy:string):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title:id,useBy}});
describe('food inventory management',()=>{it('orders only dated food inventory entries',()=>{expect(datedFoodInventory([item('b','fridge-inventory','2027-02-01'),item('a','pantry-inventory','2027-01-01'),item('c','household-supplies','2027-01-02')]).map(r=>r.id)).toEqual(['a','b']);});it('includes undated food entries for editing',()=>{expect(foodInventory([item('a','freezer-inventory',''),item('b','household-supplies','')]).map(r=>r.id)).toEqual(['a']);});});
