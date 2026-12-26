import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';
import {
  approvedModuleIds,
  releasedModuleIds,
  canAccessModule,
  visibleModules,
} from './registry';

describe('survey approval and release gates', () => {
  it('preserves the approved module list', () => {
    expect(approvedModuleIds).toEqual([
      'tasks',
      'groceries',
      'recipes',
      'prayers',
      'household',
    ]);
  });

  it('previews only Tasks in development', () => {
    if (import.meta.env.DEV) {
      expect(releasedModuleIds).toEqual(['tasks']);
      expect(visibleModules().map(module => module.id)).toEqual(['tasks']);
    } else {
      expect(releasedModuleIds).toEqual([]);
      expect(visibleModules()).toEqual([]);
    }
  });

  it('never exposes unapproved modules', () => {
    for (const module of catalog) {
      if (!approvedModuleIds.includes(module.id)) {
        expect(canAccessModule(module.id)).toBe(false);
      }
    }
  });

  it('rejects unknown modules', () => {
    expect(canAccessModule('unapproved-example')).toBe(false);
    expect(canAccessModule('hospital')).toBe(false);
    expect(canAccessModule('business')).toBe(false);
    expect(canAccessModule('events')).toBe(false);
  });
});