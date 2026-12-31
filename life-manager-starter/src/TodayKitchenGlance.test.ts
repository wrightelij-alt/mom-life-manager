import {describe,it,expect} from 'vitest';
import {kitchenGlance} from './TodayKitchenGlance';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,values:Record<string,string>,workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,...values}});
describe('Today kitchen glance',()=>{
 it('shows only today meals and outstanding personal grocery items',()=>{
  const result=kitchenGlance([row('dinner','meals',{dueDate:'2027-01-02',slot:'dinner'}),row('tomorrow','meals',{dueDate:'2027-01-03'}),row('milk','groceries',{checked:'false'}),row('bread','groceries',{checked:'true'}),row('private','groceries',{checked:'false'},'dpc')],'2027-01-02');
  expect(result.meals.map(r=>r.id)).toEqual(['dinner']);expect(result.needed).toBe(1);expect(result.total).toBe(2);
 });
});
