import {describe,expect,it} from 'vitest';
import {mercyPhases} from './DivineMercyChaplet';
describe('Divine Mercy stages',()=>{it('has an opening, five distinct decades and closing',()=>{expect(mercyPhases).toHaveLength(7);expect(mercyPhases[0]).toBe('Opening prayers');expect(mercyPhases[6]).toBe('Closing prayers');expect(new Set(mercyPhases).size).toBe(7);});});
