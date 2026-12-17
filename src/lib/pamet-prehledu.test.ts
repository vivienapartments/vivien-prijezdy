import { describe, expect, it } from 'vitest';
import { cestaKNavratu, normalizujPohled } from './pamet-prehledu';

const DEN = '2026-12-14';

describe('paměť přehledu', () => {
  it('včerejšek a prázdný zápis otevře Domů', () => {
    expect(normalizujPohled(null, DEN)).toMatchObject({
      zalozka: 'prijezdy',
      pohledDomu: true,
      karta: null,
      y: 0,
    });
    expect(
      normalizujPohled({ den: '2026-12-13', zalozka: 'hledat', pohledDomu: false, karta: '12' }, DEN).zalozka,
    ).toBe('prijezdy');
  });

  it('stejný den vrátí den, záložku, kartu a posun', () => {
    expect(
      normalizujPohled(
        { den: DEN, zalozka: 'hledat', pohledDomu: false, vybranyDen: '2026-12-16', karta: '1202601', y: 480 },
        DEN,
      ),
    ).toEqual({
      den: DEN,
      zalozka: 'hledat',
      pohledDomu: false,
      vybranyDen: '2026-12-16',
      karta: '1202601',
      y: 480,
    });
  });

  it('kotvu na Domů nebere jako kartu', () => {
    expect(normalizujPohled({ den: DEN, zalozka: 'prijezdy', karta: 'pohoda' }, DEN).karta).toBeNull();
    expect(normalizujPohled({ den: DEN, zalozka: 'prijezdy', karta: 'odjezdy-zitra' }, DEN).karta).toBeNull();
  });

  it('vrací jen stránky přehledu mimo Domů', () => {
    expect(cestaKNavratu('/prehled/poptavky')).toBe('/prehled/poptavky');
    expect(cestaKNavratu('/prehled/firmy?x=1')).toBe('/prehled/firmy?x=1');
    expect(cestaKNavratu('/prehled')).toBeNull();
    expect(cestaKNavratu('/poptavka')).toBeNull();
  });
});
