/**
 * Kredit z doporučení se odečte z ceny přímého pobytu.
 * Až po slevě (věrnost nebo délka, vyšší vyhraje), nikdy pod nulu.
 * Městský poplatek se z kreditu neplatí a do těchto částek nevstupuje.
 */

import type { KlientKarta, KlientKredit } from './klient-karta';
import { formatKc } from './kalendar-texty';
import type { GuideLang } from './types';

export type KreditStav = 'rezervovano' | 'spotrebovano' | 'uvolneno' | 'vypnuto';

const JAZYKY: GuideLang[] = [
  'cs',
  'en',
  'de',
  'pl',
  'uk',
  'zh-Hant',
  'es',
  'fr',
  'it',
  'pt',
  'sv',
  'hu',
  'da',
  'fi',
];

function L(vety: Record<GuideLang, string>, lang: string): string {
  const k = (JAZYKY as string[]).includes(lang) ? (lang as GuideLang) : 'en';
  return vety[k] || vety.en;
}

const VETA_ODECTU: Record<GuideLang, string> = {
  cs: 'Kredit z doporučení −{kc} se odečte z ceny.',
  en: 'Referral credit of −{kc} comes off the price.',
  de: 'Das Empfehlungsguthaben −{kc} wird vom Preis abgezogen.',
  pl: 'Kredyt z polecenia −{kc} odejmiemy od ceny.',
  uk: 'Кредит з рекомендації −{kc} відніметься від ціни.',
  'zh-Hant': '推薦餘額 −{kc} 會從房價扣除。',
  es: 'El crédito por recomendación −{kc} se descuenta del precio.',
  fr: 'Le crédit de recommandation −{kc} est déduit du prix.',
  it: 'Il credito da raccomandazione −{kc} si detrae dal prezzo.',
  pt: 'O crédito de recomendação −{kc} é descontado do preço.',
  sv: 'Rekommendationskrediten −{kc} dras av från priset.',
  hu: 'Az ajánlói kredit −{kc} levonódik az árból.',
  da: 'Anbefalingskreditten −{kc} trækkes fra prisen.',
  fi: 'Suosituskrediitti −{kc} vähennetään hinnasta.',
};

const VETA_UHRADA: Record<GuideLang, string> = {
  cs: 'K úhradě {kc}.',
  en: 'To pay {kc}.',
  de: 'Zu zahlen {kc}.',
  pl: 'Do zapłaty {kc}.',
  uk: 'До сплати {kc}.',
  'zh-Hant': '應付 {kc}。',
  es: 'A pagar {kc}.',
  fr: 'À régler {kc}.',
  it: 'Da pagare {kc}.',
  pt: 'A pagar {kc}.',
  sv: 'Att betala {kc}.',
  hu: 'Fizetendő {kc}.',
  da: 'At betale {kc}.',
  fi: 'Maksettavaa {kc}.',
};

const VETA_PRISTI: Record<GuideLang, string> = {
  cs: 'Kredit se odečte z vaší příští přímé rezervace.',
  en: 'The credit comes off your next direct booking.',
  de: 'Das Guthaben wird von Ihrer nächsten Direktbuchung abgezogen.',
  pl: 'Kredyt odejmiemy od następnej rezerwacji bezpośredniej.',
  uk: 'Кредит відніметься від вашого наступного прямого бронювання.',
  'zh-Hant': '餘額會從您下一次直接預訂的房價扣除。',
  es: 'El crédito se descuenta de su próxima reserva directa.',
  fr: 'Le crédit est déduit de votre prochaine réservation directe.',
  it: 'Il credito si detrae dalla prossima prenotazione diretta.',
  pt: 'O crédito é descontado da sua próxima reserva direta.',
  sv: 'Krediten dras av från er nästa direktbokning.',
  hu: 'A kreditet a következő közvetlen foglalás árából vonjuk le.',
  da: 'Kreditten trækkes fra jeres næste direkte booking.',
  fi: 'Krediitti vähennetään seuraavasta suorasta varauksesta.',
};

