import {describe,it,expect} from 'vitest';
import {mealReadiness} from './MealIngredientReadiness';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,values:Record<string,string>):StoredRecord=>({id,moduleId,workspaceId:'personal',values});
describe('meal ingredient readiness',()=>{it('separates listed, stocked and unlisted ingredients',()=>{const result=mealReadiness([row('m','meals',{title:'Soup',dueDate:'2027-01-02',ingredients:'Rice, Milk, Carrots'}),row('g','groceries',{title:'Milk',listName:'Main',checked:'false'}),row('p','pantry-inventory',{title:'rice',stage:'stocked'})],'2027-01-01');expect(result[0]).toMatchObject({listed:['Milk'],stock:['Rice'],unlisted:['Carrots']});});});
