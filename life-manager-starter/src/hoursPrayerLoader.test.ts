import { describe, expect, it, vi, beforeEach } from 'vitest';

const calls = vi.hoisted(() => ({ constructorDates: [] as Date[], invocations: [] as { method: string; date: Date }[] }));
vi.mock('breviarium', () => ({
  default: class MockBreviarium {
    constructor(date: Date) { calls.constructorDates.push(date); }
    getOfficium(date: Date) { return this.result('getOfficium', date); }
    getLaudes(date: Date) { return this.result('getLaudes', date); }
    getTertia(date: Date) { return this.result('getTertia', date); }
    getSexta(date: Date) { return this.result('getSexta', date); }
    getNona(date: Date) { return this.result('getNona', date); }
    getVesperae(date: Date) { return this.result('getVesperae', date); }
    getCompletorium(date: Date) { return this.result('getCompletorium', date); }
    result(method: string, date: Date) {
      calls.invocations.push({ method, date });
      return Promise.resolve([{ id: method, himno: 'Texto de prueba' }]);
    }
  },
}));
import { loadHoursPrayer } from './hoursPrayerLoader';

beforeEach(() => { calls.constructorDates.length = 0; calls.invocations.length = 0; });

describe('Breviarium prayer loader', () => {
  it.each([
    ['Office of Readings', 'getOfficium'],
    ['Morning Prayer', 'getLaudes'],
    ['Midmorning Prayer', 'getTertia'],
    ['Midday Prayer', 'getSexta'],
    ['Midafternoon Prayer', 'getNona'],
    ['Evening Prayer', 'getVesperae'],
    ['Night Prayer', 'getCompletorium'],
  ])('calls the instance method for %s', async (hour, method) => {
    const options = await loadHoursPrayer('2026-12-30', hour);
    expect(calls.constructorDates).toHaveLength(1);
    expect(calls.invocations).toHaveLength(1);
    expect(calls.invocations[0].method).toBe(method);
    expect(calls.invocations[0].date).toEqual(calls.constructorDates[0]);
    expect(options[0].sections[0]).toEqual({ title: 'Hymn', text: 'Texto de prueba' });
  });
  it.each(['2026-02-30', '2026-13-01', '2026-00-01', 'bad-date', ''])('rejects invalid date %s', async date => {
    await expect(loadHoursPrayer(date, 'Morning Prayer')).rejects.toThrow('valid date');
    expect(calls.constructorDates).toHaveLength(0);
  });
  it('rejects unknown hours before loading the library', async () => {
    await expect(loadHoursPrayer('2026-12-30', 'Unknown')).rejects.toThrow('valid date and prayer hour');
    expect(calls.constructorDates).toHaveLength(0);
  });
  it('accepts a leap day and preserves the requested date', async () => {
    await loadHoursPrayer('2028-02-29', 'Night Prayer');
    expect(calls.constructorDates[0].getDate()).toBe(29);
    expect(calls.constructorDates[0].getMonth()).toBe(1);
  });
});
