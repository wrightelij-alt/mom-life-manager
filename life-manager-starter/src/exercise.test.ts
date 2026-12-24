import {describe,it,expect} from 'vitest';
import {validateExercise} from './exercise';
describe('exercise schedule validation',()=>{
 it('accepts walking',()=>expect(validateExercise('2026-12-24','walking',30)).toBeNull());
 it('accepts stretching',()=>expect(validateExercise('2026-12-24','stretching',15)).toBeNull());
 it('rejects invalid dates',()=>expect(validateExercise('2026-02-30','walking',30)).toBe('Choose a valid date'));
 it('rejects unsupported kinds',()=>expect(validateExercise('2026-12-24','swimming',30)).toBe('Choose a supported activity'));
 it('rejects zero minutes',()=>expect(validateExercise('2026-12-24','cardio',0)).toBe('Minutes must be between 1 and 1440'));
 it('rejects fractional minutes',()=>expect(validateExercise('2026-12-24','strength',1.5)).toBe('Minutes must be between 1 and 1440'));
});
