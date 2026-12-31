import {describe,it,expect} from 'vitest';
import {meetingAgenda} from './FamilyMeetingBoard';
import type {StoredRecord} from './recordsRepository';
const rows=[{id:'1',moduleId:'family-family-meetings',workspaceId:'personal',values:{title:'School plans',date:'2027-01-01',stage:'followed up'}},{id:'2',moduleId:'family-family-meetings',workspaceId:'personal',values:{title:'Weekend',date:'2027-01-01',stage:'agenda'}},{id:'3',moduleId:'family-family-meetings',workspaceId:'personal',values:{title:'Budget',date:'2027-01-08',stage:'agenda'}}] as StoredRecord[];
describe('family meeting agenda',()=>{it('groups by meeting date and puts outstanding items first',()=>{expect(meetingAgenda(rows,'2027-01-01').map(r=>r.id)).toEqual(['2','1']);});});
