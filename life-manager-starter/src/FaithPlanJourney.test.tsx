import {describe,expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {FaithPlanJourney} from './FaithPlanJourney';
import {faithPlans,type FaithPlanId} from './FaithPlanningPages';
import type {StoredRecord} from './recordsRepository';
const ids=Object.keys(faithPlans) as FaithPlanId[];
describe('Faith planning focal interactions',()=>{
 it.each(ids)('%s shows three stages and the selected record details',kind=>{
  const spec=faithPlans[kind];
  const items:StoredRecord[]=[{id:'example',moduleId:kind,workspaceId:'personal',values:{title:'Example record',stage:spec.stages[1],date:'2026-12-30',extra:'A small next step',notes:'Private sample notes'}}];
  const html=renderToStaticMarkup(<FaithPlanJourney kind={kind} stages={spec.stages} items={items} filter="all" onFilter={()=>{}} onFocus={()=>{}} onNew={()=>{}}/>);
  expect((html.match(/aria-pressed=/g)||[])).toHaveLength(4);
  expect(html).toContain('Example record');
  expect(html).toContain(spec.stages[1]);
  expect(html).toContain('1 saved');
  expect(html).toContain('2026-12-30');
  expect(html).toContain('Private sample notes');
  expect(html).toContain('Open and edit');
 });
 it('shows an empty state and clear-filter control',()=>{
  const html=renderToStaticMarkup(<FaithPlanJourney kind="spiritual-goals" stages={faithPlans['spiritual-goals'].stages} items={[]} filter="practicing" onFilter={()=>{}} onFocus={()=>{}} onNew={()=>{}}/>);
  expect(html).toContain('ready for your first entry');
  expect(html).toContain('Show all entries');
 });
});
