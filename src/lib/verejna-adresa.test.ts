import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ADRESA_KLUB,
  ADRESA_PRUJEZD,
  OSTRA_ADRESA_ZALOHA,
  adresaKlub,
  adresaPrujezd,
  domenaJesteNebezi,
  opravVerejnyOdkaz,
} from './verejna-adresa';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('verejna-adresa', () => {
  it('příjezd ještě neběží, klub ano', () => {
    expect(domenaJesteNebezi(ADRESA_KLUB)).toBe(false);
    expect(domenaJesteNebezi(ADRESA_PRUJEZD)).toBe(true);
    expect(domenaJesteNebezi(OSTRA_ADRESA_ZALOHA)).toBe(false);
  });

  it('klub bez env jde na club.vivienapartments.cz, průvodce na vercel.app', () => {
    vi.stubEnv('PRUVODCE_BASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_KLUB_URL', '');
    vi.stubEnv('NEXT_PUBLIC_BASE_URL', '');
    expect(adresaPrujezd()).toBe(OSTRA_ADRESA_ZALOHA);
    expect(adresaKlub()).toBe(ADRESA_KLUB);
  });

  it('env na příjezd se přepíše, env na klub zůstane', () => {
    vi.stubEnv('PRUVODCE_BASE_URL', ADRESA_PRUJEZD);
    vi.stubEnv('NEXT_PUBLIC_KLUB_URL', ADRESA_KLUB);
    expect(adresaPrujezd()).toBe(OSTRA_ADRESA_ZALOHA);
    expect(adresaKlub()).toBe(ADRESA_KLUB);
  });

  it('jiná ostrá adresa z env projde', () => {
    vi.stubEnv('PRUVODCE_BASE_URL', 'https://vivien-prijezdy-six.vercel.app');
    expect(adresaPrujezd()).toBe('https://vivien-prijezdy-six.vercel.app');
  });

  it('odkaz na příjezd přepíše, odkaz na klub nechá', () => {
    expect(opravVerejnyOdkaz('https://prijezd.vivienapartments.cz/abc#doporucit')).toBe(
      `${OSTRA_ADRESA_ZALOHA}/abc#doporucit`,
    );
    expect(opravVerejnyOdkaz('https://club.vivienapartments.cz/poptavka?od=eva')).toBe(
      'https://club.vivienapartments.cz/poptavka?od=eva',
    );
    expect(opravVerejnyOdkaz(`${OSTRA_ADRESA_ZALOHA}/ok`)).toBe(`${OSTRA_ADRESA_ZALOHA}/ok`);
  });
});
