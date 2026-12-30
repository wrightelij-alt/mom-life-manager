import {describe,it,expect} from 'vitest';
import {livingSpecs,livingById} from './LivingSectionCatalog';
describe('Living section page inventory',()=>{
 it('covers every requested page exactly once',()=>{expect(livingSpecs).toHaveLength(32);expect(new Set(livingSpecs.map(s=>s.id)).size).toBe(32);expect(livingSpecs.filter(s=>s.section==='kitchen')).toHaveLength(14);expect(livingSpecs.filter(s=>s.section==='home')).toHaveLength(11);expect(livingSpecs.filter(s=>s.section==='wellness')).toHaveLength(7);});
 it.each(livingSpecs)('$title has a unique focal identity and actionable stages',spec=>{expect(livingById[spec.id]).toBe(spec);expect(spec.feature.trim()).not.toBe('');expect(spec.hint.trim()).not.toBe('');expect(spec.stages.length).toBeGreaterThanOrEqual(3);expect(new Set(spec.stages).size).toBe(spec.stages.length);});
 it('limits ordering to cart preparation',()=>{const s=livingById['online-grocery-ordering'];expect(s.hint).toMatch(/No retailer checkout/);expect(s.stages).toContain('reviewed');});
});
