import {describe,it,expect} from 'vitest';
import {familySpecs,familyStageCount} from './FamilyStudio';
import type {StoredRecord} from './recordsRepository';
const row=(stage:string)=>({id:stage,moduleId:'family-chores',workspaceId:'personal',values:{title:stage,stage}} as StoredRecord);
describe('nine private family centerpieces',()=>{it('has nine unique feature names and shapes',()=>{const specs=Object.values(familySpecs);expect(specs).toHaveLength(9);expect(new Set(specs.map(s=>s.feature)).size).toBe(9);expect(new Set(specs.map(s=>s.shape)).size).toBe(9);});it('counts stages',()=>{expect(familyStageCount([row('to do'),row('done')],'done')).toBe(1);});});
