import { Romcal } from 'romcal';
import { UnitedStates_En } from '@romcal/calendar.united-states';

export type LiturgicalDay = { name: string; rank: string; seasons: string[]; colors: string[]; holyDay: boolean };
export type LiturgicalYear = Record<string, LiturgicalDay[]>;
const cache = new Map<number, Promise<LiturgicalYear>>();

export function loadLiturgicalYear(year: number): Promise<LiturgicalYear> {
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return Promise.reject(new Error('Choose a year between 1900 and 2100.'));
  const existing = cache.get(year);
  if (existing) return existing;
  const promise: Promise<LiturgicalYear> = new Romcal({ localizedCalendar: UnitedStates_En }).generateCalendar(year).then(calendar => {
    const result: LiturgicalYear = {};
    for (const [date, entries] of Object.entries(calendar)) {
      result[date] = entries.map(entry => ({
        name: entry.name,
        rank: entry.rank ?? '',
        seasons: entry.seasons ?? [],
        colors: entry.colors ?? [],
        holyDay: Boolean(entry.isHolyDayOfObligation),
      }));
    }
    return result;
  });
  cache.set(year, promise);
  promise.catch(() => { if (cache.get(year) === promise) cache.delete(year); });
  return promise;
}
