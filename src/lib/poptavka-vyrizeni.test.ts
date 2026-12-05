import { describe, expect, it } from 'vitest';
import {
  jeNocPraha,
  jeZkouskaPoptavky,
  odkazZpravyHostovi,
  rozhodniPripominku,
  spocitejLhutu,
  textNejdeHostovi,
  textPotvrditHostovi,
} from './poptavka-vyrizeni';
import type { PoptavkaZaznam } from './poptavka';

function baza(partial: Partial<PoptavkaZaznam> = {}): PoptavkaZaznam {
  return {
    id: 'p1',
    cas: '2026-11-23T10:00:00.000Z',
    zdroj: 'vernost',
    firmaKod: null,
    firmaNazev: null,
    doporucitelKod: null,
    rezervace: null,
    jmeno: 'Jana Nováková',
    telefon: '+420777111222',
    prijezd: '2026-12-10',
    odjezd: '2026-12-12',
    apartmany: ['V1'],
    libovolnyApartman: false,
    doprava: null,
    poznamka: '',
    jazyk: 'cs',
    kanal: 'formular',
    stav: 'predbezne',
    blokApt: 'V1',
    ...partial,
  };
}

describe('poptavka-vyrizeni', () => {
  it('zkouška podle TEST rezervace / id test:', () => {
    expect(jeZkouskaPoptavky(baza({ rezervace: 'TESTPOMAJ' }))).toBe(true);
    expect(jeZkouskaPoptavky(baza({ zkouska: true }))).toBe(true);
    expect(jeZkouskaPoptavky(baza({ id: 'test:p123' }))).toBe(true);
    expect(jeZkouskaPoptavky(baza())).toBe(false);
  });

  it('lhůta u vzdáleného termínu není v noci', () => {
    const now = new Date('2026-11-23T09:00:00+01:00');
    const lhuta = spocitejLhutu('2026-12-20', now);
    expect(jeNocPraha(new Date(lhuta))).toBe(false);
  });

  it('text POTVRDIT potvrzuje pobyt bez druhého ano a s recenzí', () => {
    const t = textPotvrditHostovi(baza(), {
      cenaKc: 1473,
      cenaPredKc: 1550,
      seSlevou: true,
    });
    expect(t.startsWith('Dobrý den, Jano,')).toBe(true);
    expect(t).toContain('po slevě 5 %');
    expect(t).not.toContain('se slevou');
    expect(t).toContain('5 %');
    expect(t).toContain('1 550');
    expect(t).toContain('1 473');
    expect(t).toContain('potvrzujeme');
    expect(t).not.toContain('Napište nám');
    expect(t).toContain('Co píší hosté, kteří u nás bydleli');
    expect(t).toContain('https://www.vivienapartments.cz/cs/recenze');
  });

  it('kredit je za cenou a před průvodcem, podpisem a recenzí', () => {
    const t = textPotvrditHostovi(
      baza({ kreditKc: 300, kreditStav: 'rezervovano', cenaKc: 5700, cenaSeSlevouKc: 5700 }),
      { cenaKc: 5700, cenaPredKc: 6000, seSlevou: true },
    );
    const cena = t.indexOf('Cena');
    const kredit = t.indexOf('Kredit z doporučení');
    const uhrada = t.indexOf('K úhradě');
    const pruvodce = t.indexOf('Před příjezdem');
    const podpis = t.indexOf('Nikol');
    const recenze = t.indexOf('Co píší hosté');
    expect(cena).toBeGreaterThan(-1);
    expect(cena).toBeLessThan(kredit);
    expect(kredit).toBeLessThan(uhrada);
    expect(uhrada).toBeLessThan(pruvodce);
    expect(pruvodce).toBeLessThan(podpis);
    expect(podpis).toBeLessThan(recenze);
    expect(t).toContain('Sleva 5 %');
    expect(t).not.toContain('se slevou');
    expect(t).not.toContain('se odečte z ceny');
  });

  it('odkaz e-mailem otevře mailto s textem', () => {
    const t = textPotvrditHostovi(baza(), {
      cenaKc: 1473,
      cenaPredKc: 1550,
      seSlevou: true,
    });
    const o = odkazZpravyHostovi(baza(), t, {
      kanal: 'email',
      email: 'host@example.com',
    });
    expect(o.kanal).toBe('email');
    expect(o.href.startsWith('mailto:host%40example.com?')).toBe(true);
    expect(o.href).toContain('subject=');
    expect(o.href).toContain('body=');
  });

  it('text NEJDE cs s návrhem', () => {
    const t = textNejdeHostovi(baza(), '26.–28. 11. ve V2');
    expect(t).toContain('Dobrý den, Jano,');
    expect(t).toContain('nemáme volný');
    expect(t).toContain('26.–28. 11. ve V2');
    expect(t).toContain('Nikol, VIVIEN Apartments');
    expect(t).toMatch(/\n\nNikol/);
  });

  it('text NEJDE cs bez návrhu', () => {
    const t = textNejdeHostovi(baza(), '  ');
    expect(t).toContain('je bohužel už obsazený');
    expect(t).not.toContain('Můžeme vám nabídnout');
  });

  it('text NEJDE en bez návrhu má britské datum a novou větu', () => {
    const t = textNejdeHostovi(baza({ jmeno: 'Jana', jazyk: 'en' }), '');
    expect(t.startsWith('Hello, Jana,')).toBe(true);
    expect(t).toContain('already taken');
    expect(t).toMatch(/10\s*[–-]\s*12 Dec 2026/);
    expect(t).toContain("We'd be glad to find you other dates");
    expect(t).not.toMatch(/10\/12\/2026/);
  });

  it('text NEJDE cs u cizího jména jen Dobrý den,', () => {
    const t = textNejdeHostovi(baza({ jmeno: 'Xyzqwerty' }), 'jindy');
    expect(t.startsWith('Dobrý den,\n')).toBe(true);
  });

  it('připomínka se u zkoušky neposílá', () => {
    const r = rozhodniPripominku(baza({ rezervace: 'TEST1', stav: 'predbezne' }));
    expect(r.poslat).toBe(false);
  });

  it('připomínka nová poptávka', () => {
    const r = rozhodniPripominku(baza({ stav: 'predbezne' }), new Date('2026-11-23T10:00:00+01:00'));
    expect(r.poslat).toBe(true);
    if (r.poslat) expect(r.text).toContain('Nová poptávka čeká');
  });
});
