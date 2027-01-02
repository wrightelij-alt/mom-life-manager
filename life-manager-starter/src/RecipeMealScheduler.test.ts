import {describe,it,expect} from 'vitest';
import {availableRecipes} from './RecipeMealScheduler';
import type {StoredRecord} from './recordsRepository';
describe('recipe scheduling',()=>{it('selects only saved personal recipes',()=>{const rows=[{id:'a',moduleId:'recipes',workspaceId:'personal',values:{title:'Soup'}},{id:'b',moduleId:'meals',workspaceId:'personal',values:{title:'Dinner'}},{id:'c',moduleId:'recipes',workspaceId:'dpc',values:{title:'Private'}}] as StoredRecord[];expect(availableRecipes(rows).map(r=>r.id)).toEqual(['a']);});});
