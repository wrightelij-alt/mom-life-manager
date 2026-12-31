import {describe,it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {calendarPdf,summarizeFaithHome,FaithLiturgicalCalendar,FaithSaintsExplorer} from './FaithReferenceCenters';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,workspaceId:'personal'|'family'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id}});
describe('Faith reference centers',()=>{
 it('only links published calendar years',()=>{expect(calendarPdf(2026)).toBe('https://<scrubbed-url-domain>/resources/2026cal.pdf');expect(calendarPdf(2028)).toBe('https://<scrubbed-url-domain>/resources/2028cal.pdf');expect(calendarPdf(2029)).toBeNull();});
 it('summarizes existing modules without family records',()=>{expect(summarizeFaithHome([row('1','faith-prayer-intentions'),row('2','spiritual-reflection'),row('3','rosary-sessions'),row('4','divine-mercy-sessions'),row('5','faith-prayer-intentions','family')])).toEqual({intentions:1,reflections:1,sessions:2});});
 it('keeps a direct official calendar link when embedding is unavailable',()=>{const html=renderToStaticMarkup(createElement(FaithLiturgicalCalendar));expect(html).toContain('https://<scrubbed-url-domain>/resources/2026cal.pdf');expect(html).toContain('USCCB calendar index');});
 it('keeps Vatican source links outside the optional frame',()=>{const html=renderToStaticMarkup(createElement(FaithSaintsExplorer));expect(html).toContain('https://<scrubbed-url-domain>/news_services/liturgy/documents/index_saints_en.html');expect(html).toContain('Josephine Bakhita');});
});
