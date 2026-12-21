import { describe, expect, it } from 'vitest';
import { GUIDE_LANGS } from './types';
import { novinkaTexty } from './poptavka-vysledek-texty';

describe('novinka River Dream', () => {
  it('má češtinu beze změny', () => {
    expect(novinkaTexty('cs')).toEqual({
      radek1: 'Nově máme apartmán na nejlepší adrese v ČB.',
      radek2: 'River Dream je přímo u řeky.',
      stitek: 'Novinka',
    });
  });

  it('ukrajinsky mluví o jednom apartmánu', () => {
    expect(novinkaTexty('uk').radek1).toBe(
      'Тепер у нас є апартамент за найкращою адресою в Чеських Будейовицях.',
    );
  });

  it('má všechny jazyky poptávky', () => {
    for (const lang of GUIDE_LANGS) {
      const t = novinkaTexty(lang);
      expect(t.radek1.length).toBeGreaterThan(0);
      expect(t.radek2.length).toBeGreaterThan(0);
      expect(t.stitek.length).toBeGreaterThan(0);
      expect(t.radek2).toContain('River Dream');
    }
  });
});
