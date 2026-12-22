import { jmenoUklidu, type KdoUklidil } from './dnesek';
import type { RezervaceRecord } from './store';

/** Pondělí a čtvrtek. Čistička vzduchu, mýdlo a šampon. */
export const UKLID_PRIPOMINKA_TEXT = 'Použijte čističku vzduchu. Doplňte mýdlo a šampon.';

export const UKLID_PRIPOMINKA_KARTA = 'Čistička, mýdlo a šampon';

export const UKLID_PRIPOMINKA_ZBYVA = 'čistička a mýdlo zbývá';

export const UKLID_PRIPOMINKA_DOTAZ = 'Čistička, mýdlo a šampon hotové?';

export function jeDenPripominkyUklidu(ymd: string): boolean {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return false;
  const den = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])).getUTCDay();
  return den === 1 || den === 4;
}

function dalsiDen(ymd: string): string | null {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** V pondělí a ve čtvrtek vždy. Když host v ten den ještě bydlel, až na konci pobytu, ať skončí kterýkoli den. */
export function maPripominkuUklidu(
  denUklidu: string,
  prijezd?: string | null,
  odjezd?: string | null,
): boolean {
  if (jeDenPripominkyUklidu(denUklidu)) return true;
  if (!prijezd || !odjezd || denUklidu !== odjezd) return false;
  let den = prijezd;
  while (den < odjezd) {
    if (jeDenPripominkyUklidu(den)) return true;
    const next = dalsiDen(den);
    if (!next || next <= den) return false;
    den = next;
  }
  return false;
}

function casPrahaKratky(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Prague',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(t));
  const hod = parts.find((p) => p.type === 'hour')?.value || '';
  const min = parts.find((p) => p.type === 'minute')?.value || '';
  if (!hod || !min) return '';
  return `${Number(hod)}:${min}`;
}

export function textPripominkyHotovo(kdy: string, kdo: KdoUklidil): string {
  const cas = casPrahaKratky(kdy);
  const jmeno = jmenoUklidu(kdo);
  return cas
    ? `${UKLID_PRIPOMINKA_KARTA} ✓ ${cas} · ${jmeno}`
    : `${UKLID_PRIPOMINKA_KARTA} ✓ · ${jmeno}`;
}

/** Stejné určení kdo jako u Uklizeno: pravoslav se ukládá jako Miluška. */
export function oznacPripominkuUklidu(
  rec: RezervaceRecord,
  kdo: KdoUklidil,
  now = new Date(),
): RezervaceRecord {
  const ulozit: KdoUklidil = kdo === 'pravoslav' ? 'miluska' : kdo;
  const co = ulozit === 'nikol' ? 'Čistička, mýdlo a šampon označila Nikol' : 'Čistička, mýdlo a šampon označila Miluška';
  return {
    ...rec,
    pripominkaUkliduKdy: now.toISOString(),
    pripominkaUkliduKdo: ulozit,
    historie: [...rec.historie, { cas: now.toISOString(), co }].slice(-40),
  };
}

export function vratPripominkuUklidu(rec: RezervaceRecord, now = new Date()): RezervaceRecord {
  return {
    ...rec,
    pripominkaUkliduKdy: null,
    pripominkaUkliduKdo: null,
    historie: [...rec.historie, { cas: now.toISOString(), co: 'Čistička, mýdlo a šampon vráceno' }].slice(-40),
  };
}

export type KartaPripominky = {
  rezervace: string;
  pripominka: boolean;
  pripominkaHotovo?: boolean;
};

/** Okno jen na záložce Dnes a jen dokud není Uděláno. Později schová byt do obnovení stránky. */
export function dalsiOknoPripominky<T extends KartaPripominky>(
  volba: 'dnes' | 'zitra' | 'pozitri',
  karty: T[],
  odlozene: Iterable<string> = [],
): T | null {
  if (volba !== 'dnes') return null;
  const skip = new Set(odlozene);
  return karty.find((k) => k.pripominka && !k.pripominkaHotovo && !skip.has(k.rezervace)) || null;
}
