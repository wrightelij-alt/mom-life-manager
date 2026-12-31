import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ReflectionPath, reflectionPrompts } from './ReflectionPath';

describe('Catholic Home central reflection path', () => {
  it('offers three distinct reflection choices with an accessible active selection', () => {
    expect(reflectionPrompts.map(p=>p.key)).toEqual(['gratitude','prayer','action']);
    const html=renderToStaticMarkup(<ReflectionPath onChoose={()=>{}}/>);
    expect((html.match(/aria-pressed=/g)||[])).toHaveLength(3);
    expect((html.match(/aria-pressed="true"/g)||[])).toHaveLength(1);
    expect(html).toContain('Today&#x27;s quiet path');
    expect(html).toContain('Reflect on this');
    expect(html).toContain('aria-live="polite"');
  });
  it('has unique prompt labels and nonempty questions', () => {
    expect(new Set(reflectionPrompts.map(p=>p.label)).size).toBe(3);
    expect(reflectionPrompts.every(p=>p.question.trim().length>10)).toBe(true);
  });
});
