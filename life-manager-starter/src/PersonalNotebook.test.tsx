import {describe,it,expect} from 'vitest';
import {searchNotes} from './PersonalNotebook';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,title:string,details:string)=>({id,moduleId:'notes',workspaceId:'personal',values:{title,details}} as StoredRecord);
describe('personal notebook search',()=>{const notes=[row('a','Garden','Plant seeds'),row('b','Work','Garden meeting')];it('matches title and body without case sensitivity',()=>{expect(searchNotes(notes,'GARDEN')).toHaveLength(2);expect(searchNotes(notes,'seeds').map(r=>r.id)).toEqual(['a']);});it('preserves all notes for an empty query',()=>{expect(searchNotes(notes,' ')).toHaveLength(2);});});
