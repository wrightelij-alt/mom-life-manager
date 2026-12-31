import {describe,it,expect} from 'vitest';
import {upcomingWeek} from './TodayHorizon';
import type {StoredRecord} from './recordsRepository';
const make=(id:string,moduleId:string,dueDate:string,completed='false'):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title:id,dueDate,completed}});
describe('Today upcoming week',()=>{
 it('shows real dated items in order, omitting completed tasks and other workspaces',()=>{
  const other:StoredRecord={...make('private','tasks','2027-01-02'),workspaceId:'dpc'};
  const result=upcomingWeek([make('later','events','2027-01-04'),make('done','tasks','2027-01-02','true'),make('first','meals','2027-01-01'),make('old','tasks','2026-12-30'),make('future','household','2027-01-12'),other], '2027-01-01','2027-01-08');
  expect(result.map(r=>r.id)).toEqual(['first','later']);
  expect(result[0].destination).toBe('weekly-meal-planner');
 });
});
