import {describe,it,expect} from 'vitest';
import {calendarSources,calendarDate} from './MasterCalendar';
import type {StoredRecord} from './recordsRepository';
describe('connected calendar',()=>{it('links family and personal entries back to their pages',()=>{expect(calendarSources()['personal-date-night-planner'].route).toBe('date-night-planner');expect(calendarSources()['family-family-activities'].route).toBe('family-activities');});it('rejects impossible dates',()=>{const row={id:'1',moduleId:'events',workspaceId:'personal',values:{date:'2027-02-30'}} as StoredRecord;expect(calendarDate(row)).toBeUndefined();});});
