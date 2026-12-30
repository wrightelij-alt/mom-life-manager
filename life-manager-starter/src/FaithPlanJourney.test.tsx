import {describe,expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {FaithPlanJourney} from './FaithPlanJourney';
import {faithPlans,type FaithPlanId} from './FaithPlanningPages';
import type {StoredRecord} from './recordsRepository';
const ids=Object.keys(faithPlans) as FaithPlanId[];
const markers:Record<FaithPlanId,string>={
 'confession-planner':'faith-center-checklist',
 'adoration-planner':'faith-center-timeline',
 'catholic-family-activities':'faith-center-studio',
 'homily-notes':'faith-center-notebook',
 'retreat-planner':'faith-center-agenda',
 'spiritual-goals':'faith-center-growth',
 'saints-library':'faith-center-library'
};
describe('Faith planning centers',()=>{
 it.each(ids)('%s renders its own interaction and saved record',kind=>{
  const spec=faithPlans[kind];
  const items:StoredRecord[]=[{id:'example',moduleId:kind,workspaceId:'personal',values:{title:'Example record',stage:spec.stages[1],date:'2026-12-30',extra:'A small next step',notes:'Private sample notes'}}];
  const html=renderToStaticMarkup(<FaithPlanJourney kind={kind} stages={spec.stages} items={items} filter="all" onFilter={()=>{}} onFocus={()=>{}} onNew={()=>{}}/>);
  expect(html).toContain(markers[kind]);
  expect(html).toContain('Example record');
  expect(html).toContain(spec.stages[1]);
  expect(html).toContain('2026-12-30');
  expect(html).toContain('Private sample notes');
  expect(html).toContain('Open and edit');
  expect(html).toContain('aria-pressed="true"');
 });
 it('filters entries and provides a way to reset',()=>{
  const kind='spiritual-goals';const spec=faithPlans[kind];
  const items:StoredRecord[]=[{id:'planned',moduleId:kind,workspaceId:'personal',values:{title:'Hidden goal',stage:'planned'}},{id:'practicing',moduleId:kind,workspaceId:'personal',values:{title:'Visible goal',stage:'practicing'}}];
  const html=renderToStaticMarkup(<FaithPlanJourney kind={kind} stages={spec.stages} items={items} filter="practicing" onFilter={()=>{}} onFocus={()=>{}} onNew={()=>{}}/>);
  expect(html).toContain('Visible goal');expect(html).not.toContain('Hidden goal');expect(html).toContain('Show all entries');
 });
 it('shows an empty state without fabricating records',()=>{
  const html=renderToStaticMarkup(<FaithPlanJourney kind="spiritual-goals" stages={faithPlans['spiritual-goals'].stages} items={[]} filter="practicing" onFilter={()=>{}} onFocus={()=>{}} onNew={()=>{}}/>);
  expect(html).toContain('Choose one achievable next step.');expect(html).toContain('Show all entries');
 });
});
