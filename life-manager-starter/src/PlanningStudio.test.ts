import {describe,it,expect} from 'vitest';
import {planningKinds,stageCount} from './PlanningStudio';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,stage:string)=>({id,moduleId:'planning-projects',workspaceId:'personal',values:{title:id,stage}} as StoredRecord);
describe('four planning centerpieces',()=>{it('has distinct names and progress vocabularies',()=>{const specs=Object.values(planningKinds);expect(new Set(specs.map(s=>s.feature)).size).toBe(4);expect(new Set(specs.map(s=>s.stages.join(','))).size).toBe(4);});it('counts stages accurately',()=>{expect(stageCount([row('a','active'),row('b','finished'),row('c','active')],'active')).toBe(2);});});
