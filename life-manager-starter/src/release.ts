import { blueprintSections } from './navigationBlueprint';
import { blueprintRoute } from './blueprintRoutes';
import { canAccessModule } from './registry';
import { catalog } from './catalog';

/**
 * Sections that signed-in users can open in every build.
 * The list is closed by default: add a section only after its pages pass
 * feature and security acceptance. DPC stays out until its own gate opens.
 */
export const releasedSectionIds: readonly string[] = [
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

/** Helper routes that exist inside a section but are not blueprint page names. */
const extraSectionRoutes: Record<string, string> = {
  'spiritual-home': 'faith',
  'prayer-intentions': 'faith',
  'household-chores': 'home',
};

const routesBySection = new Map<string, Set<string>>();
for (const section of blueprintSections) {
  const routes = new Set<string>();
  for (const name of section.pages) {
    const route = blueprintRoute(name);
    if (route) routes.add(route);
  }
  routesBySection.set(section.id, routes);
}

export function isSectionReleased(sectionId: string): boolean {
  return releasedSectionIds.includes(sectionId);
}

/** Returns the blueprint section that owns a page route, if any. */
export function sectionForPage(page: string): string | undefined {
  if (page === 'home') return 'today';
  if (page.startsWith('section-')) {
    const sectionId = page.slice(8);
    return blueprintSections.some((s) => s.id === sectionId)
      ? sectionId
      : undefined;
  }
  if (extraSectionRoutes[page]) return extraSectionRoutes[page];
  for (const [sectionId, routes] of routesBySection) {
    if (routes.has(page)) return sectionId;
  }
  return undefined;
}

/** True only for Today, released modules, released section directories and pages in released sections. */
export function isPageReleased(page: string): boolean {
  if (page === 'home') return true;
  if (page.startsWith('section-')) return isSectionReleased(page.slice(8));
  if (catalog.some((module) => module.id === page)) {
    return canAccessModule(page);
  }
  const sectionId = sectionForPage(page);
  return sectionId ? isSectionReleased(sectionId) : false;
}
