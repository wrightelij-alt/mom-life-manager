import { describe, expect, it } from 'vitest';
import { mapPrayerOptions } from './hoursPrayerMapping';

describe('Liturgy of the Hours data mapping', () => {
  it('preserves multiple memorial and ferial options', () => {
    const result = mapPrayerOptions([{ id: 'memorial', himno: 'Hymn A' }, { id: 'ferial', primer_salmo_cita: 'Ps 63' }]);
    expect(result).toHaveLength(2);
    expect(result[0].sections[0]).toEqual({ title: 'Hymn', text: 'Hymn A' });
    expect(result[1].sections[0].text).toBe('Ps 63');
  });
  it('maps Office of Readings long readings and responsories', () => {
    const [option] = mapPrayerOptions({ id: 'office', lectura_biblica_texto_a: 'Primera lectura', lectura_patristica_texto_a: 'Segunda lectura', responsorio1: ['V. Uno', 'R. Dos'] });
    expect(option.sections).toContainEqual({ title: 'First Reading', text: 'Primera lectura' });
    expect(option.sections).toContainEqual({ title: 'Second Reading', text: 'Segunda lectura' });
    expect(option.sections).toContainEqual({ title: 'First Responsory', text: 'V. Uno\nR. Dos' });
  });
  it('maps intercessions and gospel canticle from Morning or Evening Prayer', () => {
    const [option] = mapPrayerOptions([{ id: 'laudes', cantico_evangelico_antifona: 'Antífona', preces_contenido: ['Petición uno', 'Petición dos'], invitacion_padrenuestro: 'Padre nuestro' }]);
    expect(option.sections).toContainEqual({ title: 'Intercessions', text: 'Petición uno\nPetición dos' });
    expect(option.sections).toContainEqual({ title: 'Gospel Canticle Antiphon', text: 'Antífona' });
  });
  it('maps Night Prayer numeric identifier and closing prayer', () => {
    const [option] = mapPrayerOptions({ idd: 4, lectura_biblica_texto: 'Lectura', responsorio: ['R. Amén'], final: 'Oración' });
    expect(option.id).toBe('4');
    expect(option.sections).toContainEqual({ title: 'Closing Prayer', text: 'Oración' });
  });
  it('rejects empty records and arrays containing non-text values', () => {
    expect(mapPrayerOptions(null)).toEqual([]);
    expect(mapPrayerOptions([{ id: 'empty' }, null, { responsorios: [1, 'text'] }])).toEqual([]);
  });
  it('retains literal markup as text for the reader to render safely', () => {
    expect(mapPrayerOptions({ himno: '<script>alert(1)</script>' })[0].sections[0].text).toBe('<script>alert(1)</script>');
  });
});
