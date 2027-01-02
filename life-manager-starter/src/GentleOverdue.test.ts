import {describe,it,expect} from 'vitest';
import type {StoredRecord} from './recordsRepository';
import {overdueTasks} from './GentleOverdue';
const make=(id:string,dueDate:string,completed='false',workspaceId:StoredRecord['workspaceId']='personal'):StoredRecord=>({id,moduleId:'tasks',workspaceId,values:{title:id,dueDate,completed}});
describe('gentle overdue tasks',()=>{
 it('shows only earlier dated unfinished personal tasks in date order',()=>{
  const rows=[make('later','2027-01-05'),make('yesterday','2026-12-31'),make('old','2026-12-20'),make('done','2026-12-10','true'),make('private','2026-12-01','false','dpc'),make('undated','')];
  expect(overdueTasks(rows,'2027-01-01').map(r=>r.id)).toEqual(['old','yesterday']);
 });
});
