import { describe, expect, it } from 'vitest';
import {
  htmlRadekRecenze,
  odkazRecenze,
  radekRecenzePlain,
  sRecenziNaKonci,
  textRecenze,
} from './recenze-odkaz';

describe('recenze-odkaz', () => {
  it('cs vede na /cs/recenze', () => {
    expect(odkazRecenze('cs')).toBe('https://www.vivienapartments.cz/cs/recenze');
    expect(textRecenze('cs')).toBe('Co píší hosté, kteří u nás bydleli');
  });

  it('en a de mají vlastní locale', () => {
    expect(odkazRecenze('en')).toContain('/en/recenze');
    expect(odkazRecenze('de')).toContain('/de/recenze');
    expect(odkazRecenze('pl')).toContain('/en/recenze');
  });

  it('připojí recenzi na konec', () => {
    const t = sRecenziNaKonci('Dobrý den.', 'cs');
    expect(t).toContain('Dobrý den.');
    expect(t).toContain('Co píší hosté, kteří u nás bydleli');
    expect(t).toContain('https://www.vivienapartments.cz/cs/recenze');
  });

  it('HTML má odkaz se schváleným textem', () => {
    const html = htmlRadekRecenze('cs');
    expect(html).toContain('href="https://www.vivienapartments.cz/cs/recenze"');
    expect(html).toContain('Co píší hosté, kteří u nás bydleli');
  });

  it('plain řádek', () => {
    expect(radekRecenzePlain('cs').split('\n')).toHaveLength(2);
  });

  it('tip má text u nich', () => {
    expect(textRecenze('cs', 'tip')).toBe('Co píšou hosté, kteří u nich bydleli');
    expect(textRecenze('de', 'tip')).toBe('Was Gäste über ihren Aufenthalt bei uns schreiben');
    const t = sRecenziNaKonci('Ahoj.', 'cs', 'tip');
    expect(t).toContain('u nich bydleli');
    expect(t).not.toContain('u nás bydleli');
  });
});
