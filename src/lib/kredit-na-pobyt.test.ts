import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { dokonciPozvanku, nactiKartuPodleKodu, ulozKartu, zalozPozvanku } from './doporucitel-karta';
import { nactiKlientPodleKodu, zalozKlientKartu } from './klient-karta';
import { pridejOdmenuPoPredani } from './klub-odmena';
import {
  kUhradePoKreditu,
  maSeOdecistKredit,
  odpocetKreditu,
  rezervujNaKarte,
} from './kredit-na-pobyt-text';
import { rezervujKreditOdesilatele, uvolniKreditPoptavky } from './kredit-na-pobyt';
import type { PoptavkaZaznam } from './poptavka';
import { doporuceniKlic } from './doporuceni-klic';
import { FileProcessStore, type RezervaceRecord } from './store';

const puvodniKlub = process.env.KLUB_ZAPNUTO;

afterEach(() => {
  if (puvodniKlub == null) delete process.env.KLUB_ZAPNUTO;
  else process.env.KLUB_ZAPNUTO = puvodniKlub;
});

function tmpStore(): FileProcessStore {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kredit-'));
  return new FileProcessStore(path.join(dir, 'store.json'));
}

function poptavka(cast: Partial<PoptavkaZaznam> = {}): PoptavkaZaznam {
  return {
    id: 'p1',
    cas: '2026-12-01T10:00:00.000Z',
    zdroj: 'vernost',
    firmaKod: null,
    firmaNazev: null,
    doporucitelKod: null,
    rezervace: null,
    jmeno: 'Jana Nováková',
    telefon: '+420604111222',
    email: 'jana@example.com',
    prijezd: '2026-12-10',
    odjezd: '2026-12-13',
    apartmany: ['V1'],
    libovolnyApartman: false,
    doprava: null,
    poznamka: '',
    jazyk: 'cs',
    stav: 'predbezne',
    cenaKc: 6000,
    cenaSeSlevouKc: 5700,
    ...cast,
  };
}

function rezervace(cast: Partial<RezervaceRecord> = {}): RezervaceRecord {
  return {
    rezervace: 'R1',
    jmeno: 'Anna Nová',
    emailHosta: 'anna@seznam.cz',
    telefon: '+420777000999',
    zdroj: 'přímá',
    cenaPobytu: 5700,
    prijezd: '2026-12-09',
    odjezd: '2026-12-12',
    apartman: 'V1',
    poptavkaId: 'p1',
    prevzatoKdy: '2026-12-12T11:00:00.000Z',
    ...cast,
  } as RezervaceRecord;
}

describe('kredit na pobyt', () => {
  it('po slevě 5 % odečte 300 a městský poplatek nechá stranou', () => {
    expect(odpocetKreditu(5700, 300)).toBe(300);
    expect(kUhradePoKreditu(5700, 300)).toBe(5400);
  });

  it('kredit vyšší než cena odečte jen cenu a zbytek nechá', () => {
    const karta = {
      kredit: [
        {
          id: 'a',
          castka: 800,
          vznik: '2026-01-01T00:00:00.000Z',
          platnostDo: '2028-01-01',
          zdroj: 'test',
          pouzito: 0,
          rezervovano: 0,
        },
      ],
    };
    expect(odpocetKreditu(500, 800)).toBe(500);
    expect(rezervujNaKarte(karta as never, 500, '2026-12-05')).toBe(500);
    expect(karta.kredit[0].rezervovano).toBe(500);
    expect(800 - 500).toBe(300);
  });

  it('bere nejstarší díl kreditu první', () => {
    const karta = {
      kredit: [
        {
          id: 'novy',
          castka: 200,
          vznik: '2026-06-01T00:00:00.000Z',
          platnostDo: '2028-06-01',
          zdroj: 'test',
          pouzito: 0,
          rezervovano: 0,
        },
        {
          id: 'stary',
          castka: 100,
          vznik: '2026-01-01T00:00:00.000Z',
          platnostDo: '2028-01-01',
          zdroj: 'test',
          pouzito: 0,
          rezervovano: 0,
        },
      ],
    };
    expect(rezervujNaKarte(karta as never, 150, '2026-12-05')).toBe(150);
    const stary = karta.kredit.find((k) => k.id === 'stary');
    const novy = karta.kredit.find((k) => k.id === 'novy');
    expect(stary?.rezervovano).toBe(100);
    expect(novy?.rezervovano).toBe(50);
  });

  it('druhá poptávka už kredit nevidí a odmítnutí ho vrátí', async () => {
    process.env.KLUB_ZAPNUTO = '1';
    const store = tmpStore();
    await zalozKlientKartu(store, {
      kod: 'JANA4',
      typ: 'host',
      jmeno: 'Jana',
      prijmeni: 'Nováková',
      telefon: '+420604111222',
      email: 'jana@example.com',
      jazyk: 'cs',
      kredit: [
        {
          id: 'kr1',
          castka: 300,
          vznik: '2026-01-01T00:00:00.000Z',
          platnostDo: '2028-01-01',
          zdroj: 'test',
          pouzito: 0,
        },
      ],
    });
    const prvni = await rezervujKreditOdesilatele(store, poptavka({ id: 'p1' }));
    expect(prvni.kreditKc).toBe(300);
    expect(prvni.kreditStav).toBe('rezervovano');
    const druha = await rezervujKreditOdesilatele(store, poptavka({ id: 'p2' }));
    expect(druha.kreditKc ?? 0).toBe(0);
    const zpet = await uvolniKreditPoptavky(store, prvni);
    expect(zpet.kreditStav).toBe('uvolneno');
    const karta = await nactiKlientPodleKodu(store, 'JANA4');
    expect(karta?.kreditKc).toBe(300);
    expect(karta?.kredit[0].rezervovano || 0).toBe(0);
  });

  it('Booking a Airbnb kredit na pobyt nedostanou', () => {
    expect(maSeOdecistKredit('Booking.com')).toBe(false);
    expect(maSeOdecistKredit('Airbnb')).toBe(false);
    expect(maSeOdecistKredit('přímá')).toBe(true);
  });
});

