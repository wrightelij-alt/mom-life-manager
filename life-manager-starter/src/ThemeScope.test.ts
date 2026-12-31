import {describe,it,expect} from 'vitest';
import {themeStorageKey,initialTheme} from './theme';
describe('account theme isolation',()=>{it('uses separate keys for different signed-in users',()=>{expect(themeStorageKey('first')).not.toBe(themeStorageKey('second'));});it('defaults safely without a signed-in user',()=>{expect(initialTheme()).toBe('lavender-mist');});});
