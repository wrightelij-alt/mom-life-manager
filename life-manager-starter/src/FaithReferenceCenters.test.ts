import {describe,it,expect} from 'vitest';
import {calendarPdf,summarizeFaithHome} from './FaithReferenceCenters';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,workspaceId:'personal'|'family'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id}});
describe('Faith reference centers',()=>{
 it('only links published calendar years',()=>{expect(calendarPdf(2026)).toBe('https://<scrubbed-url-domain>/resources/2026cal.pdf');expect(calendarPdf(2028)).not.toBeNull();expect(calendarPdf(2029)).toBeNull();});
 it('summarizes actual existing modules without family records',()=>{expect(summarizeFaithHome([row('1','faith-prayer-intentions'),row('2','spiritual-reflection'),row('3','rosary-sessions'),row('4','divine-mercy-sessions'),row('5','faith-prayer-intentions','family')])).toEqual({intentions:1,reflections:1,sessions:2});});
});
