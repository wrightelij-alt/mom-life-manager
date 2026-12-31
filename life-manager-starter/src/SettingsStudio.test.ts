import {describe,it,expect} from 'vitest';
import {normalizeNavigationPrefs,settingsFeatures} from './SettingsStudio';
describe('three settings centerpieces',()=>{
 it('defines three distinct focal features',()=>{expect(new Set(Object.values(settingsFeatures)).size).toBe(3);});
 it('deduplicates and validates navigation order and favorites',()=>{const result=normalizeNavigationPrefs({order:['home','today','today','invalid'],favorites:['today','today','bad']});expect(result.order.slice(0,2)).toEqual(['home','today']);expect(result.order).toHaveLength(10);expect(new Set(result.order).size).toBe(10);expect(result.favorites).toEqual(['today']);});
 it('falls back safely for invalid stored preferences',()=>{expect(normalizeNavigationPrefs(null).order).toHaveLength(10);});
});
