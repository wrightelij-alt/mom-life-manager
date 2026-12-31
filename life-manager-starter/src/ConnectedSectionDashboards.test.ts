import {describe,it,expect} from 'vitest';
import {countForRoutes} from './ConnectedSectionDashboards';
import type {StoredRecord} from './recordsRepository';
describe('connected section counts',()=>{it('counts only the relevant personal records',()=>{const rows=[{id:'a',moduleId:'laundry',workspaceId:'personal',values:{title:'Wash'}},{id:'b',moduleId:'laundry',workspaceId:'dpc',values:{title:'Other'}},{id:'c',moduleId:'cleaning-schedule',workspaceId:'personal',values:{title:'Clean'}}] as StoredRecord[];expect(countForRoutes(rows,[['Laundry','laundry']])).toBe(1);});});
