import { describe, expect, it } from 'vitest';
import { loadLiturgicalYear } from './romcalCalendar';

describe('United States liturgical calendar', () => {
  it('identifies Christmas 2026 with verified rank, season and color', async () => {
    const calendar = await loadLiturgicalYear(2026);
    const christmas = calendar['2026-12-25'];
    expect(christmas).toBeDefined();
    expect(christmas.some(item => item.name.includes('Nativity of the Lord') && item.rank === 'SOLEMNITY' && item.colors.includes('WHITE') && item.seasons.includes('CHRISTMAS_TIME'))).toBe(true);
  });

  it('reuses the same annual calendar request', () => {
    expect(loadLiturgicalYear(2026)).toBe(loadLiturgicalYear(2026));
  });

  it('rejects years outside the supported range', async () => {
    await expect(loadLiturgicalYear(1800)).rejects.toThrow();
    await expect(loadLiturgicalYear(2200)).rejects.toThrow();
  });
});
