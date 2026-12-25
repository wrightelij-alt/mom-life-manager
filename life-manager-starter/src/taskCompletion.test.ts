import {describe,it,expect} from 'vitest';
import {completionTransition} from './taskCompletion';
describe('task completion transition',()=>{
 it('marks one-off task complete',()=>expect(completionTransition({title:'Laundry',dueDate:'2026-12-24',recurrence:'none'},'2026-12-24')?.completed).toBe('true'));
 it('advances a daily task and keeps it open',()=>expect(completionTransition({title:'Pray',dueDate:'2026-12-24',recurrence:'daily'},'2026-12-24')).toMatchObject({dueDate:'2026-12-25',completed:'false',completedOccurrences:'1'}));
 it('resets subtasks for the next recurring occurrence',()=>expect(completionTransition({title:'Clean',dueDate:'2026-12-24',recurrence:'weekly',subtasks:'[{"title":"Gather supplies","completed":true}]'},'2026-12-24')?.subtasks).toBe('[{"title":"Gather supplies","completed":false}]'));
 it('ignores a duplicate completion of a stale due date',()=>{const next=completionTransition({title:'Pray',dueDate:'2026-12-24',recurrence:'daily'},'2026-12-24')!;expect(completionTransition(next,'2026-12-24')).toBeNull();});
 it('ignores completed one-off task',()=>expect(completionTransition({title:'Task',completed:'true',dueDate:''},'')).toBeNull());
 it('rejects recurrence without due date',()=>expect(()=>completionTransition({title:'Task',recurrence:'weekly',dueDate:''},'')).toThrow());
 it('preserves other task fields',()=>expect(completionTransition({title:'Task',priority:'high',dueDate:'2026-12-24',recurrence:'weekly'},'2026-12-24')?.priority).toBe('high'));
});
