import {describe,it,expect} from 'vitest';
import {upcomingWeek,overdueHomeCare,familyPulse} from './TodayHorizon';
import type {StoredRecord} from './recordsRepository';
const make=(id:string,moduleId:string,dueDate:string,completed='false'):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title:id,dueDate,completed}});
describe('Today upcoming week',()=>{
 it('shows real dated items in order, omitting completed tasks and other workspaces',()=>{
  const other:StoredRecord={...make('private','tasks','2027-01-02'),workspaceId:'dpc'};
  const result=upcomingWeek([make('later','events','2027-01-04'),make('done','tasks','2027-01-02','true'),make('first','meals','2027-01-01'),make('old','tasks','2026-12-30'),make('future','household','2027-01-12'),other], '2027-01-01','2027-01-08');
  expect(result.map(r=>r.id)).toEqual(['first','later']);expect(result[0].destination).toBe('weekly-meal-planner');
 });
 it('uses recurring home care next-due date and separately flags overdue work',()=>{
  const due:StoredRecord={id:'clean',moduleId:'cleaning-schedule',workspaceId:'personal',values:{title:'Clean',date:'2027-01-03',repeat:'weekly'}};
  const late:StoredRecord={id:'maintain',moduleId:'home-maintenance',workspaceId:'personal',values:{title:'Filter',date:'2026-12-30',repeat:'monthly'}};
  expect(upcomingWeek([due,late],'2027-01-01','2027-01-08').map(r=>r.id)).toEqual(['clean']);
  expect(overdueHomeCare([due,late],'2027-01-01').map(r=>r.id)).toEqual(['maintain']);
 });
 it('shows scheduled family meeting topics and counts only unfinished family plans',()=>{
  const meeting:StoredRecord={id:'agenda',moduleId:'family-family-meetings',workspaceId:'personal',values:{title:'Discuss trip',date:'2027-01-03',stage:'discussed'}};
  const planned:StoredRecord={id:'activity',moduleId:'family-family-activities',workspaceId:'personal',values:{title:'Park',stage:'scheduled'}};
  const done:StoredRecord={id:'done',moduleId:'family-family-activities',workspaceId:'personal',values:{title:'Picnic',stage:'enjoyed'}};
  expect(upcomingWeek([meeting,planned],'2027-01-01','2027-01-08').map(r=>r.id)).toEqual(['agenda']);
  expect(familyPulse([meeting,planned,done])).toEqual({followups:1,activities:1});
 });
});
