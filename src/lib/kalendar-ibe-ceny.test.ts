import { describe, expect, it } from 'vitest';
import {
  IBE_AUTO_DNU,
  IBE_AUTO_HODINY,
  IBE_CENY_MAX_DNU,
  cenaDneZRozdilu,
  cenaZIbeDoKalendare,
  ibeAutoSlotId,
  suroveNociNaKonci,
  overRozmeziIbe,
  porovnejCenyIbe,
  seznamNociIbe,
  aptZNazvuIbe,
} from './kalendar-ibe-ceny';
import type { KalendarDenni } from './kalendar-denni';

describe('kalendar-ibe-ceny', () => {
  it('pozná V6 i pod názvem z Better Hotelu', () => {
    expect(aptZNazvuIbe('VIVIEN River Dream')).toBe('V6');
    expect(aptZNazvuIbe('River Dream')).toBe('V6');
    expect(aptZNazvuIbe('Jemná harmonie')).toBe('V1');
    expect(aptZNazvuIbe('Jiný pokoj')).toBeNull();
  });

  it('automat má 3 hodiny a 90 dní v limitu', () => {
    expect(IBE_AUTO_HODINY).toEqual([7, 14, 21]);
    expect(IBE_AUTO_DNU).toBeLessThanOrEqual(IBE_CENY_MAX_DNU);
  });

  it('slot jen v 7, 14 nebo 21 Praha', () => {
    // 1. 12. 2026 7:30 Praha = 6:30 UTC (zimní čas)
    expect(ibeAutoSlotId(new Date('2026-12-01T06:30:00Z'))).toBe('2026-12-01-7');
    // 12:00 Praha = 11:00 UTC → mimo slot
    expect(ibeAutoSlotId(new Date('2026-12-01T11:00:00Z'))).toBeNull();
    // 14:15 Praha = 13:15 UTC
    expect(ibeAutoSlotId(new Date('2026-12-01T13:15:00Z'))).toBe('2026-12-01-14');
  });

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

  it('cenu z IBE uloží beze změny', () => {
    expect(cenaZIbeDoKalendare(1310)).toBe(1310);
    expect(cenaZIbeDoKalendare(0)).toBeNull();
  });

  it('z dvou nocí odečte známý den', () => {
    expect(cenaDneZRozdilu(2620, 1310)).toBe(1310);
    expect(cenaDneZRozdilu(3980, 1830)).toBe(2150);
    expect(cenaDneZRozdilu(2230, 2230)).toBeNull();
    expect(cenaDneZRozdilu(0, 2230)).toBeNull();
  });

  it('z delšího pobytu vezme noc na konci', () => {
    expect(suroveNociNaKonci([5080, 6730, 8380, 10030])).toEqual([1650, 1650, 1650]);
    expect(suroveNociNaKonci([5080, null])).toEqual([null]);
  });

  it('porovná změny cen', () => {
    const stav: KalendarDenni = {
      '2026-12-10': {
        V1: { cena: 1690, obsazeno: false, bezPrijezdu: false },
        V2: { cena: null, obsazeno: false, bezPrijezdu: false },
        V3: { cena: 2000, obsazeno: false, bezPrijezdu: false },
        V4: { cena: null, obsazeno: false, bezPrijezdu: false },
        V5: { cena: null, obsazeno: false, bezPrijezdu: false },
        V6: { cena: null, obsazeno: false, bezPrijezdu: false },
      },
    };
    const patch: KalendarDenni = {
      '2026-12-10': {
        V1: { cena: 1790, obsazeno: false, bezPrijezdu: false },
        V2: { cena: 1690, obsazeno: false, bezPrijezdu: false },
        V3: { cena: 2000, obsazeno: false, bezPrijezdu: false },
        V4: { cena: null, obsazeno: false, bezPrijezdu: false },
        V5: { cena: null, obsazeno: false, bezPrijezdu: false },
        V6: { cena: null, obsazeno: false, bezPrijezdu: false },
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
