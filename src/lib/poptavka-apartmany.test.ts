import { describe, expect, it } from 'vitest';
import {
  coverUrl,
  galerieKompletPolozky,
  galerieUrls,
  POPTAVKA_APARTMANY,
} from './poptavka-apartmany';

describe('poptávka apartmány', () => {
  it('má V6 s vybranými fotkami z aplikace', () => {
    const v6 = POPTAVKA_APARTMANY.find((a) => a.id === 'V6');
    expect(v6).toBeTruthy();
    expect(coverUrl('cs', v6!)).toBe('/poptavka/v6/02-obyvak-celne.webp');
    expect(galerieUrls('cs', v6!)).toEqual([
      '/poptavka/v6/01-obyvak.webp',
      '/poptavka/v6/03-ke-kuchyni.webp',
      '/poptavka/v6/06-loznice-vyhled.webp',
      '/poptavka/v6/10-koupelna.webp',
      '/poptavka/v6/11-rezidence.webp',
    ]);
  });

  it('V1 dál bere fotky z webu', () => {
    const v1 = POPTAVKA_APARTMANY.find((a) => a.id === 'V1')!;
    expect(coverUrl('cs', v1)).toContain('https://www.vivienapartments.cz/cs/');
  });

  it('Galerie komplet u V6 začne čelní fotkou z dlaždice', () => {
    const v6 = galerieKompletPolozky('cs', ['V6']);
    expect(v6.map((p) => p.url)).toEqual([
      '/poptavka/v6/02-obyvak-celne.webp',
      '/poptavka/v6/01-obyvak.webp',
      '/poptavka/v6/03-ke-kuchyni.webp',
      '/poptavka/v6/06-loznice-vyhled.webp',
      '/poptavka/v6/10-koupelna.webp',
      '/poptavka/v6/11-rezidence.webp',
    ]);
  });
});
