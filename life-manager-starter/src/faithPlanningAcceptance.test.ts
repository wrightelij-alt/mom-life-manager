import { describe, expect, it } from 'vitest';
import { faithPlans, type FaithPlanId } from './FaithPlanningPages';

const approved: FaithPlanId[] = [
  'confession-planner', 'adoration-planner', 'catholic-family-activities',
  'homily-notes', 'retreat-planner', 'spiritual-goals', 'saints-library',
];

describe('Faith planning and personal study page configurations', () => {
  it('provides all seven distinct page configurations', () => {
    expect(Object.keys(faithPlans).sort()).toEqual([...approved].sort());
    expect(new Set(approved.map(id => faithPlans[id].view)).size).toBe(7);
    expect(new Set(approved.map(id => faithPlans[id].heading)).size).toBe(7);
  });
  it.each(approved)('%s has complete page-specific labels and progression', id => {
    const spec = faithPlans[id];
    expect(spec.heading.trim()).not.toBe('');
    expect(spec.description.trim()).not.toBe('');
    expect(spec.title.trim()).not.toBe('');
    expect(spec.notes.trim()).not.toBe('');
    expect(spec.extra.trim()).not.toBe('');
    expect(spec.date.trim()).not.toBe('');
    expect(spec.stages.length).toBeGreaterThanOrEqual(3);
    expect(new Set(spec.stages).size).toBe(spec.stages.length);
  });
  it('warns against recording sins or confessional details', () => {
    expect(faithPlans['confession-planner'].description).toMatch(/Never record sins or confessional details/);
    expect(faithPlans['confession-planner'].notes).toMatch(/not sins/);
  });
  it('does not present parish schedules or saints facts as verified', () => {
    expect(faithPlans['adoration-planner'].description).toMatch(/not automatically verified/);
    expect(faithPlans['saints-library'].description).toMatch(/verified from authoritative sources/);
  });
});
