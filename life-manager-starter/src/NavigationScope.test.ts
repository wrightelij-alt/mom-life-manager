import {describe,it,expect} from 'vitest';
import {navigationStorageKey,readNavigationPrefs,normalizeNavigationPrefs} from './SettingsStudio';
describe('account-scoped navigation',()=>{it('uses separate storage keys per account',()=>{expect(navigationStorageKey('user-a')).not.toBe(navigationStorageKey('user-b'));});it('does not read the legacy unscoped preferences without an account',()=>{expect(readNavigationPrefs()).toEqual(normalizeNavigationPrefs(null));});});
