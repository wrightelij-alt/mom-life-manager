import {describe,it,expect} from 'vitest';
import {searchNotes} from './PersonalNotebook';
import type {StoredRecord} from './recordsRepository';
const rows=[{id:'1',moduleId:'notes',workspaceId:'personal',values:{title:'Shopping notes',details:'',pinned:'false'}},{id:'2',moduleId:'notes',workspaceId:'personal',values:{title:'School contacts',details:'',pinned:'true'}}] as StoredRecord[];
describe('notebook pins',()=>{it('shows pinned notes first while preserving search',()=>{expect(searchNotes(rows,'').map(r=>r.id)).toEqual(['2','1']);expect(searchNotes(rows,'shopping').map(r=>r.id)).toEqual(['1']);});});
