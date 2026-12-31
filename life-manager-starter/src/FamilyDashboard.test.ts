import {describe,it,expect} from 'vitest';
import {familyDashboardCount} from './FamilyDashboard';
import type {StoredRecord} from './recordsRepository';
describe('Family Hub overview',()=>{it('counts only owner-scoped family records',()=>{const rows=[{id:'1',moduleId:'family-chores',workspaceId:'personal',values:{title:'A'}},{id:'2',moduleId:'family-chores',workspaceId:'dpc',values:{title:'B'}}] as StoredRecord[];expect(familyDashboardCount(rows,'chores')).toBe(1);});});
