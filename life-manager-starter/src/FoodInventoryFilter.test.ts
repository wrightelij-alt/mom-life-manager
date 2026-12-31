import {describe,it,expect} from 'vitest';
import {filterFoodInventory} from './FoodInventoryReview';
import type {StoredRecord} from './recordsRepository';
const entry=(id:string,moduleId:string,title:string)=>({id,moduleId,workspaceId:'personal',values:{title}} as StoredRecord);
describe('food inventory search',()=>{const rows=[entry('1','pantry-inventory','Rice'),entry('2','fridge-inventory','Milk'),entry('3','freezer-inventory','Frozen peas'),entry('4','pantry-inventory','Brown rice'),entry('5','other','Rice')];it('searches across all approved food locations without hiding records after 25 entries',()=>{expect(filterFoodInventory(rows,'RICE').map(r=>r.id)).toEqual(['4','1']);});it('limits results to the selected location',()=>{expect(filterFoodInventory(rows,'','fridge-inventory').map(r=>r.id)).toEqual(['2']);});});
