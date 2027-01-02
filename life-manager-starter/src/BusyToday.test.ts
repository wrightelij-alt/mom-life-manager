import {describe,it,expect} from 'vitest';
import type {StoredRecord} from './recordsRepository';
import {focusCandidates} from './FocusCompanion';
import {capturedNotes,resumeTasks} from './TodayBrainDump';
import {quickWinTasks} from './QuickWins';
import {upcomingWeek,overdueHomeCare,familyPulse} from './TodayHorizon';
const record=(id:string,moduleId:string,values:Record<string,string>,workspaceId:StoredRecord['workspaceId']='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,...values}});
describe('busy household Today with realistic test fixtures',()=>{
 const tasks=Array.from({length:30},(_,i)=>record(`task-${i}`,'tasks',{completed:i%5===0?'true':'false',dueDate:i%2===0?'2027-01-03':'2027-01-05'}));
 const notes=Array.from({length:24},(_,i)=>record(`thought-${i}`,'notes',{captureSource:i%2===0?'today':'parking',captureState:i%4===0?'filed':'inbox'}));
 const meetings=Array.from({length:8},(_,i)=>record(`meeting-${i}`,'family-family-meetings',{date:'2027-01-04',stage:i%2===0?'discussed':'planned'}));
 const activities=Array.from({length:7},(_,i)=>record(`activity-${i}`,'family-family-activities',{stage:i%3===0?'enjoyed':'scheduled'}));
 const other=[record('other-account-task','tasks',{completed:'false'},'dpc'),record('other-account-note','notes',{captureSource:'today',captureState:'inbox'},'dpc'),record('late-cleaning','cleaning-schedule',{date:'2026-12-31'}),record('dinner','meals',{dueDate:'2027-01-03'})];
 const rows=[...tasks,...notes,...meetings,...activities,...other];
 it('keeps completed and unrelated tasks out of focus and resumes only three',()=>{
  expect(focusCandidates(rows)).toHaveLength(24);
  expect(resumeTasks(rows)).toHaveLength(3);
  expect(focusCandidates(rows).some(r=>r.id==='other-account-task')).toBe(false);
 });
 it('retains all unsorted notes for expandable capture rather than silently truncating data',()=>{
  expect(capturedNotes(rows)).toHaveLength(18);
  expect(capturedNotes(rows).some(r=>r.id==='other-account-note')).toBe(false);
 });
 it('only displays unfinished marked quick wins, not completed or other-workspace records',()=>{
  const marked=['task-0','task-1','task-2','other-account-task'];
  expect(quickWinTasks(rows,marked).map(r=>r.id)).toEqual(['task-1','task-2']);
 });
 it('sorts a full week without discarding valid items, and counts family plans separately',()=>{
  const week=upcomingWeek(rows,'2027-01-01','2027-01-08');
  expect(week).toHaveLength(33);
  expect(week[0].day).toBe('2027-01-03');
  expect(overdueHomeCare(rows,'2027-01-01').map(r=>r.id)).toEqual(['late-cleaning']);
  expect(familyPulse(rows)).toEqual({followups:4,activities:4});
 });
});
