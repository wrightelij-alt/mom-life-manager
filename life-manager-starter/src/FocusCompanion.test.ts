import {describe,it,expect} from 'vitest';
import {focusCandidates,parkedThoughts} from './FocusCompanion';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,values:Record<string,string>,workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,...values}});
describe('focus companion',()=>{
 it('keeps focus tasks and parked thoughts account-scoped and unfinished',()=>{
  const rows=[row('open','tasks',{completed:'false'}),row('done','tasks',{completed:'true'}),row('outside','tasks',{},'dpc'),row('park','notes',{captureSource:'parking',captureState:'inbox'}),row('filed','notes',{captureSource:'parking',captureState:'filed'}),row('other','notes',{captureSource:'today'})];
  expect(focusCandidates(rows).map(r=>r.id)).toEqual(['open']);expect(parkedThoughts(rows).map(r=>r.id)).toEqual(['park']);
 });
});
