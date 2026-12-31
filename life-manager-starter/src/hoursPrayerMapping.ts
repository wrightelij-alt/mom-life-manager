import type { PrayerOption, PrayerSection } from './HoursPrayerReader';

type PrayerRecord = Record<string, unknown>;
const sections: Array<[string, string]> = [
  ['himno', 'Hymn'],
  ['primer_salmo_antifona', 'First Psalm Antiphon'],
  ['primer_salmo_cita', 'First Psalm Reference'],
  ['primer_salmo_texto', 'First Psalm'],
  ['segundo_salmo_antifona', 'Second Psalm Antiphon'],
  ['segundo_salmo_cita', 'Second Psalm Reference'],
  ['segundo_salmo_texto', 'Second Psalm'],
  ['tercer_salmo_antifona', 'Third Psalm Antiphon'],
  ['tercer_salmo_cita', 'Third Psalm Reference'],
  ['tercer_salmo_texto', 'Third Psalm'],
  ['lectura_biblica_titulo_a', 'First Reading Title'],
  ['lectura_biblica_cita_a', 'First Reading Reference'],
  ['lectura_biblica_texto_a', 'First Reading'],
  ['lectura_patristica_titulo_a', 'Second Reading Title'],
  ['lectura_patristica_cita_a', 'Second Reading Reference'],
  ['lectura_patristica_texto_a', 'Second Reading'],
  ['lectura_biblica_cita', 'Scripture Reference'],
  ['lectura_biblica', 'Scripture Reading'],
  ['lectura_biblica_texto', 'Scripture Reading'],
  ['responsorios', 'Responsory'],
  ['responsorio', 'Responsory'],
  ['responsorio1', 'First Responsory'],
  ['responsorio2_a', 'Second Responsory'],
  ['responsorio3_a', 'Third Responsory'],
  ['responsorio_pascua', 'Easter Responsory'],
  ['cantico_evangelico_antifona', 'Gospel Canticle Antiphon'],
  ['preces_intro', 'Intercessions Introduction'],
  ['preces_respuesta', 'Intercessions Response'],
  ['preces_contenido', 'Intercessions'],
  ['invitacion_padrenuestro', 'Lord’s Prayer Introduction'],
  ['antifona_triduo', 'Triduum Antiphon'],
  ['antifona_inalbis', 'Easter Antiphon'],
  ['oracion_final', 'Closing Prayer'],
  ['final', 'Closing Prayer'],
];

/** Convert structured Spanish prayer data into plain-text sections; never inject HTML. */
export function mapPrayerOptions(input: unknown): PrayerOption[] {
  const records = Array.isArray(input) ? input : input && typeof input === 'object' ? [input] : [];
  return records.filter((item): item is PrayerRecord => Boolean(item) && typeof item === 'object' && !Array.isArray(item)).map((record, index) => {
    const mapped: PrayerSection[] = sections.flatMap(([field, title]) => {
      const value = record[field];
      const text = typeof value === 'string' ? value : Array.isArray(value) && value.every(item => typeof item === 'string') ? value.join('\n') : '';
      return text.trim() ? [{ title, text }] : [];
    });
    const id = typeof record.id === 'string' ? record.id : typeof record.idd === 'number' ? String(record.idd) : String(index);
    return { id, title: typeof record.id === 'string' ? record.id.replace(/_/g, ' ') : 'Prayer option ' + (index + 1), sections: mapped };
  }).filter(option => option.sections.length > 0);
}
