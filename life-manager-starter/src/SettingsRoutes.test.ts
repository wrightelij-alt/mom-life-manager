import {describe,it,expect} from 'vitest';
import {blueprintSections} from './navigationBlueprint';
import {blueprintRoute} from './SectionDirectory';
import {settingsFeatures} from './SettingsStudio';
describe('approved Settings and Automation pages',()=>{it('routes all three approved pages to distinct studios',()=>{const names=blueprintSections.find(s=>s.id==='settings')!.pages;expect(names).toHaveLength(3);const routes=names.map(blueprintRoute);expect(routes).toEqual(['settings-rule-based-automations','settings-settings','settings-navigation-customization']);expect(new Set(Object.values(settingsFeatures)).size).toBe(3);});});
