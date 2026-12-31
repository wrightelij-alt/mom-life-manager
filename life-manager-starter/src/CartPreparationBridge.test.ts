import {describe,it,expect} from 'vitest';
import {cartCandidates} from './CartPreparationBridge';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,title:string,stage='',checked='false'):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title,stage,checked}});
describe('cart preparation',()=>{it('does not copy an item already in an active preparation tray',()=>{expect(cartCandidates([row('a','groceries','Milk'),row('b','online-grocery-ordering','milk','in cart')])).toHaveLength(0);});it('allows new unchecked items',()=>{expect(cartCandidates([row('a','groceries','Bread')]).map(r=>r.id)).toEqual(['a']);});});
