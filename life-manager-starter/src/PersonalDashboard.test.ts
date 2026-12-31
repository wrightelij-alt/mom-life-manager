import {describe,it,expect} from 'vitest';
import {personalDashboardCount} from './PersonalDashboard';
import type {StoredRecord} from './recordsRepository';
describe('Personal Compass overview',()=>{it('counts only owner-scoped records for each page',()=>{const rows=[{id:'1',moduleId:'personal-reading-tracker',workspaceId:'personal',values:{title:'A'}},{id:'2',moduleId:'personal-reading-tracker',workspaceId:'dpc',values:{title:'B'}}] as StoredRecord[];expect(personalDashboardCount(rows,'reading-tracker')).toBe(1);});});
