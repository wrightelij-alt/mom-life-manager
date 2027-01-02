import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { blueprintSections } from './navigationBlueprint';
import { blueprintRoute } from './blueprintRoutes';
import { SectionDirectory } from './SectionDirectory';
import { catalog } from './catalog';
import { canAccessModule } from './registry';
import {
  isPageReleased,
  isSectionReleased,
  releasedSectionIds,
  sectionForPage,
} from './release';

const personalSections = [
  'today',
  'planning',
  'family',
  'faith',
  'kitchen',
  'home',
  'wellness',
  'personal',
  'settings',
];

describe('explicit section release list', () => {
  it('releases the nine personal sections and keeps DPC closed', () => {
    expect(releasedSectionIds).toEqual(personalSections);
    expect(isSectionReleased('dpc')).toBe(false);
    expect(isPageReleased('section-dpc')).toBe(false);
    for (const id of personalSections) {
      expect(isPageReleased('section-' + id)).toBe(true);
    }
  });

  it('releases every implemented page in each released section', () => {
    for (const section of blueprintSections.filter((s) =>
      isSectionReleased(s.id),
    )) {
      expect(section.pages.length, section.id).toBeGreaterThan(0);
      for (const name of section.pages) {
        const route = blueprintRoute(name);
        expect(route, `${section.id}: ${name}`).toBeTruthy();
        expect(isPageReleased(route!), `${section.id}: ${name}`).toBe(true);
        expect(sectionForPage(route!), `${section.id}: ${name}`).toBe(
          section.id,
        );
      }
    }
  });

  it('keeps every DPC page closed', () => {
    const dpc = blueprintSections.find((s) => s.id === 'dpc')!;
    expect(dpc.pages).toHaveLength(18);
    for (const name of dpc.pages) {
      const route = blueprintRoute(name);
      expect(route).toBeUndefined();
      if (route) expect(isPageReleased(route)).toBe(false);
    }
  });

  it('keeps module pages closed except Tasks', () => {
    expect(canAccessModule('tasks')).toBe(true);
    expect(isPageReleased('tasks')).toBe(true);
    for (const module of catalog.filter((m) => m.id !== 'tasks')) {
      expect(isPageReleased(module.id), module.id).toBe(false);
    }
    for (const id of ['notes', 'events', 'business', 'hospital']) {
      expect(isPageReleased(id), id).toBe(false);
    }
  });

  it('classifies helper faith and home routes and rejects unknown routes', () => {
    expect(isPageReleased('spiritual-home')).toBe(true);
    expect(isPageReleased('prayer-intentions')).toBe(true);
    expect(isPageReleased('household-chores')).toBe(true);
    expect(sectionForPage('household-chores')).toBe('home');
    expect(sectionForPage('spiritual-home')).toBe('faith');
    expect(isPageReleased('home')).toBe(true);
    expect(isPageReleased('not-a-page')).toBe(false);
    expect(isPageReleased('section-not-real')).toBe(false);
    expect(sectionForPage('not-a-page')).toBeUndefined();
  });
});

describe('section directory release states', () => {
  it('offers open-page buttons for every page in each released section', () => {
    for (const section of blueprintSections.filter((s) =>
      isSectionReleased(s.id),
    )) {
      const html = renderToStaticMarkup(
        <SectionDirectory sectionId={section.id} onNavigate={() => {}} />,
      );
      expect((html.match(/Open page/g) || []).length, section.id).toBe(
        section.pages.length,
      );
      expect(html, section.id).not.toContain('Coming later');
      expect(html, section.id).not.toContain('development preview');
      expect(html, section.id).toContain('Available');
    }
  });

  it('keeps DPC pages visible as coming later without open buttons', () => {
    const html = renderToStaticMarkup(
      <SectionDirectory sectionId="dpc" onNavigate={() => {}} />,
    );
    expect((html.match(/Coming later/g) || []).length).toBe(18);
    expect(html).not.toContain('Open page');
  });
});
