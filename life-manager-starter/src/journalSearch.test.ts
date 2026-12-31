import {describe,expect,it} from 'vitest';
import type {StoredRecord} from './recordsRepository';
import {matchesJournalQuery} from './journalSearch';
const entry:StoredRecord={id:'one',moduleId:'spiritual-journal',workspaceId:'personal',values:{title:'Morning gratitude',reflection:'A quiet reflection',date:'2026-12-30'}};
describe('Journal archive search',()=>{
 it('finds entries by date, title and reflection',()=>{
  expect(matchesJournalQuery(entry,'2026-12-30')).toBe(true);
  expect(matchesJournalQuery(entry,'gratitude')).toBe(true);
  expect(matchesJournalQuery(entry,'QUIET')).toBe(true);
 });
 it('handles empty and nonmatching queries',()=>{
  expect(matchesJournalQuery(entry,'  ')).toBe(true);
  expect(matchesJournalQuery(entry,'2027-01-01')).toBe(false);
 });
});
