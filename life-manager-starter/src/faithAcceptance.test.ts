import { describe, expect, it } from 'vitest';
import { previewPages } from './sectionNavigation';
import { loadLiturgicalYear } from './romcalCalendar';

const approvedFaithPages = [
  'spiritual-home', 'prayer-dashboard', 'daily-mass-readings', 'liturgy-of-the-hours',
  'liturgical-calendar', 'rosary-companion', 'divine-mercy-chaplet', 'prayer-intentions',
  'spiritual-journal', 'confession-planner', 'adoration-planner',
  'catholic-family-activities', 'homily-notes', 'retreat-planner',
  'spiritual-goals', 'saints-library',
];

describe('Faith section acceptance baseline', () => {
  it('exposes all 16 approved Faith pages exactly once', () => {
    const actual = previewPages.filter(page => page.section === 'faith');
    expect(actual).toHaveLength(16);
    expect(actual.map(page => page.id).sort()).toEqual([...approvedFaithPages].sort());
    expect(new Set(actual.map(page => page.id)).size).toBe(16);
    expect(actual.every(page => page.label.trim().length > 0)).toBe(true);
  });

  it('generates regional observances across liturgical year boundaries', async () => {
    const calendar2026 = await loadLiturgicalYear(2026);
    const calendar2027 = await loadLiturgicalYear(2027);
    expect(calendar2026['2026-12-25']?.some(item => item.rank === 'SOLEMNITY')).toBe(true);
    expect(calendar2027['2027-01-01']?.length).toBeGreaterThan(0);
  });
});
