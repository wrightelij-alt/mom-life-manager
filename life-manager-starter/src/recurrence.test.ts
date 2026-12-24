import {describe,expect,it} from 'vitest';
import {nextOccurrence} from './recurrence';
describe('nextOccurrence',()=>{
 it('keeps none unset',()=>expect(nextOccurrence('2026-12-24','none')).toBeNull());
 it('advances a day across a year',()=>expect(nextOccurrence('2026-12-31','daily')).toBe('2027-01-01'));
 it('advances seven calendar days',()=>expect(nextOccurrence('2026-12-28','weekly')).toBe('2027-01-04'));
 it('clamps month-end',()=>expect(nextOccurrence('2026-01-31','monthly')).toBe('2026-02-28'));
 it('handles leap February',()=>expect(nextOccurrence('2028-01-31','monthly')).toBe('2028-02-29'));
 it('clamps leap day yearly',()=>expect(nextOccurrence('2028-02-29','yearly')).toBe('2029-02-28'));
 it('rejects invalid dates',()=>expect(()=>nextOccurrence('2026-02-30','daily')).toThrow());
 it('rejects non-ISO dates',()=>expect(()=>nextOccurrence('12/24/2026','weekly')).toThrow());
});
