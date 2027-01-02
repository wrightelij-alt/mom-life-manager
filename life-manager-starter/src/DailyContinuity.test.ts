import {describe,it,expect} from 'vitest';
import type {StoredRecord} from './recordsRepository';
import {capturedNotes,resumeTasks} from './TodayBrainDump';
import {focusCandidates,parkedThoughts,nextFocusStep} from './FocusCompanion';
import {quickWinTasks} from './QuickWins';
import {parseSubtasks,serializeSubtasks} from './taskSubtasks';
const row=(id:string,moduleId:string,values:Record<string,string>,workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,...values}});
describe('daily continuity across existing personal records',()=>{
 it('keeps captured and parked notes visible until filed, without exposing other workspace records',()=>{
  const records=[row('sticky','notes',{captureSource:'today',captureState:'inbox'}),row('parking','notes',{captureSource:'parking',captureState:'inbox'}),row('filed','notes',{captureSource:'today',captureState:'filed'}),row('outside','notes',{captureSource:'parking',captureState:'inbox'},'dpc')];
  expect(capturedNotes(records).map(r=>r.id)).toEqual(['sticky','parking']);
  expect(parkedThoughts(records).map(r=>r.id)).toEqual(['parking']);
 });
 it('reuses the same task through focus, quick wins and resume, then hides completed tasks',()=>{
  const steps=serializeSubtasks([{title:'Find the school form',completed:true},{title:'Put it in the backpack',completed:false}]);
  const task=row('school','tasks',{completed:'false',sourceNoteId:'sticky',subtasks:steps});
  const records=[task,row('finished','tasks',{completed:'true'}),row('outside','tasks',{completed:'false'},'dpc')];
  expect(focusCandidates(records).map(r=>r.id)).toEqual(['school']);
  expect(resumeTasks(records).map(r=>r.id)).toEqual(['school']);
  expect(quickWinTasks(records,['school','finished','outside']).map(r=>r.id)).toEqual(['school']);
  expect(nextFocusStep(parseSubtasks(task.values.subtasks))?.title).toBe('Put it in the backpack');
  const completed={...task,values:{...task.values,completed:'true'}};
  expect(focusCandidates([completed])).toEqual([]);
  expect(resumeTasks([completed])).toEqual([]);
  expect(quickWinTasks([completed],['school'])).toEqual([]);
  expect(completed.values.sourceNoteId).toBe('sticky');
 });
});
