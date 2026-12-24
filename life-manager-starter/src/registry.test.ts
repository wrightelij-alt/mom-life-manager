import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';
import { approvedModuleIds, releasedModuleIds, canAccessModule, visibleModules } from './registry';

describe('survey approval and release gates', () => {
  it('records reviewed survey approvals without releasing any prototype module', () => {
    expect(approvedModuleIds).toEqual(['tasks', 'groceries', 'recipes', 'prayers', 'household']);
    expect(releasedModuleIds).toEqual([]);
  });
  it('keeps all prototype modules inaccessible until individually released', () => {
    expect(visibleModules()).toEqual([]);
    for (const module of catalog) expect(canAccessModule(module.id)).toBe(false);
  });
  it('rejects unknown or unapproved module identifiers', () => {
    expect(canAccessModule('unapproved-example')).toBe(false);
    expect(approvedModuleIds).not.toContain('hospital');
    expect(approvedModuleIds).not.toContain('business');
    expect(approvedModuleIds).not.toContain('events');
  });
});
