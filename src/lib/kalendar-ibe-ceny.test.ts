import { describe, expect, it } from 'vitest';
import {
  IBE_CENY_MAX_DNU,
  IBE_POPLATEK_2_OSOBY_KC,
  overRozmeziIbe,
  porovnejCenyIbe,
  seznamNociIbe,
} from './kalendar-ibe-ceny';
import type { KalendarDenni } from './kalendar-denni';

describe('kalendar-ibe-ceny', () => {
  it('seznam nocí včetně od i do', () => {
    expect(seznamNociIbe('2026-12-01', '2026-12-03')).toEqual([
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
    ]);
  });

  it('odmítne moc dlouhé rozmezí', () => {
    const od = '2026-01-01';
    const doYmd = '2026-06-01';
    expect(seznamNociIbe(od, doYmd).length).toBe(IBE_CENY_MAX_DNU + 1);
    expect(overRozmeziIbe(od, doYmd)).toMatch(/nejvýš/);
  });

  it('poplatek za 2 osoby je 100 Kč', () => {
    expect(IBE_POPLATEK_2_OSOBY_KC).toBe(100);
  });

  it('porovná změny cen', () => {
    const stav: KalendarDenni = {
      '2026-12-10': {
        V1: { cena: 1690, obsazeno: false, bezPrijezdu: false },
        V2: { cena: null, obsazeno: false, bezPrijezdu: false },
        V3: { cena: 2000, obsazeno: false, bezPrijezdu: false },
        V4: { cena: null, obsazeno: false, bezPrijezdu: false },
        V5: { cena: null, obsazeno: false, bezPrijezdu: false },
      },
    };
    const patch: KalendarDenni = {
      '2026-12-10': {
        V1: { cena: 1790, obsazeno: false, bezPrijezdu: false },
        V2: { cena: 1690, obsazeno: false, bezPrijezdu: false },
        V3: { cena: 2000, obsazeno: false, bezPrijezdu: false },
        V4: { cena: null, obsazeno: false, bezPrijezdu: false },
        V5: { cena: null, obsazeno: false, bezPrijezdu: false },
      },
    };
    const p = porovnejCenyIbe(stav, patch);
    expect(p.zmeneno).toBe(1);
    expect(p.nove).toBe(1);
    expect(p.stejne).toBe(1);
    expect(p.ukazy.some((u) => u.apt === 'V1' && u.pred === 1690 && u.po === 1790)).toBe(
      true,
    );
  });
});
