import { mapPrayerOptions } from './hoursPrayerMapping';

const methods = {
  'Office of Readings': 'getOfficium',
  'Morning Prayer': 'getLaudes',
  'Midmorning Prayer': 'getTertia',
  'Midday Prayer': 'getSexta',
  'Midafternoon Prayer': 'getNona',
  'Evening Prayer': 'getVesperae',
  'Night Prayer': 'getCompletorium',
} as const;

export async function loadHoursPrayer(date: string, hour: string) {
  if (!Object.prototype.hasOwnProperty.call(methods, hour) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Select a valid date and prayer hour.');
  }
  const selectedDate = new Date(date + 'T12:00:00');
  if (Number.isNaN(selectedDate.getTime()) || [selectedDate.getFullYear(), String(selectedDate.getMonth() + 1).padStart(2, '0'), String(selectedDate.getDate()).padStart(2, '0')].join('-') !== date) {
    throw new Error('Select a valid date.');
  }
  const { default: Breviarium } = await import('breviarium');
  const prayers = new Breviarium(selectedDate);
  const method = methods[hour as keyof typeof methods];
  const data = await prayers[method](selectedDate);
  const options = mapPrayerOptions(data);
  if (!options.length) throw new Error('No readable prayer text is available for this selection.');
  return options;
}
