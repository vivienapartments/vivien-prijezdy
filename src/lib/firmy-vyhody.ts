/**
 * Balík 30 výhod pro maily firmám. Čísla jsou pevná.
 * Kruh a zlatá čára zůstávají jako ve schváleném mailu v7.
 */

import type { Vyhoda } from './firmy-email-v7';

export type VyhodaBaliku = {
  cislo: number;
  nadpis: string;
  veta: string;
  ikona: string;
};

export const IKONA: Record<string, string> = {
  domek: 'M4 20V10l8-6 8 6v10H4zM10 20v-6h4v6',
  pribor: 'M4 3v7m4-7v7m-2 0v10m9-17v17m0-17c5 2 5 9 0 9',
  postel: 'M3 18V8m0 6h18v4M7 14V9h6v5m8 0V7',
  sprcha: 'M8 4h8M12 4v3m-5 3a5 5 0 0 0 10 0M8 20l1-4m7 4-1-4',
  teplomer: 'M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z',
  mesic: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  vitr: 'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8',
  lide: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 11a2.5 2.5 0 1 0 0-5M17 20a5 5 0 0 0-3-4.5',
  srdce: 'M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z',
  pohovka: 'M4 12V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M3 12h18v5H3zM6 17v2m12-2v2',
  wifi: 'M5 12.55a11 11 0 0 1 14.08 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01',
  strom: 'M12 21V11M8 21h8M12 3l4 6H8zM9 9l3 4 3-4',
  stul: 'M4 8h16M6 8v11m12-11v11M4 14h16',
  telefon: 'M6 4h4l2 4-3 2a12 12 0 0 0 5 5l2-3 4 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-2z',
  vlak: 'M7 3h10a2 2 0 0 1 2 2v11H5V5a2 2 0 0 1 2-2zM5 16l-2 3m16-3 2 3M8 19h.1M16 19h.1',
  chodec: 'M13 5a2 2 0 1 1-2 2M8 22l2-7 2 2 2-2 2 7M10 15l-2-4 4-1 3 3',
  p: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9 16.5V7.5h3.4a2.5 2.5 0 0 1 0 5H9',
  bublina: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
  uctenka: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
  kalendar: 'M5 5h14v16H5zM5 9h14M8 3v4m8-4v4',
  procenta: 'M19 5L5 19M8.2 9.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4M15.8 19.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4',
  zpet: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10H9',
  ruka: 'M8 13V5a2 2 0 0 1 4 0v6m0-4a2 2 0 0 1 4 0v6m-4 2 2 2h2a4 4 0 0 0 4-4V9a2 2 0 0 0-4 0',
  kniha: 'M5 4h6a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H5zM19 4h-6a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h6z',
  klic: 'M14 8a4 4 0 1 0-3.5 6L4 20l2 1 1-2 2 1 1-2 2-1',
  hodiny: 'M12 7v6l4 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  mapa: 'M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2zM9 4v14m6-12v14',
  stetec: 'M14 4l6 6-8 8H6v-6zM5 20h6',
};

