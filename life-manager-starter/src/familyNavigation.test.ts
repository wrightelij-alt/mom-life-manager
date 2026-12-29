import {describe,it,expect} from 'vitest';
import {familyPages} from './FamilyPages';
import {previewPages,sections} from './sectionNavigation';
describe('Family navigation',()=>{
 it('has nine unique approved Family pages',()=>{
  expect(familyPages.map(p=>p.label)).toEqual(['Family Hub','Child Profiles','Husband Hub','Chores','Allowance and Rewards','Family Meetings','Family Traditions','Gift Planner','Family Activities']);
  expect(new Set(familyPages.map(p=>p.id)).size).toBe(9);
 });
 it('keeps Family in Home mode and never exposes a DPC page',()=>{
  expect(sections.find(s=>s.id==='family')?.mode).toBe('home');
  expect(previewPages.filter(p=>p.section==='family').map(p=>p.id)).toEqual(familyPages.map(p=>p.id));
  expect(previewPages.every(p=>p.section!=='dpc')).toBe(true);
 });
});
