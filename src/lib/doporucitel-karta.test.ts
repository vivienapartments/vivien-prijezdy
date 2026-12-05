import { describe, expect, it } from 'vitest';
import {
  dokonciPozvanku,
  jmenoDoporucitele,
  kanalZParamu,
  maskujUcet,
  nactiKartuPodleKodu,
  spocitejOdmenu,
  stornujDoporuceniNavazanaNaRezervaci,
  ulozKartu,
  zalozPozvanku,
} from './doporucitel-karta';
import type { ProcessStore } from './store';

function pamet(): ProcessStore {
  const kv = new Map<string, string>();
  return {
    getKv: async (k: string) => kv.get(k) ?? null,
    setKv: async (k: string, v: string) => {
      kv.set(k, v);
    },
  } as ProcessStore;
}

describe('doporucitel-karta', () => {
  it('spočíta odměnu 5 % na celé Kč', () => {
    expect(spocitejOdmenu(4000)).toBe(200);
    expect(spocitejOdmenu(3999)).toBe(200);
    expect(spocitejOdmenu(0)).toBe(0);
  });

  it('maskuje účet na poslední 4', () => {
    expect(maskujUcet('1234567890')).toBe('••••7890');
    expect(maskujUcet('12')).toBe('••••');
  });

  it('převede parametr k na kanál', () => {
    expect(kanalZParamu('e')).toBe('email');
    expect(kanalZParamu('w')).toBe('whatsapp');
    expect(kanalZParamu('c')).toBe('kopie');
    expect(kanalZParamu('')).toBe('neznamy');
  });

  it('z pozvánky vznikne karta osoby a podruhé už ne', async () => {
    const store = pamet();
    const poz = await zalozPozvanku(store, 'Petr z firmy');
    const vstup = {
      typ: 'osoba' as const,
      jmeno: 'Petr',
      prijmeni: 'Novák',
      email: 'petr@example.com',
      telefon: '+420604111222',
      jazyk: 'cs' as const,
    };
    const karta = await dokonciPozvanku(store, poz.klic, vstup);
    expect(karta?.jmeno).toBe('Petr');
    expect(karta?.vznik).toBe('majitel');
    expect(karta?.zalozil).toBe('pozvanka');
    expect(karta?.poznamka).toBe('Petr z firmy');
    expect(await nactiKartuPodleKodu(store, karta!.kod)).not.toBeNull();
    expect(await dokonciPozvanku(store, poz.klic, vstup)).toBeNull();
  });

  it('firma na kartě má název a jméno do přehledu', async () => {
    const store = pamet();
    const poz = await zalozPozvanku(store, '');
    const karta = await dokonciPozvanku(store, poz.klic, {
      typ: 'firma',
      jmeno: 'Jana',
      prijmeni: 'Malá',
      email: 'jana@firma.cz',
      telefon: '+420777000111',
      jazyk: 'cs',
      firmaNazev: 'Raccoon',
      firmaIco: '12345678',
    });
    expect(karta?.typ).toBe('firma');
    expect(karta?.firma?.nazev).toBe('Raccoon');
    expect(karta?.firma?.ico).toBe('12345678');
    expect(jmenoDoporucitele(karta!)).toBe('Jana Malá (Raccoon)');
  });

  it('storno rezervace odečte čekající odměnu a připsanou nechá', async () => {
    const store = pamet();
    const poz = await zalozPozvanku(store, '');
    const karta = await dokonciPozvanku(store, poz.klic, {
      typ: 'osoba',
      jmeno: 'Petr',
      prijmeni: 'Novák',
      email: 'petr@example.com',
      telefon: '+420604111333',
      jazyk: 'cs',
    });
    expect(karta).not.toBeNull();
    karta!.penize.ceka = 400;
    const radek = (id: string, rezervaceId: string, stav: 'potvrzeno' | 'pripsano', poptavkaId: string) => ({
      id,
      krestniJmenoKamarada: 'Anna',
      kanal: 'email' as const,
      poptavkaId,
      rezervaceId,
      datumPoptavky: '2026-12-01',
      termin: '9.–12. 12.',
      apartman: 'V1',
      cenaPredSlevou: null,
      slevaKamarada: null,
      odmena: 200,
      stav,
      odjezd: '2026-12-12',
    });
    karta!.doporuceni = [radek('a', '901', 'potvrzeno', 'p1'), radek('b', '902', 'pripsano', 'p2')];
    await ulozKartu(store, karta!);

    await stornujDoporuceniNavazanaNaRezervaci(store, '901', 'p1');
    const po = await nactiKartuPodleKodu(store, karta!.kod);
    expect(po?.doporuceni.find((d) => d.id === 'a')?.stav).toBe('storno');
    expect(po?.penize.ceka).toBe(200);

    await stornujDoporuceniNavazanaNaRezervaci(store, '902', null);
    const dal = await nactiKartuPodleKodu(store, karta!.kod);
    expect(dal?.doporuceni.find((d) => d.id === 'b')?.stav).toBe('pripsano');
    expect(dal?.penize.ceka).toBe(200);
  });
});
