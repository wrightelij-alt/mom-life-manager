import {describe,it,expect} from 'vitest';
import {readCheckins,toggleCheckin} from './HabitCheckins';
describe('Habit check-ins',()=>{it('handles legacy records',()=>expect(readCheckins(undefined)).toEqual([]));it('removes duplicate dates',()=>expect(readCheckins('["2026-12-01","2026-12-01"]')).toEqual(['2026-12-01']));it('allows undo',()=>expect(toggleCheckin(['2026-12-01'],'2026-12-01')).toEqual([]));});
