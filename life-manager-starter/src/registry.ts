import { catalog } from './catalog';

export type ModuleStatus = 'not_requested' | 'approved' | 'implemented' | 'tested' | 'released';
/** These values are intentionally empty until exact survey selections are reviewed. */
export const approvedModuleIds: readonly string[] = [];
export const releasedModuleIds: readonly string[] = [];

export function canAccessModule(id: string): boolean {
  return catalog.some(module => module.id === id) && approvedModuleIds.includes(id) && releasedModuleIds.includes(id);
}
export function visibleModules() { return catalog.filter(module => canAccessModule(module.id)); }
