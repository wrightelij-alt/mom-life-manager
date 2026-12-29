import {describe,it,expect} from 'vitest';
import {sections,previewPages} from './sectionNavigation';

describe('section navigation registry',()=>{
 it('has ten unique sections with nine home sections and a separate DPC section',()=>{
  expect(sections).toHaveLength(10);
  expect(new Set(sections.map(s=>s.id)).size).toBe(10);
  expect(sections.filter(s=>s.mode==='home')).toHaveLength(9);
  expect(sections.filter(s=>s.mode==='dpc').map(s=>s.id)).toEqual(['dpc']);
 });
 it('assigns every preview page to a valid home section and never exposes DPC routes',()=>{
  const home=new Set(sections.filter(s=>s.mode==='home').map(s=>s.id));
  expect(new Set(previewPages.map(p=>p.id)).size).toBe(previewPages.length);
  expect(previewPages.every(p=>home.has(p.section))).toBe(true);
  expect(previewPages.some(p=>p.section==='dpc')).toBe(false);
 });
 it('includes all three approved Today pages',()=>{
  expect(previewPages.filter(p=>p.section==='today').map(p=>p.label)).toEqual(['Today Dashboard','Tomorrow Dashboard','Daily Briefing']);
 });
 it('includes approved Master Calendar only in Planning and excludes unapproved Notes',()=>{
  expect(previewPages.filter(p=>p.id==='master-calendar').map(p=>p.section)).toEqual(['planning']);
  expect(previewPages.some(p=>p.id==='notes')).toBe(false);
 });
});
