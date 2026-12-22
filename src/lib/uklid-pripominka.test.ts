import { describe, expect, it } from 'vitest';
import { prazdnaRezervace } from './store';
import { textRanoUklid, type UklidKarta } from './uklid-den';
import {
  dalsiOknoPripominky,
  jeDenPripominkyUklidu,
  maPripominkuUklidu,
  oznacPripominkuUklidu,
  textPripominkyHotovo,
  UKLID_PRIPOMINKA_TEXT,
  vratPripominkuUklidu,
} from './uklid-pripominka';

function karta(cast: Partial<UklidKarta> & { apartman: string; rezervace: string }): UklidKarta {
  return {
    poradi: 0,
    poradiStitek: 'Uklidit první',
    odjezdText: 'kolem 10:00',
    dalsiText: 'dnes nikdo nepřijede',
    poznamka: null,
    uklizeno: false,
    uklizenoKdy: null,
    uklizenoText: null,
    muzeUklidit: true,
    dalsiRezervace: null,
    emailHostovi: { stav: 'skryt', odeslanoText: null },
    pripominka: false,
    pripominkaHotovo: false,
    pripominkaKdy: null,
    pripominkaText: null,
    ...cast,
  };
}

describe('uklid pripominka', () => {
  it('vyskočí v pondělí a ve čtvrtek', () => {
    expect(jeDenPripominkyUklidu('2026-12-21')).toBe(true);
    expect(jeDenPripominkyUklidu('2026-12-24')).toBe(true);
    expect(jeDenPripominkyUklidu('2026-12-22')).toBe(false);
    expect(jeDenPripominkyUklidu('2026-12-23')).toBe(false);
    expect(jeDenPripominkyUklidu('2026-12-25')).toBe(false);
    expect(jeDenPripominkyUklidu('2026-12-26')).toBe(false);
    expect(jeDenPripominkyUklidu('2026-12-27')).toBe(false);
  });

  it('text je ten vybraný', () => {
    expect(UKLID_PRIPOMINKA_TEXT).toBe('Použijte čističku vzduchu. Doplňte mýdlo a šampon.');
  });

  it('když v pondělí nebo ve čtvrtek host ještě bydlí, připomínka jde na konec pobytu', () => {
    expect(maPripominkuUklidu('2026-12-22', '2026-12-20', '2026-12-22')).toBe(true);
    expect(maPripominkuUklidu('2026-12-23', '2026-12-21', '2026-12-23')).toBe(true);
    expect(maPripominkuUklidu('2026-12-25', '2026-12-23', '2026-12-25')).toBe(true);
    expect(maPripominkuUklidu('2026-12-26', '2026-12-24', '2026-12-26')).toBe(true);
    expect(maPripominkuUklidu('2026-12-27', '2026-12-24', '2026-12-27')).toBe(true);
    expect(maPripominkuUklidu('2026-12-20', '2026-12-19', '2026-12-20')).toBe(false);
    expect(maPripominkuUklidu('2026-12-26', '2026-12-25', '2026-12-26')).toBe(false);
    expect(maPripominkuUklidu('2026-12-21', '2026-12-19', '2026-12-21')).toBe(true);
  });

  it('Uděláno se uloží a jde vrátit', () => {
    const zaklad = {
      ...prazdnaRezervace('1', '2026-12-21T08:00:00.000Z'),
      apartman: 'V2' as const,
      prijezd: '2026-12-19',
      odjezd: '2026-12-21',
    };
    const hotovo = oznacPripominkuUklidu(zaklad, 'nikol', new Date('2026-12-21T13:20:00.000Z'));
    expect(hotovo.pripominkaUkliduKdo).toBe('nikol');
    expect(hotovo.pripominkaUkliduKdy).toBe('2026-12-21T13:20:00.000Z');
    expect(hotovo.historie.at(-1)?.co).toBe('Čistička, mýdlo a šampon označila Nikol');
    expect(textPripominkyHotovo(hotovo.pripominkaUkliduKdy || '', 'nikol')).toBe(
      'Čistička, mýdlo a šampon ✓ 14:20 · Nikol',
    );
    const zMilusky = oznacPripominkuUklidu(zaklad, 'pravoslav', new Date('2026-12-21T13:20:00.000Z'));
    expect(zMilusky.pripominkaUkliduKdo).toBe('miluska');
    const zpet = vratPripominkuUklidu(hotovo, new Date('2026-12-21T14:00:00.000Z'));
    expect(zpet.pripominkaUkliduKdy).toBeNull();
    expect(zpet.pripominkaUkliduKdo).toBeNull();
    expect(zpet.historie.at(-1)?.co).toBe('Čistička, mýdlo a šampon vráceno');
  });

  it('okno je jen pro Dnes a jen dokud není Uděláno', () => {
    const karty = [
      karta({ apartman: 'V2', rezervace: '2', pripominka: true }),
      karta({ apartman: 'V5', rezervace: '5', pripominka: true, pripominkaHotovo: true }),
    ];
    expect(dalsiOknoPripominky('dnes', karty)?.apartman).toBe('V2');
    expect(dalsiOknoPripominky('zitra', karty)).toBeNull();
    expect(dalsiOknoPripominky('pozitri', karty)).toBeNull();
    expect(dalsiOknoPripominky('dnes', karty, ['2'])).toBeNull();
  });

  it('ranní push v den připomínky doplní čističku a mýdlo', () => {
    expect(
      textRanoUklid([
        karta({ apartman: 'V2', rezervace: '2', pripominka: true }),
        karta({ apartman: 'V4', rezervace: '4', pripominka: true }),
      ]),
    ).toBe('Dnes uklidit: V2, V4 · čistička a mýdlo');
    expect(
      textRanoUklid([
        karta({ apartman: 'V2', rezervace: '2', pripominka: true, pripominkaHotovo: true }),
        karta({ apartman: 'V4', rezervace: '4' }),
      ]),
    ).toBe('Dnes uklidit: V2, V4');
  });
});
