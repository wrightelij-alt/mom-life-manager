import {describe,it,expect} from 'vitest';
import {previewPages,sections} from './sectionNavigation';

describe('Planning navigation',()=>{
 it('contains all six survey-approved planning pages in the documented order',()=>{
  expect(previewPages.filter(p=>p.section==='planning').map(p=>p.label)).toEqual(['Master Calendar','Task Manager','Projects','Goals','Habit Tracker','Routines']);
 });
 it('does not make planning pages available in DPC mode',()=>{
  const planning=sections.find(s=>s.id==='planning');expect(planning?.mode).toBe('home');
  expect(previewPages.filter(p=>p.section==='planning').every(p=>p.section!=='dpc')).toBe(true);
 });
});
