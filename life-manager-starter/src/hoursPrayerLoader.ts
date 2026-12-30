import { mapPrayerOptions } from './hoursPrayerMapping';

const methods: Record<string, string> = {
  'Office of Readings': 'getOfficium',
  'Morning Prayer': 'getLaudes',
  'Midmorning Prayer': 'getTertia',
  'Midday Prayer': 'getSexta',
  'Midafternoon Prayer': 'getNona',
  'Evening Prayer': 'getVesperae',
  'Night Prayer': 'getCompletorium',
};

export async function loadHoursPrayer(date: string, hour: string) {
  const method = methods[hour];
  if (!method || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Select a valid date and prayer hour.');
  const selectedDate = new Date(date + 'T12:00:00');
  if (Number.isNaN(selectedDate.getTime()) || [selectedDate.getFullYear(), String(selectedDate.getMonth() + 1).padStart(2, '0'), String(selectedDate.getDate()).padStart(2, '0')].join('-') !== date) throw new Error('Select a valid date.');
  const library: unknown = await import('breviarium');
  const api = library as Record<string, unknown>;
  const candidate = api[method] ?? (api.default && typeof api.default === 'object' ? (api.default as Record<string, unknown>)[method] : undefined);
  if (typeof candidate !== 'function') throw new Error('The prayer library does not support this hour.');
  const data: unknown = await (candidate as (date: Date) => Promise<unknown> | unknown)(selectedDate);
  const options = mapPrayerOptions(data);
  if (!options.length) throw new Error('No readable prayer text is available for this selection.');
  return options;
}
