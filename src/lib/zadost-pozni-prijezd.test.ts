import { describe, expect, it } from 'vitest';
import { prazdnaRezervace } from './store';
import {
  nastavIndividualniPozdni,
  odmitniZadostPozdni,
  podaniZadostiPozdni,
  potvrdZadostPozdni,
  textSbalenehoRadkuPozdni,
  textVyjimkaPozdni,
  vyzadujeZadostPozdni,
} from './zadost-pozni-prijezd';

describe('žádost o pozdní příjezd', () => {
  const now = new Date('2026-11-11T10:00:00.000Z');

  it('po 20:00 vyžaduje žádost, do 20:00 ne', () => {
    expect(vyzadujeZadostPozdni('20:00')).toBe(false);
    expect(vyzadujeZadostPozdni('20:30')).toBe(true);
    expect(vyzadujeZadostPozdni('21:00')).toBe(true);
  });

  it('podání uloží ceka a částku', () => {
    const rec = prazdnaRezervace('1', '2026-11-01T00:00:00.000Z');
    const v = podaniZadostiPozdni(rec, '20:30', now);
    expect(v?.bezeZmeny).toBeFalsy();
    expect(v?.patch.zadostPozdniPrijezd).toMatchObject({ cas: '20:30', kc: 100, stav: 'ceka' });
    expect(v?.patch.casPrijezdu).toBe('20:30');
    expect(textSbalenehoRadkuPozdni(v?.patch.zadostPozdniPrijezd, 'cs')).toBe(
      'Příjezd 20:30 · zatím nepotvrzeno',
    );
    expect(textSbalenehoRadkuPozdni(v?.patch.zadostPozdniPrijezd, 'de')).toContain('noch nicht bestätigt');
  });

  it('změna potvrzeného času drží staré potvrzení', () => {
    const rec = {
      ...prazdnaRezervace('1', '2026-11-01T00:00:00.000Z'),
      casPrijezdu: '20:30',
      zadostPozdniPrijezd: {
        cas: '20:30',
        kc: 100,
        stav: 'potvrzeno' as const,
        kdy: '2026-11-10T10:00:00.000Z',
        zprava: null,
        drziPotvrzeni: null,
      },
    };
    const v = podaniZadostiPozdni(rec, '21:00', now);
    expect(v?.patch.casPrijezdu).toBe('20:30');
    expect(v?.patch.zadostPozdniPrijezd).toMatchObject({
      cas: '21:00',
      kc: 200,
      stav: 'ceka',
      drziPotvrzeni: { cas: '20:30', kc: 100 },
    });
  });

  it('potvrzení a odmítnutí s vlastní zprávou', () => {
    const ceka = {
      ...prazdnaRezervace('1', '2026-11-01T00:00:00.000Z'),
      jazyk: 'cs' as const,
      zadostPozdniPrijezd: {
        cas: '20:45',
        kc: 200,
        stav: 'ceka' as const,
        kdy: '2026-11-10T10:00:00.000Z',
        zprava: null,
        drziPotvrzeni: null,
      },
    };
    const ok = potvrdZadostPozdni(ceka, now);
    expect(ok?.patch.casPrijezdu).toBe('20:45');
    expect(ok?.textHostovi).toBe('Příjezd ve 20:45 platí. Příplatek 200 Kč vyrovnáme při předání.');

    const ne = odmitniZadostPozdni(ceka, 'Zvolte prosím 20:00, nebo nám zavolejte.', now);
    expect(ne?.patch.zadostPozdniPrijezd?.stav).toBe('nelze');
    expect(ne?.textHostovi).toContain('Zvolte prosím 20:00');
    expect(odmitniZadostPozdni(ceka, '   ', now)).toBeNull();
  });

  it('výjimka s 0 Kč: zpráva o odpuštění příplatku', () => {
    const rec = {
      ...prazdnaRezervace('1', '2026-11-01T00:00:00.000Z'),
      jazyk: 'cs' as const,
    };
    const v = nastavIndividualniPozdni(rec, '21:30', 0, now);
    expect(v?.patch.priplatekRucni).toBe(0);
    expect(v?.textHostovi).toBe(
      'Příjezd ve 21:30 platí. Příplatek za pozdní příjezd jsme vám odpustili. Nic za něj neplatíte.',
    );
    expect(textVyjimkaPozdni('21:30', 0, 'cs')).toContain('odpustili');
    expect(textVyjimkaPozdni('21:30', 100, 'cs')).toContain('100 Kč');
  });
});
