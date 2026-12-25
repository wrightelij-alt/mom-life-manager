import {describe,it,expect} from 'vitest';
import {cleanTask,validateTask} from './taskValidation';
describe('task input validation',()=>{
 it('requires a title',()=>expect(validateTask('  ','','none')).toBe('Task title is required'));
 it('rejects excessive titles',()=>expect(validateTask('x'.repeat(161),'','none')).toBe('Task title is too long'));
 it('requires a date for recurrence',()=>expect(validateTask('Laundry','','weekly')).toBe('Recurring tasks need a due date'));
 it('rejects invalid dates',()=>expect(validateTask('Laundry','2026-02-30','daily')).toBe('Invalid due date'));
 it('accepts a normal task',()=>expect(validateTask('Laundry','','none')).toBeNull());
 it('accepts a valid recurring task',()=>expect(validateTask('Laundry','2026-12-24','weekly')).toBeNull());
 it('preserves recurrence bookkeeping while normalizing edited fields',()=>expect(cleanTask({title:'  Laundry  ',recurrence:'weekly',completedOccurrences:'4',lastCompletedDueDate:'2026-12-24'})).toMatchObject({title:'Laundry',completedOccurrences:'4',lastCompletedDueDate:'2026-12-24'}));
});
