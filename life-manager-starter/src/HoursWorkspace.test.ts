import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

describe('Liturgy of the Hours workspace', () => {
  it('offers all three daytime prayer hours without inventing prayer texts', () => {
    const source = readFileSync(new URL('./HoursWorkspace.tsx', import.meta.url), 'utf8');
    expect(source).toContain('Midmorning Prayer');
    expect(source).toContain('Midday Prayer');
    expect(source).toContain('Midafternoon Prayer');
    expect(source).toContain('not yet generated');
  });
});
