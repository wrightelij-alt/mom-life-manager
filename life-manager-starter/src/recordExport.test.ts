import {describe,it,expect} from 'vitest';
import {makeExport,parseExport} from './recordExport';
import type {StoredRecord} from './recordsRepository';
const example:StoredRecord={id:'a',moduleId:'tasks',workspaceId:'personal',values:{title:'Laundry',completed:'false'}};
describe('record export format',()=>{
 it('round-trips a valid bundle',()=>{const bundle=makeExport([example],new Date('2026-12-24T12:00:00Z'));expect(parseExport(JSON.stringify(bundle))).toEqual(bundle);});
 it('preserves empty record sets',()=>expect(parseExport(JSON.stringify(makeExport([]))).records).toEqual([]));
 it('rejects malformed records',()=>expect(()=>makeExport([{...example,values:{title:12}}] as unknown as StoredRecord[])).toThrow());
 it('rejects invalid JSON',()=>expect(()=>parseExport('{')).toThrow('Invalid JSON'));
 it('rejects unsupported versions',()=>expect(()=>parseExport(JSON.stringify({...makeExport([]),version:2}))).toThrow());
 it('rejects invalid timestamps',()=>expect(()=>parseExport(JSON.stringify({...makeExport([]),exportedAt:'not-a-date'}))).toThrow());
});