describe('odměna po převzetí zpět', () => {
  it('z poptávky vznikne jeden připsaný řádek a 300 Kč na kartě', async () => {
    process.env.KLUB_ZAPNUTO = '1';
    const store = tmpStore();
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
    karta!.penize.ceka = 285;
    karta!.doporuceni = [
      {
        id: 'cekajici',
        krestniJmenoKamarada: 'Anna',
        kanal: 'email',
        poptavkaId: 'p1',
        datumPoptavky: '2026-12-01',
        termin: '9.–12. 12.',
        apartman: 'V1',
        cenaPredSlevou: 5700,
        slevaKamarada: null,
        odmena: 285,
        stav: 'poptavka',
        odjezd: '2026-12-12',
      },
    ];
    await ulozKartu(store, karta!);
    await store.pridejPoptavku(poptavka({ id: 'p1', jmeno: 'Anna Nová', telefon: '+420777000999' }));
    await store.setKv(doporuceniKlic('doporuceni:seznam'), JSON.stringify(['d1']));
    await store.setKv(
      doporuceniKlic('doporuceni:d1'),
      JSON.stringify({
        id: 'd1',
        kod: karta!.kod,
        stav: 'sparovano',
        rezervace: 'R1',
        jmeno: 'Anna',
        telefon: '',
        email: 'anna@seznam.cz',
        termin: '',
        vytvoreno: '2026-12-01T00:00:00.000Z',
        historie: [],
        poptavkaId: 'p1',
      }),
    );

    const bez = await pridejOdmenuPoPredani(store, rezervace({ prevzatoKdy: null }));
    expect(bez.duvod).toBe('bez-prevzeti');
    expect((await nactiKartuPodleKodu(store, karta!.kod))?.penize.ceka).toBe(285);

    const cizi = await pridejOdmenuPoPredani(store, rezervace({ zdroj: 'Booking.com' }));
    expect(cizi.duvod).toBe('ne-prima');
    expect((await nactiKartuPodleKodu(store, karta!.kod))?.penize.ceka).toBe(285);

    const po = await pridejOdmenuPoPredani(store, rezervace());
    expect(po.ok).toBe(true);
    expect(po.castka).toBe(300);
    const dop = await nactiKartuPodleKodu(store, karta!.kod);
    const pripsane = dop?.doporuceni.filter((d) => d.stav === 'pripsano') || [];
    expect(pripsane).toHaveLength(1);
    expect(pripsane[0].odmena).toBe(300);
    expect(pripsane[0].rezervaceId).toBe('R1');
    expect(dop?.penize.ceka).toBe(0);
    expect(dop?.penize.kVyplate).toBe(0);
    const klient = await nactiKlientPodleKodu(store, karta!.kod);
    expect(klient?.kreditKc).toBe(300);

    const znovu = await pridejOdmenuPoPredani(store, rezervace());
    expect(znovu.duvod).toBe('duplicita');
    const dal = await nactiKartuPodleKodu(store, karta!.kod);
    expect(dal?.doporuceni.filter((d) => d.stav === 'pripsano')).toHaveLength(1);
    expect((await nactiKlientPodleKodu(store, karta!.kod))?.kreditKc).toBe(300);
  });
});
