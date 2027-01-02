import {describe,it,expect} from 'vitest';
import {promotableIdeas} from './RecipeIdeaPromotion';
import type {StoredRecord} from './recordsRepository';
const row=(id:string,moduleId:string,title:string,stage=''):StoredRecord=>({id,moduleId,workspaceId:'personal',values:{title,stage}});
describe('recipe idea promotion',()=>{it('offers tried ideas not already in Recipe Book',()=>{const result=promotableIdeas([row('a','recipe-ideas','Soup','tried'),row('b','recipe-ideas','Pie','inspired'),row('c','recipes','soup')]);expect(result).toHaveLength(0);});});
