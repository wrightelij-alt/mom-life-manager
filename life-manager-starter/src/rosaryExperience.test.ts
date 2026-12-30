import {describe,expect,it} from 'vitest';
import {mysteries,rosaryStepCount} from './RosaryCompanion';
describe('Rosary mystery journey',()=>{
 it('has four unique sets of five mysteries',()=>{expect(Object.keys(mysteries)).toEqual(['Joyful','Luminous','Sorrowful','Glorious']);for(const set of Object.values(mysteries)){expect(set).toHaveLength(5);expect(new Set(set).size).toBe(5);expect(set.every(name=>name.length>5)).toBe(true);}});
 it('has opening, five decades and closing stages',()=>expect(rosaryStepCount).toBe(7));
});
