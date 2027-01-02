import {describe,it,expect} from 'vitest';
import {calendarSources,calendarDate,calendarVisibleRecords} from './MasterCalendar';
import type {StoredRecord} from './recordsRepository';
const make=(id:string,moduleId:string,values:Record<string,string>,workspaceId:'personal'|'dpc'='personal'):StoredRecord=>({id,moduleId,workspaceId,values:{title:id,...values}});
describe('connected calendar',()=>{
 it('links family and personal entries back to their pages',()=>{
  expect(calendarSources()['personal-date-night-planner'].route).toBe('personal-date-night-planner');
  expect(calendarSources()['family-family-activities'].route).toBe('family-family-activities');
  for(const [moduleId,source] of Object.entries(calendarSources()))if(moduleId.startsWith('family-')||moduleId.startsWith('personal-'))expect(source.route).toBe(moduleId);
 });
 it('rejects impossible dates',()=>{
  const row={id:'1',moduleId:'events',workspaceId:'personal',values:{date:'2027-02-30'}} as StoredRecord;
  expect(calendarDate(row)).toBeUndefined();
 });
 it('keeps scheduled activities on the active calendar and hides completed or enjoyed records',()=>{
  const rows=[
   make('planned','family-family-activities',{date:'2027-01-05',stage:'scheduled'}),
   make('enjoyed','family-family-activities',{date:'2027-01-05',stage:'enjoyed'}),
   make('done','tasks',{dueDate:'2027-01-05',completed:'true'}),
   make('open','tasks',{dueDate:'2027-01-05',completed:'false'}),
   make('outside','family-family-activities',{date:'2027-01-05',stage:'scheduled'},'dpc'),
  ];
  expect(calendarVisibleRecords(rows).map(r=>r.id)).toEqual(['planned','open']);
 });
});
