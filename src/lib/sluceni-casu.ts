import { priplatekProCas } from './priplatek-prijezd';
import type { RezervaceRecord } from './store';
import { CASY_VYBERU } from './vstup-pruvodce';

/** Okno pro přidání kolem už vybraného času. */
export const SLUCENI_OKNO_MIN = 15;
/** Mrtvá zóna na každou stranu mimo okno. Tyto časy se nenabízejí. */
export const SLUCENI_ZONA_MIN = 90;

const KONEC_BEZNEHO = 20 * 60;

export type HostSlouceni = {
  rezervace: string;
  apartman: string | null;
  prijezd: string | null;
  casPrijezdu: string | null;
  stav: string;
  nedojezdKdy?: string | null;
  predano?: string | null;
};

function minuty(cas: string): number | null {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(cas)) return null;
  const [h, m] = cas.split(':').map(Number);
  return h * 60 + m;
}

/** V1 až V5 jsou Nádražní. V6 River Dream se počítá zvlášť. */
export function stejnaAdresaPrijezdu(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  if (a === 'V6' || b === 'V6') return a === b;
  return true;
}

export function bezneCasyPrijezdu(): string[] {
  return CASY_VYBERU.filter((cas) => !priplatekProCas(cas));
}

function casSePocita(cas: string | null | undefined): cas is string {
  const m = cas ? minuty(cas) : null;
  return m != null && m <= KONEC_BEZNEHO;
}

/** Časy ostatních hostů téhož dne a stejné adresy. */
export function vybraneCasyDne(ja: HostSlouceni, zaznamy: HostSlouceni[]): string[] {
  if (!ja.prijezd || !ja.apartman) return [];
  const ven: string[] = [];
  for (const host of zaznamy) {
    if (host.rezervace === ja.rezervace) continue;
    if (host.stav === 'zruseno' || host.nedojezdKdy || host.predano) continue;
    if (host.prijezd !== ja.prijezd) continue;
    if (!stejnaAdresaPrijezdu(ja.apartman, host.apartman)) continue;
    if (!casSePocita(host.casPrijezdu)) continue;
    ven.push(host.casPrijezdu);
  }
  return ven;
}

/** Střed zóny. Čas do 15 minut od už vzniklého středu novou zónu nevytvoří. */
export function stredySlouceni(casy: string[]): number[] {
  const serazene = [...new Set(casy)].map(minuty).filter((m): m is number => m != null).sort((a, b) => a - b);
  const stredy: number[] = [];
  for (const m of serazene) {
    if (stredy.every((stred) => Math.abs(m - stred) > SLUCENI_OKNO_MIN)) stredy.push(m);
  }
  return stredy;
}

function vOkne(m: number, stredy: number[]): boolean {
  return stredy.some((stred) => Math.abs(m - stred) <= SLUCENI_OKNO_MIN);
}

function vMrtveZone(m: number, stredy: number[]): boolean {
  if (vOkne(m, stredy)) return false;
  return stredy.some((stred) => {
    const d = Math.abs(m - stred);
    return d > SLUCENI_OKNO_MIN && d <= SLUCENI_ZONA_MIN;
  });
}

/**
 * Časy 14:00–20:00, které se hostovi nabídnou.
 * null = ten den ještě nikdo čas nevybral, nabídka zůstane jako dnes.
 * Časy jdou po sobě od 14:00. Mrtvá zóna se vynechá. Vlastní uložený čas zůstane vždy.
 */
export function casyPrijezduProHosta(ja: HostSlouceni, zaznamy: HostSlouceni[]): string[] | null {
  const stredy = stredySlouceni(vybraneCasyDne(ja, zaznamy));
  if (!stredy.length) return null;
  const bezne = bezneCasyPrijezdu();
  const nabidka: string[] = [];
  for (const cas of bezne) {
    const m = minuty(cas);
    if (m == null) continue;
    if (vOkne(m, stredy) || !vMrtveZone(m, stredy)) nabidka.push(cas);
  }
  const vlastni = ja.casPrijezdu && bezne.includes(ja.casPrijezdu) ? ja.casPrijezdu : null;
  if (vlastni && !nabidka.includes(vlastni)) {
    nabidka.push(vlastni);
    nabidka.sort();
  }
  return nabidka;
}

/** Stejná nabídka rozdělená jako v náhledu Clauda. null = první host ten den. */
export function skupinyPrijezduProHosta(
  ja: HostSlouceni,
  zaznamy: HostSlouceni[],
): { doporucene: string[]; dalsi: string[] } | null {
  const stredy = stredySlouceni(vybraneCasyDne(ja, zaznamy));
  if (!stredy.length) return null;
  const bezne = bezneCasyPrijezdu();
  const doporucene: string[] = [];
  const dalsi: string[] = [];
  for (const cas of bezne) {
    const m = minuty(cas);
    if (m == null) continue;
    if (vOkne(m, stredy)) doporucene.push(cas);
    else if (!vMrtveZone(m, stredy)) dalsi.push(cas);
  }
  const vlastni = ja.casPrijezdu && bezne.includes(ja.casPrijezdu) ? ja.casPrijezdu : null;
  if (vlastni && !doporucene.includes(vlastni) && !dalsi.includes(vlastni)) doporucene.push(vlastni);
  return { doporucene, dalsi };
}

/** Nový čas v mrtvé zóně server odmítne. Vlastní uložený čas, po 20:00 a dřívější příjezd ne. */
export function casPrijezduNeniVolny(ja: HostSlouceni, zaznamy: HostSlouceni[], cas: string): boolean {
  if (ja.casPrijezdu && ja.casPrijezdu === cas) return false;
  const m = minuty(cas);
  if (m == null || m < 14 * 60 || m > KONEC_BEZNEHO) return false;
  if (priplatekProCas(cas)) return false;
  const nabidka = casyPrijezduProHosta(ja, zaznamy);
  if (!nabidka) return false;
  return !nabidka.includes(cas);
}

export function hostSlouceniZ(rec: RezervaceRecord): HostSlouceni {
  return {
    rezervace: rec.rezervace,
    apartman: rec.apartman,
    prijezd: rec.prijezd,
    casPrijezdu: rec.casPrijezdu,
    stav: rec.stav,
    nedojezdKdy: rec.nedojezdKdy,
    predano: rec.predano,
  };
}
