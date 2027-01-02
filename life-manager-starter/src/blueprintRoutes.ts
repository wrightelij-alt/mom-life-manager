import { livingSpecs } from './LivingSectionCatalog';
import { familySpecs } from './FamilyStudio';
import { personalSpecs } from './PersonalSectionStudio';
import { faithPages } from './FaithEnglishPage';

const special: Record<string, string> = {
  'Today Dashboard': 'home',
  'Tomorrow Dashboard': 'tomorrow-dashboard',
  'Daily Briefing': 'daily-briefing',
  'Master Calendar': 'master-calendar',
  'Task Manager': 'tasks',
  Projects: 'planning-projects',
  Goals: 'planning-goals',
  'Habit Tracker': 'planning-habits',
  Routines: 'planning-routines',
  'Prayer Intentions': 'prayer-intentions',
  'Catholic Home Dashboard': 'spiritual-home',
  'Weekly Meal Planner': 'weekly-meal-planner',
  'Recipe Book': 'recipe-book',
  'Grocery List': 'grocery-list',
  'Exercise Planner': 'exercise-planner',
  'Rule-Based Automations': 'settings-rule-based-automations',
  Settings: 'settings-settings',
  'Navigation Customization': 'settings-navigation-customization',
};

/** Maps a blueprint page name to the implemented route, or undefined when no page exists yet. */
export function blueprintRoute(name: string): string | undefined {
  const family = Object.entries(familySpecs).find(([, s]) => s.title === name);
  const personal = Object.entries(personalSpecs).find(
    ([, s]) => s.title === name,
  );
  const faith = Object.entries(faithPages).find(([, s]) => s.title === name);
  return (
    (faith ? 'faith-' + faith[0] : undefined) ||
    special[name] ||
    (family ? 'family-' + family[0] : undefined) ||
    (personal ? 'personal-' + personal[0] : undefined) ||
    livingSpecs.find((s) => s.title === name)?.id
  );
}
