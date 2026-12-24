import {describe,it,expect} from 'vitest';
import {clampNavPosition,movedEnough} from './navGeometry';
describe('floating navigation geometry',()=>{
 it('starts at requested offset',()=>expect(clampNavPosition({left:24,top:24},1200,800)).toEqual({left:24,top:24}));
 it('clamps negative coordinates',()=>expect(clampNavPosition({left:-50,top:-90},1200,800)).toEqual({left:0,top:0}));
 it('clamps beyond viewport',()=>expect(clampNavPosition({left:2000,top:1000},320,640)).toEqual({left:264,top:584}));
 it('handles a viewport smaller than the orb',()=>expect(clampNavPosition({left:20,top:20},40,40)).toEqual({left:0,top:0}));
 it('rejects invalid dimensions',()=>expect(()=>clampNavPosition({left:0,top:0},Number.NaN,600)).toThrow());
 it('ignores tiny pointer jitter',()=>expect(movedEnough(0,0,2,2)).toBe(false));
 it('recognizes a drag',()=>expect(movedEnough(0,0,6,0)).toBe(true));
});
