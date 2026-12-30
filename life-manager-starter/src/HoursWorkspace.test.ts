import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
describe('Liturgy of the Hours workspace', () => {
  it('offers all seven prayer hours with date-specific Spanish reader and English fallback', () => {
    const source = readFileSync(new URL('./HoursWorkspace.tsx', import.meta.url), 'utf8');
    for(const name of ['Office of Readings','Morning Prayer','Midmorning Prayer','Midday Prayer','Midafternoon Prayer','Evening Prayer','Night Prayer'])expect(source).toContain(name);
    expect(source).toContain('loadHoursPrayer(date, selected)');
    expect(source).toContain('<HoursPrayerReader');
    expect(source).toContain('language="Spanish"');
    expect(source).toContain('Complete English-language texts are not included');
    expect(source).toContain('aria-pressed={selected === item.id}');
  });
});
