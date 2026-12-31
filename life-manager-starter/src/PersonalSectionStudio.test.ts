import {describe,it,expect} from 'vitest';
import {personalSpecs,personalStageCount} from './PersonalSectionStudio';
import type {StoredRecord} from './recordsRepository';
const row=(stage:string)=>({id:stage,moduleId:'personal-reading-tracker',workspaceId:'personal',values:{title:stage,stage}} as StoredRecord);
describe('fifteen Personal Travel and Holidays centerpieces',()=>{it('defines all fifteen with distinct features',()=>{const specs=Object.values(personalSpecs);expect(specs).toHaveLength(15);expect(new Set(specs.map(s=>s.feature)).size).toBe(15);});it('tracks reading progress',()=>{expect(personalStageCount([row('reading'),row('finished')],'finished')).toBe(1);});});
