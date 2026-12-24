import {describe,it,expect} from 'vitest';
import {validateGrocery} from './grocery';
describe('grocery item validation',()=>{
 it('accepts a normal item',()=>expect(validateGrocery('Apples','6','produce')).toBeNull());
 it('requires item name',()=>expect(validateGrocery(' ','6','produce')).toBe('Item name is required'));
 it('requires quantity',()=>expect(validateGrocery('Apples',' ','produce')).toBe('Quantity is required'));
 it('rejects invalid category',()=>expect(validateGrocery('Apples','6','unknown')).toBe('Invalid category'));
 it('rejects oversized item names',()=>expect(validateGrocery('x'.repeat(161),'1','other')).toBe('Item name is too long'));
});
