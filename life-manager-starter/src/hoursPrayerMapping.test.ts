import { describe, expect, it } from 'vitest';
import { mapPrayerOptions } from './hoursPrayerMapping';

describe('Liturgy of the Hours data mapping', () => {
  it('maps multiple prayer options without choosing one silently', () => {
    const result = mapPrayerOptions([{ id: 'memorial', himno: 'Hymn A' }, { id: 'ferial', primer_salmo_cita: 'Ps 63' }]);
    expect(result).toHaveLength(2);
    expect(result[0].sections[0]).toEqual({ title: 'Hymn', text: 'Hymn A' });
    expect(result[1].sections[0].text).toBe('Ps 63');
  });
  it('rejects invalid or empty records', () => {
    expect(mapPrayerOptions(null)).toEqual([]);
    expect(mapPrayerOptions([{ id: 'empty' }, null])).toEqual([]);
  });
});
