import {describe,it,expect} from 'vitest';
import {nextFamilyStage,filterFamilyEntries,familyEntryValues} from './FamilyStudio';
import type {StoredRecord} from './recordsRepository';
const rows=[
 {id:'1',moduleId:'family-chores',workspaceId:'personal',values:{title:'Tidy room',notes:'Bedroom',stage:'working'}},
 {id:'2',moduleId:'family-chores',workspaceId:'personal',values:{title:'Wash dishes',notes:'Kitchen',stage:'done'}},
 {id:'3',moduleId:'family-family-activities',workspaceId:'personal',values:{title:'Library trail',notes:'Bring cards',stage:'scheduled',date:'2027-01-09'}},
] as StoredRecord[];
describe('family progress',()=>{
 it('does not reset completed items on normal advancement',()=>{
  expect(nextFamilyStage(['to do','working','done'],'done')).toBeNull();
  expect(nextFamilyStage(['to do','working','done'],'working')).toBe('done');
 });
 it('filters active work and searches notes and planned dates',()=>{
  expect(filterFamilyEntries(rows.slice(0,2),'','active','done').map(r=>r.id)).toEqual(['1']);
  expect(filterFamilyEntries(rows.slice(0,2),'kitchen','all','done').map(r=>r.id)).toEqual(['2']);
  expect(filterFamilyEntries(rows,'2027-01-09','all','enjoyed').map(r=>r.id)).toEqual(['3']);
 });
 it('keeps a planned date only for Family Activities and clears stale dates on edit',()=>{
  expect(familyEntryValues({title:' Park ',extra:'Saturday',notes:'Bring bikes',stage:'scheduled',date:'2027-01-09'},true))
   .toEqual({title:'Park',extra:'Saturday',notes:'Bring bikes',stage:'scheduled',date:'2027-01-09'});
  expect(familyEntryValues({title:'Park',extra:'',notes:'',stage:'idea',date:'2027-02-30'},true).date).toBe('');
  expect(familyEntryValues({title:'Chores',extra:'',notes:'',stage:'to do',date:'2027-01-09'},false)).not.toHaveProperty('date');
 });
});
