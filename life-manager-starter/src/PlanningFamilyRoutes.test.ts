import {describe,it,expect} from 'vitest';
import {blueprintSections} from './navigationBlueprint';
import {blueprintRoute} from './SectionDirectory';
import {familySpecs} from './FamilyStudio';
import {planningKinds} from './PlanningStudio';
describe('Planning and Family navigation contracts',()=>{
 it('routes every Family page to a distinct implementation',()=>{const pages=blueprintSections.find(s=>s.id==='family')!.pages;expect(pages).toHaveLength(9);const routes=pages.map(blueprintRoute);expect(routes.every(Boolean)).toBe(true);expect(new Set(routes).size).toBe(9);for(const route of routes)expect(route!.slice(7) in familySpecs).toBe(true);});
 it('routes all four specialized Planning pages',()=>{for(const [name,kind] of [['Projects','projects'],['Goals','goals'],['Habit Tracker','habits'],['Routines','routines']]){expect(blueprintRoute(name)).toBe('planning-'+kind);expect(kind in planningKinds).toBe(true);}});
 it('routes Master Calendar to the local records calendar without implying Google sync',()=>{expect(blueprintRoute('Master Calendar')).toBe('master-calendar');});
});
