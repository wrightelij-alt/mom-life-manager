import { describe, expect, it } from 'vitest';
import Breviarium from 'breviarium';
import { mapPrayerOptions } from './hoursPrayerMapping';

/** Exercises the installed Breviarium dataset, not a mocked implementation. */
describe('Breviarium bundled dataset smoke tests', () => {
  const hours = [
    ['getOfficium', 'Office of Readings'],
    ['getLaudes', 'Morning Prayer'],
    ['getTertia', 'Midmorning Prayer'],
    ['getSexta', 'Midday Prayer'],
    ['getNona', 'Midafternoon Prayer'],
    ['getVesperae', 'Evening Prayer'],
    ['getCompletorium', 'Night Prayer'],
  ] as const;
  it.each(hours)('%s returns readable prayer text for a known date (%s)', async (method) => {
    const date = new Date(2026, 11, 25, 12);
    const prayers = new Breviarium(date);
    const raw = await prayers[method](date);
    const options = mapPrayerOptions(raw);
    expect(options.length).toBeGreaterThan(0);
    expect(options.some(option => option.sections.some(section => section.text.trim().length > 0))).toBe(true);
  });
  it('keeps date-specific Morning Prayer distinct across consecutive days', async () => {
    const first = new Date(2026, 11, 24, 12);
    const second = new Date(2026, 11, 25, 12);
    const prayers = new Breviarium(first);
    const before = mapPrayerOptions(await prayers.getLaudes(first));
    const after = mapPrayerOptions(await prayers.getLaudes(second));
    expect(before.length).toBeGreaterThan(0);
    expect(after.length).toBeGreaterThan(0);
    expect(before).not.toEqual(after);
  });
});
