import { describe, expect, it } from 'vitest';
import {
  denVzniku,
  hosteNove,
  jeBudouciPrijezd,
  jeVOkneNovych,
  uzPoslanaZprava,
  type HostNovy,
} from './nove-rezervace';

const DNES = '2026-12-20';

function host(patch: Partial<HostNovy> = {}): HostNovy {
  return {
    rezervace: '1',
    jmeno: 'Host',
    apartman: 'V1',
    prijezd: '2026-12-29',
    odjezd: '2026-12-31',
    stav: 'bez_checkinu',
    vytvoreno: DNES,
    historie: [],
    ...patch,
  };
}

describe('nové rezervace', () => {
  it('bere dnešek i šest dní zpět', () => {
    expect(jeVOkneNovych('2026-12-20', DNES)).toBe(true);
    expect(jeVOkneNovych('2026-12-14', DNES)).toBe(true);
    expect(jeVOkneNovych('2026-12-13', DNES)).toBe(false);
  });

  it('nechá kartu, dokud z ní neodešla zpráva', () => {
    const list = hosteNove(
      [
        host({ rezervace: 'a', vytvoreno: '2026-12-20' }),
        host({
          rezervace: 'b',
          vytvoreno: '2026-12-18',
          historie: [{ co: 'WhatsApp: Vyplňte check-in' }],
        }),
        host({ rezervace: 'c', vytvoreno: '2026-12-10' }),
        host({ rezervace: 'd', vytvoreno: '2026-12-19', stav: 'zruseno' }),
        host({
          rezervace: 'e',
          vytvoreno: '2026-12-19',
          historie: [{ co: 'Průvodce odeslán' }],
        }),
      ],
      DNES,
    );
    expect(list.map((h) => h.rezervace)).toEqual(['a', 'e']);
  });

  it('vynechá příjezd, který už byl', () => {
    expect(jeBudouciPrijezd('2026-12-20', DNES)).toBe(true);
    expect(jeBudouciPrijezd('2026-12-21', DNES)).toBe(true);
    expect(jeBudouciPrijezd('2026-12-19', DNES)).toBe(false);
    const list = hosteNove(
      [
        host({ rezervace: 'dnes', prijezd: '2026-12-20', odjezd: '2026-12-22' }),
        host({ rezervace: 'vcera', prijezd: '2026-12-19', odjezd: '2026-12-21' }),
        host({ rezervace: 'skoncil', prijezd: '2026-12-16', odjezd: '2026-12-18' }),
      ],
      DNES,
    );
    expect(list.map((h) => h.rezervace)).toEqual(['dnes']);
  });

  it('automatický průvodce ani e-mail od úklidu kartu nesundá', () => {
    expect(uzPoslanaZprava([{ co: 'Průvodce odeslán' }])).toBe(false);
    expect(uzPoslanaZprava([{ co: 'E-mailem: Apartmán je připravený (Miluška)' }])).toBe(false);
    expect(uzPoslanaZprava([{ co: 'SMS: Vyplňte check-in' }])).toBe(true);
    expect(uzPoslanaZprava([{ co: 'E-mailem: Vyplňte check-in' }])).toBe(true);
  });

  it('odeslané Vše připraveno kartu z Nových sundá', () => {
    expect(uzPoslanaZprava([{ co: 'Shrnutí odesláno · WhatsApp' }])).toBe(true);
    expect(uzPoslanaZprava([{ co: 'Shrnutí odesláno · SMS' }])).toBe(true);
    expect(uzPoslanaZprava([{ co: 'Shrnutí odesláno · E-mail' }])).toBe(true);
    expect(uzPoslanaZprava([{ co: 'Shrnutí odesláno · ručně' }])).toBe(true);
    expect(uzPoslanaZprava([{ co: 'Shrnutí odesláno znovu · WhatsApp' }])).toBe(true);
    expect(uzPoslanaZprava([{ co: 'Shrnutí neposílat' }])).toBe(false);
    const list = hosteNove(
      [
        host({
          rezervace: 'shrnuti',
          historie: [{ co: 'Shrnutí odesláno · WhatsApp' }],
        }),
      ],
      DNES,
    );
    expect(list).toEqual([]);
  });

  it('bez data vzniku vezme první záznam historie', () => {
    expect(denVzniku(null, [{ cas: '2026-12-19T15:00:00.000Z' }])).toBe('2026-12-19');
    expect(denVzniku('2026-12-18', [{ cas: '2026-12-19T15:00:00.000Z' }])).toBe('2026-12-18');
  });
});
