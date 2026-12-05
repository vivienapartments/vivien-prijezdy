import { describe, expect, it } from 'vitest';
import { sediHledaniBrany } from './brana-hledani';

const host = {
  spz: '1C2 3456',
  jmeno: 'Anna Svobodová',
  apartman: 'V1',
  pozice: 2,
  stani: 1,
  telefon: '+420777111222',
};

const jedenact = {
  ...host,
  spz: '9A9 9999',
  apartman: 'V5',
  stani: 11,
  pozice: 3,
  jmeno: 'Petr',
  telefon: '+420777999000',
};

describe('hledání na bráně', () => {
  it('SPZ najde bez mezer a bez ohledu na velikost písmen', () => {
    expect(sediHledaniBrany('1c23456', host)).toBe(true);
    expect(sediHledaniBrany('1C2 3456', host)).toBe(true);
    expect(sediHledaniBrany('1c2 3456', host)).toBe(true);
  });

  it('stání 1 neukáže 11', () => {
    expect(sediHledaniBrany('1', { ...host, spz: '' })).toBe(true);
    expect(sediHledaniBrany('1', { ...jedenact, spz: '' })).toBe(false);
    expect(sediHledaniBrany('stání 1', { ...host, spz: '' })).toBe(true);
    expect(sediHledaniBrany('stání 1', { ...jedenact, spz: '' })).toBe(false);
    expect(sediHledaniBrany('stani 11', { ...jedenact, spz: '' })).toBe(true);
  });

  it('jméno a telefon hledání pořád najde', () => {
    expect(sediHledaniBrany('anna', host)).toBe(true);
    expect(sediHledaniBrany('777111222', host)).toBe(true);
    expect(sediHledaniBrany('777111222', jedenact)).toBe(false);
  });
});
