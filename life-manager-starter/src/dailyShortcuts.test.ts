import {describe,it,expect} from 'vitest';
import {dailyShortcutGroups} from './dailyShortcuts';
import {blueprintSections} from './navigationBlueprint';
import {blueprintRoute} from './SectionDirectory';
describe('day-to-day shortcuts',()=>{
 it('has distinct, actionable destinations on approved personal pages',()=>{
  const available=new Set(blueprintSections.filter(s=>s.id!=='dpc').flatMap(s=>s.pages.map(blueprintRoute).filter(Boolean)));
  const routes=dailyShortcutGroups.flatMap(group=>group.items.map(item=>item.route));
  expect(new Set(routes).size).toBe(routes.length);
  for(const route of routes)expect(available.has(route)).toBe(true);
 });
 it('covers morning, household, care and evening needs',()=>expect(dailyShortcutGroups).toHaveLength(4));
});
