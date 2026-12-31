import {describe,it,expect} from 'vitest';
import {travelUpcoming} from './TravelDashboard';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,date:string):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title:id,date}});
describe('Travel journey',()=>{it('orders dated travel plans without unrelated entries',()=>{expect(travelUpcoming([row('b','personal-family-vacation','2027-03-01'),row('a','personal-packing-lists','2027-01-01'),row('c','personal-reading-tracker','2027-01-02')],'2026-12-31').map(r=>r.id)).toEqual(['a','b']);});});
