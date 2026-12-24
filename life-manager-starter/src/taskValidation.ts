import {nextOccurrence,type RepeatRule} from './recurrence';
export function validateTask(title:string,dueDate:string,recurrence:RepeatRule):string|null {
 if(!title.trim())return 'Task title is required';
 if(title.trim().length>160)return 'Task title is too long';
 if(recurrence!=='none'&&!dueDate)return 'Recurring tasks need a due date';
 if(dueDate){try{nextOccurrence(dueDate,'daily');}catch{return 'Invalid due date';}}
 return null;
}
