import {describe,it,expect} from 'vitest';
import {homeUpcoming,wellnessCheckins} from './ConnectedDashboardInsights';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,date:string):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title:id,date}});
describe('dashboard insights',()=>{it('orders future home care by date',()=>{expect(homeUpcoming([row('later','home-maintenance','2027-03-01'),row('soon','cleaning-schedule','2027-01-01')],'2026-12-31').map(r=>r.id)).toEqual(['soon','later']);});it('does not mix home entries into wellness',()=>{expect(wellnessCheckins([row('a','home-repairs','2027-01-01'),row('b','walking-tracker','2027-01-01')]).map(r=>r.id)).toEqual(['b']);});});
