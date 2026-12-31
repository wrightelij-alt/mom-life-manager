import {describe,it,expect} from 'vitest';
import {stageGroups,actionCenterIds} from './LivingActionCenters';
import type {StoredRecord} from './recordsRepository';
describe('page-specific action centers',()=>{it('supports six distinct workflows',()=>{expect(new Set(actionCenterIds).size).toBe(6);});it('groups items by their stage',()=>{const rows=[{id:'1',moduleId:'laundry',workspaceId:'personal',values:{title:'Towels',stage:'drying'}}] as StoredRecord[];expect(stageGroups(rows,['to wash','drying','put away']).map(g=>g.items.length)).toEqual([0,1,0]);});});
