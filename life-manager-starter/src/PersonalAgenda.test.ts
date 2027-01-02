import {describe,it,expect} from 'vitest';
import {agendaGroups} from './PersonalAgenda';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,dueDate:string)=>({id,moduleId:'events',workspaceId:'personal',values:{title:id,dueDate}} as StoredRecord);
describe('personal agenda',()=>{it('groups chronologically without losing same-day events',()=>{const groups=agendaGroups([row('later','2027-01-01'),row('first','2026-12-30'),row('second','2026-12-30')]);expect(groups.map(g=>g[0])).toEqual(['2026-12-30','2027-01-01']);expect(groups[0][1]).toHaveLength(2);});it('puts undated legacy events at the end',()=>{expect(agendaGroups([row('undated',''),row('dated','2026-12-30')]).map(g=>g[0])).toEqual(['2026-12-30','Unscheduled']);});});
