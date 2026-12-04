import { describe, expect, it } from 'vitest';
import { doplnKontaktZPoptavky, popisZPoptavky } from './kontakt-z-poptavky';
import type { PoptavkaZaznam } from './poptavka';
import { prazdnaRezervace } from './store';

function popt(cast: Partial<PoptavkaZaznam> = {}): PoptavkaZaznam {
  return {
    id: 'p1',
    cas: '2026-12-04T11:00:00.000Z',
    zdroj: 'obecna',
    firmaKod: null,
    firmaNazev: null,
    doporucitelKod: null,
    rezervace: null,
    jmeno: 'Jan Novák',
    telefon: '+420604111222',
    email: 'jan@example.com',
    prijezd: '2026-12-10',
    odjezd: '2026-12-12',
    apartmany: ['V1'],
    libovolnyApartman: false,
    doprava: null,
    poznamka: '',
    jazyk: 'cs',
    stav: 'potvrzeno',
    ...cast,
  };
}

describe('kontakt z poptávky', () => {
  it('doplní telefon a označí původ z poptávky', () => {
    const rec = {
      ...prazdnaRezervace('2', '2026-12-04T12:00:00.000Z'),
      poptavkaId: 'p1',
      stav: 'bez_checkinu' as const,
    };
    const hotovo = doplnKontaktZPoptavky(rec, popt(), null, '2026-12-04T12:00:00.000Z');
    expect(hotovo.zmeneno).toBe(true);
    expect(hotovo.rec.telefonRezervace).toContain('604111222');
    expect(hotovo.rec.telefonDoplnenZ).toBe('z poptávky 4. 12.');
    expect(hotovo.rec.emailHosta).toBe('jan@example.com');
    expect(hotovo.rec.emailDoplnenZ).toBe('z poptávky 4. 12.');
    expect(hotovo.rec.stav).toBe('bez_checkinu');
    expect(hotovo.rec.historie.some((h) => /odeslán|průvodce/i.test(h.co))).toBe(false);
    expect(popisZPoptavky('2026-12-04T11:00:00.000Z')).toBe('z poptávky 4. 12.');
  });

  it('ruční telefon se nepřepíše', () => {
    const rec = {
      ...prazdnaRezervace('2', '2026-12-04T12:00:00.000Z'),
      poptavkaId: 'p1',
      telefonRezervace: '+420777000111',
      rucniZnacky: [{ pole: 'telefonRezervace' as const, cas: '2026-12-01T00:00:00.000Z' }],
    };
    const hotovo = doplnKontaktZPoptavky(rec, popt(), null, '2026-12-04T12:00:00.000Z');
    expect(hotovo.rec.telefonRezervace).toBe('+420777000111');
    expect(hotovo.rec.telefonDoplnenZ || null).toBeNull();
  });

  it('bez telefonu v poptávce vezme minulý pobyt z karty', () => {
    const minula = {
      ...prazdnaRezervace('OLD', '2026-08-01T00:00:00.000Z'),
      telefon: '+420604999888',
      telefonWa: '420604999888',
      emailHosta: 'stary@example.com',
      prijezd: '2026-08-02',
      odjezd: '2026-08-05',
    };
    const rec = {
      ...prazdnaRezervace('2', '2026-12-04T12:00:00.000Z'),
      poptavkaId: 'p1',
    };
    const hotovo = doplnKontaktZPoptavky(
      rec,
      popt({ telefon: '—', email: null, zdroj: 'vernost', rezervace: 'OLD' }),
      minula,
      '2026-12-04T12:00:00.000Z',
    );
    expect(hotovo.rec.telefonRezervace).toContain('604999888');
    expect(hotovo.rec.telefonDoplnenZ).toBe('z minulého pobytu 8/2026');
    expect(hotovo.rec.emailDoplnenZ).toBe('z minulého pobytu 8/2026');
    expect(hotovo.rec.pevnaZKarty).toBe('OLD');
  });
});