const VETA_UPLATNEN: Record<GuideLang, string> = {
  cs: 'uplatněn kredit {kc}',
  en: 'credit applied {kc}',
  de: 'Guthaben angerechnet {kc}',
  pl: 'użyty kredyt {kc}',
  uk: 'зараховано кредит {kc}',
  'zh-Hant': '已使用餘額 {kc}',
  es: 'crédito aplicado {kc}',
  fr: 'crédit utilisé {kc}',
  it: 'credito applicato {kc}',
  pt: 'crédito aplicado {kc}',
  sv: 'kredit använd {kc}',
  hu: 'felhasznált kredit {kc}',
  da: 'kredit brugt {kc}',
  fi: 'käytetty krediitti {kc}',
};

function doplnKc(veta: string, kc: number): string {
  return veta.replaceAll('{kc}', formatKc(Math.max(0, Math.round(kc))));
}

/** Kolik se z ceny po slevě opravdu odečte. Zbytek kreditu zůstane na kartě. */
export function odpocetKreditu(cenaPoSleve: number, kreditVolny: number): number {
  const cena = Math.max(0, Math.round(cenaPoSleve));
  const kredit = Math.max(0, Math.round(kreditVolny));
  return Math.min(cena, kredit);
}

export function kUhradePoKreditu(cenaPoSleve: number, odpocet: number): number {
  return Math.max(0, Math.round(cenaPoSleve) - Math.max(0, Math.round(odpocet)));
}

/** Booking a Airbnb kredit na pobyt nedostanou. Přímá rezervace ano. */
export function maSeOdecistKredit(zdroj: string | null | undefined): boolean {
  return /přím|prim[aá]|direct|^web$/i.test(String(zdroj || '').trim());
}

export function vetaKredituNaCene(lang: string, kc: number): string {
  return doplnKc(L(VETA_ODECTU, lang), kc);
}

export function vetaKUhrade(lang: string, kc: number): string {
  return doplnKc(L(VETA_UHRADA, lang), kc);
}

export function vetaKreditPristiPobyt(lang: string): string {
  return L(VETA_PRISTI, lang);
}

export function vetaUplatnenKredit(lang: string, kc: number): string {
  return doplnKc(L(VETA_UPLATNEN, lang), kc);
}

const ROZPIS: Record<GuideLang, { cena: string; sleva: string; kredit: string; uhrada: string }> = {
  cs: { cena: 'Cena', sleva: 'Sleva', kredit: 'Kredit z doporučení', uhrada: 'K úhradě' },
  en: { cena: 'Price', sleva: 'Discount', kredit: 'Referral credit', uhrada: 'To pay' },
  de: { cena: 'Preis', sleva: 'Rabatt', kredit: 'Empfehlungsguthaben', uhrada: 'Zu zahlen' },
  pl: { cena: 'Cena', sleva: 'Rabat', kredit: 'Kredyt z polecenia', uhrada: 'Do zapłaty' },
  uk: { cena: 'Ціна', sleva: 'Знижка', kredit: 'Кредит з рекомендації', uhrada: 'До сплати' },
  'zh-Hant': { cena: '價格', sleva: '折扣', kredit: '推薦餘額', uhrada: '應付' },
  es: { cena: 'Precio', sleva: 'Descuento', kredit: 'Crédito por recomendación', uhrada: 'A pagar' },
  fr: { cena: 'Prix', sleva: 'Réduction', kredit: 'Crédit de recommandation', uhrada: 'À régler' },
  it: { cena: 'Prezzo', sleva: 'Sconto', kredit: 'Credito da raccomandazione', uhrada: 'Da pagare' },
  pt: { cena: 'Preço', sleva: 'Desconto', kredit: 'Crédito de recomendação', uhrada: 'A pagar' },
  sv: { cena: 'Pris', sleva: 'Rabatt', kredit: 'Rekommendationskredit', uhrada: 'Att betala' },
  hu: { cena: 'Ár', sleva: 'Kedvezmény', kredit: 'Ajánlói kredit', uhrada: 'Fizetendő' },
  da: { cena: 'Pris', sleva: 'Rabat', kredit: 'Anbefalingskredit', uhrada: 'At betale' },
  fi: { cena: 'Hinta', sleva: 'Alennus', kredit: 'Suosituskrediitti', uhrada: 'Maksettavaa' },
};

/**
 * Kredit se bere jen z ubytování po slevě. Městský poplatek zůstane celý
 * a přičte se až k částce k úhradě.
 */
