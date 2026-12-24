export type RepeatRule='none'|'daily'|'weekly'|'monthly'|'yearly';
/** Calendar-based recurrence. Invalid dates and rules are rejected rather than silently rescheduled. */
export function nextOccurrence(date:string,rule:RepeatRule):string|null {
 if(rule==='none')return null;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error('Expected YYYY-MM-DD');
 const [year,month,day]=date.split('-').map(Number);
 const source=new Date(Date.UTC(year,month-1,day));
 if(source.getUTCFullYear()!==year||source.getUTCMonth()!==month-1||source.getUTCDate()!==day)throw new Error('Invalid calendar date');
 let y=year,m=month,d=day;
 if(rule==='daily'){source.setUTCDate(source.getUTCDate()+1);return source.toISOString().slice(0,10);}
 if(rule==='weekly'){source.setUTCDate(source.getUTCDate()+7);return source.toISOString().slice(0,10);}
 if(rule==='monthly'){m++;if(m>12){m=1;y++;}}
 else if(rule==='yearly')y++;
 else throw new Error('Unsupported recurrence rule');
 const lastDay=new Date(Date.UTC(y,m,0)).getUTCDate();
 return `${String(y).padStart(4,'0')}-${String(m).padStart(2,'0')}-${String(Math.min(d,lastDay)).padStart(2,'0')}`;
}
