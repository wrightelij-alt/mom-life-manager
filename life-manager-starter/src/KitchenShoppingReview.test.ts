import {describe,it,expect} from 'vitest';
import {shoppingReview} from './KitchenShoppingReview';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,values:Record<string,string>):StoredRecord=>({id,moduleId,workspaceId:'personal',values});
describe('shopping and pantry review',()=>{it('flags matching stocked items without removing them from the list',()=>{const items=shoppingReview([row('1','groceries',{title:'Milk',checked:'false',quantity:'1'}),row('2','pantry-inventory',{title:'milk',stage:'stocked'})]);expect(items).toEqual([{title:'Milk',quantity:'1',inPantry:true}]);});it('excludes purchased items',()=>{expect(shoppingReview([row('1','groceries',{title:'Bread',checked:'true'})])).toHaveLength(0);});});