export function kUhradeVcPoplatku(
  ubytovaniPoSleve: number,
  kredit: number,
  poplatek: number,
): { odpocet: number; uhrada: number } {
  const odpocet = odpocetKreditu(ubytovaniPoSleve, kredit);
  const ubyt = kUhradePoKreditu(ubytovaniPoSleve, odpocet);
  return { odpocet, uhrada: ubyt + Math.max(0, Math.round(poplatek)) };
}

/** Krátký rozpis. Poslední část je k úhradě. */
export function castiRozpisuCeny(
  lang: string,
  opts: { cenaPred: number; slevaPct: number; slevaKc: number; kreditKc: number; kUhrade: number },
): string[] {
  const p = ROZPIS[(JAZYKY as string[]).includes(lang) ? (lang as GuideLang) : 'en'];
  const casti = [`${p.cena} ${formatKc(opts.cenaPred)}`];
  if (opts.slevaKc > 0 && opts.slevaPct > 0) {
    casti.push(`${p.sleva} ${opts.slevaPct} % −${formatKc(opts.slevaKc)}`);
  }
  if (opts.kreditKc > 0) casti.push(`${p.kredit} −${formatKc(opts.kreditKc)}`);
  casti.push(`${p.uhrada} ${formatKc(opts.kUhrade)}`);
  return casti;
}

export function rozpisCenyJednouVetou(
  lang: string,
  opts: { cenaPred: number; slevaPct: number; slevaKc: number; kreditKc: number; kUhrade: number },
): string {
  return castiRozpisuCeny(lang, opts).join(' · ');
}

function dnesYmd(): string {
  return new Date().toISOString().slice(0, 10);
}

function volnyDil(k: KlientKredit, den: string): number {
  if (k.platnostDo && k.platnostDo < den) return 0;
  return Math.max(0, Math.round(k.castka) - Math.round(k.pouzito || 0) - Math.round(k.rezervovano || 0));
}

function poradiNejstarsi(karta: KlientKarta): KlientKredit[] {
  return [...karta.kredit].sort(
    (a, b) => a.vznik.localeCompare(b.vznik) || a.platnostDo.localeCompare(b.platnostDo),
  );
}

/** Drží kredit na kartě, ať ho druhá otevřená poptávka nevidí. Nejstarší díl první. */
export function rezervujNaKarte(karta: KlientKarta, kc: number, den = dnesYmd()): number {
  let zbyva = Math.max(0, Math.round(kc));
  let vzato = 0;
  for (const dil of poradiNejstarsi(karta)) {
    if (zbyva <= 0) break;
    const volno = volnyDil(dil, den);
    const ber = Math.min(volno, zbyva);
    if (ber <= 0) continue;
    dil.rezervovano = Math.round(dil.rezervovano || 0) + ber;
    zbyva -= ber;
    vzato += ber;
  }
  return vzato;
}

export function uvolniNaKarte(karta: KlientKarta, kc: number): number {
  let zbyva = Math.max(0, Math.round(kc));
  let vraceno = 0;
  for (const dil of poradiNejstarsi(karta)) {
    if (zbyva <= 0) break;
    const drzi = Math.max(0, Math.round(dil.rezervovano || 0));
    const ber = Math.min(drzi, zbyva);
    if (ber <= 0) continue;
    dil.rezervovano = drzi - ber;
    zbyva -= ber;
    vraceno += ber;
  }
  return vraceno;
}

/** Rezervaci přesune do pouzito. Nejstarší díl první, platí 24 měsíců. */
export function spotrebujNaKarte(karta: KlientKarta, kc: number): number {
  let zbyva = Math.max(0, Math.round(kc));
  let snedeno = 0;
  for (const dil of poradiNejstarsi(karta)) {
    if (zbyva <= 0) break;
    const drzi = Math.max(0, Math.round(dil.rezervovano || 0));
    const ber = Math.min(drzi, zbyva);
    if (ber <= 0) continue;
    dil.rezervovano = drzi - ber;
    dil.pouzito = Math.round(dil.pouzito || 0) + ber;
    zbyva -= ber;
    snedeno += ber;
  }
  return snedeno;
}

