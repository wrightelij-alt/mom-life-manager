import {describe,it,expect} from 'vitest';
import {capturedNotes,resumeTasks} from './TodayBrainDump';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,values:Record<string,string>,workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,...values}});
describe('Today thought capture and resume',()=>{
 it('shows only unfiled captured notes and unfinished personal tasks',()=>{
  const rows=[row('inbox','notes',{captureSource:'today',captureState:'inbox'}),row('filed','notes',{captureSource:'today',captureState:'filed'}),row('regular','notes',{}),row('private','notes',{captureSource:'today'},'dpc'),row('open','tasks',{completed:'false'}),row('done','tasks',{completed:'true'})];
  expect(capturedNotes(rows).map(r=>r.id)).toEqual(['inbox']);expect(resumeTasks(rows).map(r=>r.id)).toEqual(['open']);
 });
});
