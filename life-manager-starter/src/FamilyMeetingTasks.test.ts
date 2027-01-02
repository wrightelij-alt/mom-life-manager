import {describe,it,expect} from 'vitest';
import {linkedMeetingTask,linkedMeetingTasks,meetingTaskSummary} from './FamilyMeetingBoard';
import type {StoredRecord} from './recordsRepository';
const task=(id:string,sourceMeetingId:string,completed='false',workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId:'tasks',workspaceId,values:{title:id,completed,sourceMeetingId}});
describe('meeting task linking',()=>{
 it('finds a task linked by meeting id',()=>{
  const rows=[task('t','m')];
  expect(linkedMeetingTask(rows,'m')?.id).toBe('t');
  expect(linkedMeetingTask(rows,'other')).toBeUndefined();
 });
 it('lists every personal task linked to one topic without hiding older duplicates',()=>{
  const rows=[task('t1','m'),task('t2','m','true'),task('t3','other'),task('t4','m','false','dpc')];
  expect(linkedMeetingTasks(rows,'m').map(r=>r.id)).toEqual(['t1','t2']);
  expect(linkedMeetingTask(rows,'m')?.id).toBe('t1');
 });
 it('summarizes one or many linked tasks for the agenda',()=>{
  expect(meetingTaskSummary([])).toBe('');
  expect(meetingTaskSummary([task('open','m')])).toBe('Linked task: Open');
  expect(meetingTaskSummary([task('done','m','true')])).toBe('Linked task: Completed');
  expect(meetingTaskSummary([task('open','m'),task('done','m','true')])).toBe('Linked tasks: 2 (1 open, 1 completed)');
 });
});
