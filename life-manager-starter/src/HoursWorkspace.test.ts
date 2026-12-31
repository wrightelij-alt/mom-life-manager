import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
describe('Liturgy of the Hours workspace',()=>{
 it('offers seven hours and links to licensed English text instead of displaying Spanish',()=>{
  const source=readFileSync(new URL('./HoursWorkspace.tsx',import.meta.url),'utf8');
  for(const name of ['Office of Readings','Morning Prayer','Midmorning Prayer','Midday Prayer','Midafternoon Prayer','Evening Prayer','Night Prayer'])expect(source).toContain(name);
  expect(source).toContain('ibreviary.com/m2/breviario.php?lang=en');
  expect(source).toContain('divineoffice.org');
  expect(source).not.toContain('loadHoursPrayer(');
  expect(source).not.toContain('<HoursPrayerReader');
  expect(source).toContain('aria-pressed={selected===item.id}');
 });
});
