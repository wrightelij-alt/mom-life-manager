import {describe,it,expect} from 'vitest';
import {calendarVisibleRecords,calendarDate} from './MasterCalendar';
import type {StoredRecord} from './recordsRepository';
const make=(id:string,moduleId:string,completed='false',workspaceId:StoredRecord['workspaceId']='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,dueDate:'2027-01-03',completed}});
describe('calendar and task completion continuity',()=>{
 it('keeps completed tasks in Task Manager data but off the active calendar',()=>{
  const rows=[make('done','tasks','true'),make('open','tasks'),make('meeting','family-family-meetings'),make('other','tasks','false','dpc')];
  expect(calendarVisibleRecords(rows).map(r=>r.id)).toEqual(['open','meeting']);
  expect(rows[0].values.completed).toBe('true');
 });
 it('retains valid dates for connected calendar entries',()=>{
  expect(calendarDate(make('open','tasks'))).toBe('2027-01-03');
 });
});
