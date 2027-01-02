import {describe,it,expect} from 'vitest';
import {blueprintSections} from './navigationBlueprint';
import {blueprintRoute} from './SectionDirectory';
import {personalSpecs} from './PersonalSectionStudio';
describe('Personal Travel and Holidays approved navigation',()=>{it('routes all fifteen pages to distinct studios',()=>{const names=blueprintSections.find(s=>s.id==='personal')!.pages;expect(names).toHaveLength(15);const routes=names.map(blueprintRoute);expect(routes.every(Boolean)).toBe(true);expect(new Set(routes).size).toBe(15);for(const route of routes)expect(route!.slice(9) in personalSpecs).toBe(true);});});
