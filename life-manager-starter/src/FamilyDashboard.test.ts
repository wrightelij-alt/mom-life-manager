import {describe,it,expect} from 'vitest';
import {familyDashboardCount,familyDashboardTotal,familyPendingFollowups,familyOpenFollowupTasks} from './FamilyDashboard';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,values:Record<string,string>={},workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,...values}});
describe('Family Hub overview',()=>{
 it('counts only owner-scoped family records',()=>{
  const rows=[row('1','family-chores'),row('2','family-chores',{},'dpc')];
  expect(familyDashboardCount(rows,'chores')).toBe(1);
 });
 it('totals only the eight family areas and ignores meeting, task and other-workspace rows',()=>{
  const rows=[row('a','family-chores'),row('b','family-chores'),row('c','family-activities'),row('d','family-chores',{},'dpc'),row('e','family-family-meetings',{stage:'agenda'}),row('f','tasks',{completed:'false'})];
  expect(familyDashboardTotal(rows)).toBe(3);
 });
 it('counts open meeting topics and every unfinished linked task',()=>{
  const rows=[
   row('m1','family-family-meetings',{stage:'agenda'}),
   row('m2','family-family-meetings',{stage:'discussed'}),
   row('m3','family-family-meetings',{stage:'followed up'}),
   row('t1','tasks',{sourceMeetingId:'m1',completed:'false'}),
   row('t2','tasks',{sourceMeetingId:'m2',completed:'true'}),
   row('t3','tasks',{sourceMeetingId:'m2',completed:'false'}),
   row('t4','tasks',{sourceMeetingId:'m3',completed:'false'}),
   row('t5','tasks',{sourceMeetingId:'missing',completed:'false'}),
   row('t6','tasks',{completed:'false'}),
   row('t7','tasks',{sourceMeetingId:'m1',completed:'false'},'dpc'),
  ];
  expect(familyPendingFollowups(rows).map(r=>r.id)).toEqual(['m1','m2']);
  expect(familyOpenFollowupTasks(rows)).toBe(3);
 });
});
