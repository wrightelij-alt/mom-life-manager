import {describe,it,expect} from 'vitest';
import {packingForTrip} from './PackingChecklist';
import type {StoredRecord} from './recordsRepository';
const rows=[{id:'1',moduleId:'personal-packing-lists',workspaceId:'personal',values:{title:'Shoes',extra:'Beach',stage:'packed'}},{id:'2',moduleId:'personal-packing-lists',workspaceId:'personal',values:{title:'Sunscreen',extra:'Beach',stage:'to pack'}},{id:'3',moduleId:'personal-packing-lists',workspaceId:'personal',values:{title:'Coat',extra:'Winter',stage:'to pack'}}] as StoredRecord[];
describe('trip packing checklist',()=>{it('keeps trips separate and unpacked items first',()=>{expect(packingForTrip(rows,'Beach').map(r=>r.id)).toEqual(['2','1']);});});