export const BALIK_VYHOD: VyhodaBaliku[] = [
  { cislo: 1, nadpis: 'Celý apartmán, ne pokoj', veta: 'Vlastní zázemí po práci, 19–35 m².', ikona: 'domek' },
  { cislo: 2, nadpis: 'Vlastní kuchyňka', veta: 'Večeře po práci podle sebe, ne z restaurace.', ikona: 'pribor' },
  { cislo: 3, nadpis: 'Postele dlouhé 210 cm', veta: 'Vyspí se i vysoký kolega.', ikona: 'postel' },
  { cislo: 4, nadpis: 'Walk-in sprcha', veta: 'S dešťovou hlavicí.', ikona: 'sprcha' },
  { cislo: 5, nadpis: 'Celoroční komfort', veta: 'Klimatizace, podlahové vytápění v koupelnách a rekuperace.', ikona: 'teplomer' },
  { cislo: 6, nadpis: 'Klid na spánek', veta: 'Trojskla, protihluková okna a rekuperace.', ikona: 'mesic' },
  { cislo: 7, nadpis: 'Čerstvý vzduch bez otevírání oken', veta: 'Nepřetržitá rekuperace.', ikona: 'vitr' },
  { cislo: 8, nadpis: 'Až 5 kolegů najednou', veta: 'Každý ve vlastním apartmánu, v jednom domě.', ikona: 'lide' },
  { cislo: 9, nadpis: 'Partner zdarma', veta: 'Cena je za apartmán, ne za osobu. Poplatek z pobytu se platí za osobu.', ikona: 'srdce' },
  { cislo: 10, nadpis: 'Samostatná obývací část', veta: 'V největších apartmánech (35 m²).', ikona: 'pohovka' },
  { cislo: 11, nadpis: 'Rychlá Wi-Fi 6', veta: 'Až 300 Mb/s, i v zahradě.', ikona: 'wifi' },
  { cislo: 12, nadpis: 'Práce v zahradě', veta: 'U posezení Wi-Fi, zásuvky a světlo.', ikona: 'strom' },
  { cislo: 13, nadpis: 'Pracovní stůl u okna', veta: 'V apartmánu Zlatá rovnováha.', ikona: 'stul' },
  { cislo: 14, nadpis: 'Klid na telefonáty', veta: 'Protihluková okna, soukromí.', ikona: 'telefon' },
  { cislo: 15, nadpis: 'Nádraží 3 minuty pěšky', veta: 'Autobusy 4 minuty.', ikona: 'vlak' },
  { cislo: 16, nadpis: 'Centrum pěšky', veta: 'Lannova třída 1 minuta, náměstí 13 minut.', ikona: 'chodec' },
  { cislo: 17, nadpis: 'Parkování zdarma', veta: 'V uzavřeném areálu s kamerami, 3 minuty pěšky.', ikona: 'p' },
  { cislo: 18, nadpis: 'Parkování pro servisní auto', veta: 'Nářadí zůstane v bezpečí za bránou.', ikona: 'p' },
  { cislo: 19, nadpis: 'Rezervace jednou SMS', veta: 'V době 8–20 h odpovíme do hodiny.', ikona: 'bublina' },
  { cislo: 20, nadpis: 'Faktura na IČO', veta: 'Od dalšího pobytu převodem, splatnost 14 dní.', ikona: 'uctenka' },
  { cislo: 21, nadpis: 'Měsíční souhrnná faktura', veta: 'Na přání pro opakované pobyty.', ikona: 'kalendar' },
  { cislo: 22, nadpis: 'Firemní cena pod veřejnou', veta: '5 %, od týdne 10 %, od dvou týdnů 15 %.', ikona: 'procenta' },
  { cislo: 23, nadpis: 'Storno zdarma týden předem', veta: 'Stálým klientům 48 hodin.', ikona: 'zpet' },
  { cislo: 24, nadpis: 'Osobní přivítání', veta: 'Vítáme sami, jsme rodina, ne recepce.', ikona: 'ruka' },
  { cislo: 25, nadpis: 'Průvodce pobytem předem', veta: 'Cesta, kódy, parkování a Wi-Fi na jednom místě.', ikona: 'kniha' },
  { cislo: 26, nadpis: 'Stejný apartmán', veta: 'Pro vracející se hosty, když bude volný.', ikona: 'klic' },
  { cislo: 27, nadpis: 'Samostatný příjezd', veta: 'Známým hostům i mimo běžné časy po domluvě.', ikona: 'klic' },
  { cislo: 28, nadpis: 'Pozdní check-out do 12:00', veta: 'Podle obsazenosti.', ikona: 'hodiny' },
  { cislo: 29, nadpis: 'Tipy na restaurace a místa', veta: 'Náš vlastní výběr.', ikona: 'mapa' },
  { cislo: 30, nadpis: 'Designové apartmány a zahrada', veta: 'Umění Dimitrije Kadrnožky a zahrada s lípou.', ikona: 'stetec' },
];

export type DohodaId = 'sleva5' | 'faktura' | 'sms' | 'apartman';

export const DOHODY_MAILU: { id: DohodaId; nazev: string; veta: string; d: string }[] = [
  { id: 'sleva5', nazev: 'Partnerská sleva 5 %', veta: 'Pro vaše budoucí pobyty.', d: IKONA.procenta },
  {
    id: 'faktura',
    nazev: 'Firemní fakturace',
    veta: 'Od dalšího pobytu platba převodem, po dohodě měsíční fakturace.',
    d: IKONA.uctenka,
  },
  {
    id: 'sms',
    nazev: 'Jednoduchá rezervace',
    veta: 'Stačí poslat SMS. V době 8–20 hodin se vám ozveme do jedné hodiny.',
    d: IKONA.bublina,
  },
  {
    id: 'apartman',
    nazev: 'Stejný apartmán',
    veta: 'Když bude volný, připravíme vašim kolegům stejný apartmán.',
    d: IKONA.klic,
  },
];

export function vyhodaPodleCisla(cislo: number): VyhodaBaliku | null {
  return BALIK_VYHOD.find((v) => v.cislo === cislo) || null;
}

export function vyhodaDoKruhu(v: VyhodaBaliku, uprava?: { nadpis?: string; veta?: string }): Vyhoda {
  return {
    nazev: (uprava?.nadpis || v.nadpis).trim(),
    veta: (uprava?.veta || v.veta).trim(),
    d: IKONA[v.ikona] || IKONA.domek,
  };
}

export function dohodyDoKruhu(idcka: string[]): Vyhoda[] {
  const dovolene = new Set(DOHODY_MAILU.map((d) => d.id));
  return idcka
    .map((id) => DOHODY_MAILU.find((d) => d.id === id))
    .filter((d): d is (typeof DOHODY_MAILU)[number] => Boolean(d && dovolene.has(d.id)))
    .map((d) => ({ nazev: d.nazev, veta: d.veta, d: d.d }));
}

export function jeDohodaId(id: string): id is DohodaId {
  return DOHODY_MAILU.some((d) => d.id === id);
}
