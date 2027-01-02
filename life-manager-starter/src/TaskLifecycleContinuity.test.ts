import {describe,it,expect} from 'vitest';
import {completionTransition} from './taskCompletion';
import {parseSubtasks,serializeSubtasks} from './taskSubtasks';
describe('Task Manager completion continuity',()=>{
 it('keeps completed one-time task details, source note and subtasks for history',()=>{
  const subtasks=serializeSubtasks([{title:'Put form in backpack',completed:true},{title:'Sign form',completed:false}]);
  const original={title:'School form',details:'Check with teacher',dueDate:'2027-01-03',completed:'false',recurrence:'none',sourceNoteId:'note-123',subtasks};
  const done=completionTransition(original,'2027-01-03');
  expect(done?.completed).toBe('true');
  expect(done?.sourceNoteId).toBe('note-123');
  expect(done?.details).toBe(original.details);
  expect(parseSubtasks(done?.subtasks)).toEqual(parseSubtasks(subtasks));
  expect(completionTransition(done!,'2027-01-03')).toBeNull();
 });
 it('advances a recurring task once and resets steps without removing their labels',()=>{
  const original={title:'Weekly reset',dueDate:'2027-01-03',completed:'false',recurrence:'weekly',sourceNoteId:'note-456',subtasks:serializeSubtasks([{title:'Clear desk',completed:true}])};
  const next=completionTransition(original,'2027-01-03');
  expect(next?.dueDate).toBe('2027-01-10');
  expect(next?.completed).toBe('false');
  expect(next?.completedOccurrences).toBe('1');
  expect(next?.lastCompletedDueDate).toBe('2027-01-03');
  expect(next?.sourceNoteId).toBe('note-456');
  expect(parseSubtasks(next?.subtasks)).toEqual([{title:'Clear desk',completed:false}]);
  expect(completionTransition(next!,'2027-01-03')).toBeNull();
 });
});
