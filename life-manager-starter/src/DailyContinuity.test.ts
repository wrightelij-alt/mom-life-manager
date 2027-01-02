import {describe,it,expect} from 'vitest';
import type {StoredRecord} from './recordsRepository';
import {capturedNotes,resumeTasks} from './TodayBrainDump';
import {focusCandidates,parkedThoughts} from './FocusCompanion';
import {quickWinTasks} from './QuickWins';
const row=(id:string,moduleId:string,values:Record<string,string>,workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,...values}});
describe('daily continuity across personal records',()=>{
 it('shows captured and parked notes until filed',()=>{
  const records=[row('sticky','notes',{captureSource:'today',captureState:'inbox'}),row('parking','notes',{captureSource:'parking',captureState:'inbox'}),row('filed','notes',{captureSource:'today',captureState:'filed'}),row('outside','notes',{captureSource:'parking',captureState:'inbox'},'dpc')];
  expect(capturedNotes(records).map(r=>r.id)).toEqual(['sticky','parking']);
  expect(parkedThoughts(records).map(r=>r.id)).toEqual(['parking']);
 });
 it('keeps a single task visible in focus, resume and quick wins until completed',()=>{
  const task=row('school','tasks',{completed:'false',sourceNoteId:'sticky'});
  const records=[task,row('finished','tasks',{completed:'true'}),row('outside','tasks',{completed:'false'},'dpc')];
  expect(focusCandidates(records).map(r=>r.id)).toEqual(['school']);
  expect(resumeTasks(records).map(r=>r.id)).toEqual(['school']);
  expect(quickWinTasks(records,['school','finished','outside']).map(r=>r.id)).toEqual(['school']);
  const completed:StoredRecord={...task,values:{...task.values,completed:'true'}};
  expect(focusCandidates([completed])).toEqual([]);
  expect(resumeTasks([completed])).toEqual([]);
  expect(quickWinTasks([completed],['school'])).toEqual([]);
 });
});
