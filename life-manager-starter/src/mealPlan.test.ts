import {describe,it,expect} from 'vitest';
import {isValidDay,isFriday,validateMeal,weekDates} from './mealPlan';
describe('meal planning dates and validation',()=>{
 it('rejects invalid day',()=>expect(isValidDay('2026-02-30')).toBe(false));
 it('accepts leap day',()=>expect(isValidDay('2028-02-29')).toBe(true));
 it('requires a meal name',()=>expect(validateMeal('2026-12-24','dinner',' ')).toBe('Meal name is required'));
 it('rejects invalid slot',()=>expect(validateMeal('2026-12-24','snack','Soup')).toBe('Choose breakfast, lunch or dinner'));
 it('accepts valid meal',()=>expect(validateMeal('2026-12-24','dinner','Soup')).toBeNull());
 it('identifies Friday',()=>expect(isFriday('2026-12-25')).toBe(true));
 it('crosses month and year boundaries',()=>expect(weekDates('2026-12-29')).toEqual(['2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04']));
});
