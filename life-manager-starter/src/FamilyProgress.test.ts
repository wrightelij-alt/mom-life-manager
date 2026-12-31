import {describe,it,expect} from 'vitest';
import {nextFamilyStage,filterFamilyEntries} from './FamilyStudio';
import type {StoredRecord} from './recordsRepository';
const rows=[{id:'1',moduleId:'family-chores',workspaceId:'personal',values:{title:'Tidy room',notes:'Bedroom',stage:'working'}},{id:'2',moduleId:'family-chores',workspaceId:'personal',values:{title:'Wash dishes',notes:'Kitchen',stage:'done'}}] as StoredRecord[];
describe('family progress',()=>{it('does not reset completed items on normal advancement',()=>{expect(nextFamilyStage(['to do','working','done'],'done')).toBeNull();expect(nextFamilyStage(['to do','working','done'],'working')).toBe('done');});it('filters active work and searches notes',()=>{expect(filterFamilyEntries(rows,'','active','done').map(r=>r.id)).toEqual(['1']);expect(filterFamilyEntries(rows,'kitchen','all','done').map(r=>r.id)).toEqual(['2']);});});
