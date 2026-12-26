import {catalog} from './catalog';
export type ModuleStatus='not_requested'|'approved'|'implemented'|'tested'|'released';
/** Survey approval is separate from implementation and release. These IDs correspond to catalog capabilities, not automatically to all page selections. */
export const approvedModuleIds:readonly string[]=['tasks','groceries','recipes','prayers','household'];
/** No generic prototype record pages are released until individual feature acceptance and security tests pass. */
export const releasedModuleIds:readonly string[] = import.meta.env.DEV
  ? ['tasks']
  : [];
export function canAccessModule(id:string):boolean {return catalog.some(module=>module.id===id)&&approvedModuleIds.includes(id)&&releasedModuleIds.includes(id);}
export function visibleModules(){return catalog.filter(module=>canAccessModule(module.id));}
