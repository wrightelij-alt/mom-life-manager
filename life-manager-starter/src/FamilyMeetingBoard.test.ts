import {describe,it,expect} from 'vitest';
import {meetingAgenda,meetingDates} from './FamilyMeetingBoard';
import type {StoredRecord} from './recordsRepository';
const rows=[
 {id:'1',moduleId:'family-family-meetings',workspaceId:'personal',values:{title:'School plans',date:'2027-01-01',stage:'followed up'}},
 {id:'2',moduleId:'family-family-meetings',workspaceId:'personal',values:{title:'Weekend',date:'2027-01-01',stage:'agenda'}},
 {id:'3',moduleId:'family-family-meetings',workspaceId:'personal',values:{title:'Budget',date:'2027-01-08',stage:'agenda'}},
] as StoredRecord[];
describe('family meeting agenda',()=>{
 it('groups by meeting date and puts outstanding items first',()=>{
  expect(meetingAgenda(rows,'2027-01-01').map(r=>r.id)).toEqual(['2','1']);
 });
 it('ignores other workspaces and tolerates a missing title',()=>{
  const edge=[
   {id:'shared',moduleId:'family-family-meetings',workspaceId:'dpc',values:{title:'Shared',date:'2027-01-01',stage:'agenda'}},
   {id:'blank',moduleId:'family-family-meetings',workspaceId:'personal',values:{date:'2027-01-01',stage:'agenda'}},
  ] as StoredRecord[];
  expect(meetingAgenda(edge,'2027-01-01').map(r=>r.id)).toEqual(['blank']);
 });
 it('lists recent meeting dates newest first and keeps the chosen date available',()=>{
  expect(meetingDates(rows,'2026-12-31')).toEqual(['2027-01-08','2027-01-01','2026-12-31']);
  expect(meetingDates(rows,'2027-01-08')).toEqual(['2027-01-08','2027-01-01']);
 });
});
