import {describe,it,expect} from 'vitest';
import {summarizePrayerRecords} from './FaithPrayerDashboard';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,workspaceId:'personal'|'family'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id}});
describe('Prayer dashboard summaries',()=>{
 it('includes actual session storage IDs and excludes unrelated or family records',()=>{
  const summary=summarizePrayerRecords([row('one','faith-prayer-intentions'),row('two','faith-spiritual-journal'),row('three','faith-homily-notes'),row('four','rosary-sessions'),row('five','divine-mercy-sessions'),row('six','faith-prayer-intentions','family'),row('seven','faith-spiritual-goals')]);
  expect(summary.intentions.map(r=>r.id)).toEqual(['one']);
  expect(summary.reflections.map(r=>r.id)).toEqual(['two','three']);
  expect(summary.sessions.map(r=>r.id)).toEqual(['four','five']);
 });
});
