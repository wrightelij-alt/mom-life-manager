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
  ['lectura_biblica_cita', 'Scripture Reference'],
  ['lectura_biblica', 'Scripture Reading'],
  ['lectura_biblica_texto', 'Scripture Reading'],
  ['oracion_final', 'Closing Prayer'],
  ['final', 'Closing Prayer'],
];

/** Convert trusted structured data to plain text without HTML injection. */
export function mapPrayerOptions(input: unknown): PrayerOption[] {
  const records = Array.isArray(input) ? input : input && typeof input === 'object' ? [input] : [];
  return records.filter((item): item is PrayerRecord => Boolean(item) && typeof item === 'object' && !Array.isArray(item)).map((record, index) => {
    const mapped: PrayerSection[] = sections.flatMap(([field, title]) => {
      const value = record[field];
      return typeof value === 'string' && value.trim() ? [{ title, text: value }] : [];
    });
    return { id: String(record.id ?? index), title: typeof record.id === 'string' ? record.id.replace(/_/g, ' ') : 'Prayer option ' + (index + 1), sections: mapped };
  }).filter(option => option.sections.length > 0);
}
