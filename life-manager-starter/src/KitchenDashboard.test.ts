import {describe,it,expect} from 'vitest';
import {kitchenSummary} from './KitchenDashboard';
import type {StoredRecord} from './recordsRepository';
const record=(id:string,moduleId:string,workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id}});
describe('connected Kitchen overview',()=>{
 it('combines legacy and new meal and grocery records',()=>{expect(kitchenSummary([record('1','meals'),record('2','weekly-meal-planner'),record('3','groceries'),record('4','pantry-inventory')])).toEqual({meals:2,recipes:0,shopping:1,inventory:1});});
 it('never includes professional workspace data',()=>{expect(kitchenSummary([record('1','meals','dpc')]).meals).toBe(0);});
});
