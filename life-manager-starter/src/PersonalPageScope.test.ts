import {describe,it,expect} from 'vitest';
import {livingSpecs} from './LivingSectionCatalog';
import {catalog} from './catalog';
describe('approved section inventory and early personal pages',()=>{
 it('has the exact approved Kitchen, Home and Wellness counts',()=>{expect(livingSpecs.filter(s=>s.section==='kitchen')).toHaveLength(14);expect(livingSpecs.filter(s=>s.section==='home')).toHaveLength(11);expect(livingSpecs.filter(s=>s.section==='wellness')).toHaveLength(7);});
 it('keeps personal Notes, Events and Tasks as actual modules',()=>{for(const id of ['notes','events','tasks'])expect(catalog.some(m=>m.id===id)).toBe(true);});
 it('does not invent external checkout or medical module capabilities',()=>{expect(livingSpecs.find(s=>s.id==='online-grocery-ordering')?.hint).toContain('No retailer checkout');expect(livingSpecs.find(s=>s.id==='wellness-dashboard')?.hint).toContain('without medical interpretation');});
});
