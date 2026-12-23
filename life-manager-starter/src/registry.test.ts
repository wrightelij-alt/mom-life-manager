import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';
import { approvedModuleIds, releasedModuleIds, canAccessModule, visibleModules } from './registry';

describe('survey and release gates', () => {
  it('starts with no assumed approvals or releases', () => {
    expect(approvedModuleIds).toEqual([]);
    expect(releasedModuleIds).toEqual([]);
  });
  it('hides all prototype modules until explicitly approved and released', () => {
    expect(visibleModules()).toEqual([]);
    for (const module of catalog) expect(canAccessModule(module.id)).toBe(false);
  });
  it('rejects unknown module identifiers', () => {
    expect(canAccessModule('unapproved-example')).toBe(false);
  });
});
