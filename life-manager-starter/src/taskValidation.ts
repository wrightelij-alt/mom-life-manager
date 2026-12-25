import {nextOccurrence,type RepeatRule} from './recurrence';
import type {RecordValues} from './recordsRepository';

const priorities = ['low', 'normal', 'high'] as const;
type TaskPriority = typeof priorities[number];

export function cleanTask(values:RecordValues):RecordValues {
 return {
  ...values,
  title:(values.title||'').trim(),
  details:(values.details||'').trim(),
  dueDate:values.dueDate||'',
  priority:priorities.includes(values.priority as TaskPriority)?values.priority:'normal',
  recurrence:['none','daily','weekly','monthly','yearly'].includes(values.recurrence||'')?values.recurrence:'none',
  completed:values.completed==='true'?'true':'false',
 };
}

export function validateTask(title:string,dueDate:string,recurrence:RepeatRule):string|null {
 if(!title.trim())return 'Task title is required';
 if(title.trim().length>160)return 'Task title is too long';
 if(recurrence!=='none'&&!dueDate)return 'Recurring tasks need a due date';
 if(dueDate){try{nextOccurrence(dueDate,'daily');}catch{return 'Invalid due date';}}
 return null;
}
