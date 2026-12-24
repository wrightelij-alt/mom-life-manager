import {nextOccurrence,type RepeatRule} from './recurrence';
export type TaskValues=Record<string,string>;
export function completionTransition(values:TaskValues,expectedDueDate:string):TaskValues|null {
 if(values.completed==='true')return null;
 if((values.dueDate||'')!==expectedDueDate)return null;
 const rule=(values.recurrence||'none') as RepeatRule;
 if(!['none','daily','weekly','monthly','yearly'].includes(rule))throw new Error('Unsupported repeat rule');
 if(rule==='none')return {...values,completed:'true'};
 if(!values.dueDate)throw new Error('Recurring task needs a due date');
 const next=nextOccurrence(values.dueDate,rule);
 if(!next)throw new Error('Missing next occurrence');
 const count=Number(values.completedOccurrences||'0');
 if(!Number.isSafeInteger(count)||count<0)throw new Error('Invalid completion count');
 return {...values,dueDate:next,completed:'false',lastCompletedDueDate:values.dueDate,completedOccurrences:String(count+1)};
}
