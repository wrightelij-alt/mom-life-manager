import {describe,it,expect} from 'vitest';
import {readingPercent,readingShelf} from './ReadingShelf';
import type {StoredRecord} from './recordsRepository';
const rows=[{id:'1',moduleId:'personal-reading-tracker',workspaceId:'personal',values:{title:'Book A',stage:'reading'}},{id:'2',moduleId:'personal-reading-tracker',workspaceId:'personal',values:{title:'Book B',stage:'finished'}}] as StoredRecord[];
describe('reading shelf',()=>{it('clamps percentage and avoids invalid totals',()=>{expect(readingPercent('40','200')).toBe(20);expect(readingPercent('250','200')).toBe(100);expect(readingPercent('5','0')).toBe(0);});it('filters reading status',()=>{expect(readingShelf(rows,'reading').map(r=>r.id)).toEqual(['1']);});});
