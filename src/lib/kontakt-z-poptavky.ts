/**
 * Prázdný telefon a e-mail z poptávky. Nic hostovi neposílá.
 * Ruční údaj majitele se nepřepisuje.
 */
import type { PoptavkaZaznam } from './poptavka';
import { maRucni } from './rucni-pole';
import type { ProcessStore, RezervaceRecord } from './store';
import { normalizujTelefon } from './telefon';

const PRESKOCIT = new Set(['nejde', 'neozval_se']);

export function popisZPoptavky(cas: string): string {
  const t = Date.parse(cas);
  if (!Number.isFinite(t)) return 'z poptávky';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Prague',
    day: 'numeric',
    month: 'numeric',
  }).formatToParts(new Date(t));
  const den = parts.find((p) => p.type === 'day')?.value;
  const mes = parts.find((p) => p.type === 'month')?.value;
  if (!den || !mes) return 'z poptávky';
  return `z poptávky ${Number(den)}. ${Number(mes)}.`;
}

export function popisZMinulehoPobytu(prijezd: string | null | undefined): string {
  if (!prijezd || !/^\d{4}-\d{2}-\d{2}$/.test(prijezd)) return 'z minulého pobytu';
  const [y, m] = prijezd.split('-');
  return `z minulého pobytu ${Number(m)}/${y}`;
}

function telefonPoptavky(p: PoptavkaZaznam): string | null {
  const t = (p.telefon || '').trim();
  if (!t || t === '—' || t === '-' || t === 'bez telefonu') return null;
  return t;
}

function emailOk(email: string | null | undefined): string | null {
  const e = (email || '').trim();
  if (!e || !e.includes('@') || /booking|airbnb|expedia/i.test(e)) return null;
  return e;
}

function telefonZaznamu(rec: RezervaceRecord): string | null {
  return rec.telefon || rec.telefonRezervace || null;
}

function stejnyTelefon(a: string | null, b: string | null, narodnost?: string | null): boolean {
  if (!a || !b) return false;
  const ta = normalizujTelefon(a, narodnost);
  const tb = normalizujTelefon(b, narodnost);
  if (!ta || !tb) return false;
  return ta.ulozeny === tb.ulozeny;
}

export type DoplneniKontaktu = {
  rec: RezervaceRecord;
  zmeneno: boolean;
};

/**
 * Doplní jen prázdný telefon a e-mail. Stav rezervace nemění a nic neodesílá.
 */
export function doplnKontaktZPoptavky(
  rec: RezervaceRecord,
  popt: PoptavkaZaznam | null,
  minula: RezervaceRecord | null,
  cas: string,
): DoplneniKontaktu {
  if (!popt || !rec.poptavkaId || popt.id !== rec.poptavkaId) return { rec, zmeneno: false };
  if (PRESKOCIT.has(popt.stav)) return { rec, zmeneno: false };

  const out: RezervaceRecord = { ...rec };
  const casti: string[] = [];
  const telefonRucni = maRucni(rec, 'telefon') || maRucni(rec, 'telefonRezervace');
  const emailRucni = maRucni(rec, 'emailHosta');
  const zPoptTel = telefonPoptavky(popt);
  const zMinulaTel = minula ? telefonZaznamu(minula) : null;
  const zPoptEmail = emailOk(popt.email);
  const zMinulaEmail = minula ? emailOk(minula.emailHosta) : null;

  if (telefonRucni) {
    out.telefonDoplnenZ = null;
  } else if (!telefonZaznamu(rec)) {
    const telRaw = zPoptTel || zMinulaTel;
    const tel = telRaw ? normalizujTelefon(telRaw, rec.narodnost) : null;
    if (tel) {
      out.telefonRezervace = tel.ulozeny;
      out.telefonRezervaceWa = tel.wa;
      out.telefonRezervacePuvodni = tel.puvodni;
      out.telefonDoplnenZ = zPoptTel ? popisZPoptavky(popt.cas) : popisZMinulehoPobytu(minula?.prijezd);
      casti.push('telefon');
    }
  } else if (zPoptTel && stejnyTelefon(telefonZaznamu(rec), zPoptTel, rec.narodnost)) {
    out.telefonDoplnenZ = popisZPoptavky(popt.cas);
  } else if (zMinulaTel && stejnyTelefon(telefonZaznamu(rec), zMinulaTel, rec.narodnost)) {
    out.telefonDoplnenZ = popisZMinulehoPobytu(minula?.prijezd);
  }

  if (emailRucni) {
    out.emailDoplnenZ = null;
  } else if (!emailOk(rec.emailHosta)) {
    const email = zPoptEmail || zMinulaEmail;
    if (email) {
      out.emailHosta = email;
      out.emailDoplnenZ = zPoptEmail ? popisZPoptavky(popt.cas) : popisZMinulehoPobytu(minula?.prijezd);
      casti.push('e-mail');
    }
  } else if (zPoptEmail && emailOk(rec.emailHosta)?.toLowerCase() === zPoptEmail.toLowerCase()) {
    out.emailDoplnenZ = popisZPoptavky(popt.cas);
  } else if (zMinulaEmail && emailOk(rec.emailHosta)?.toLowerCase() === zMinulaEmail.toLowerCase()) {
    out.emailDoplnenZ = popisZMinulehoPobytu(minula?.prijezd);
  }

  if (popt.zdroj === 'vernost' && popt.rezervace && popt.rezervace !== rec.rezervace) {
    out.pevnaZKarty = popt.rezervace;
  }

  if (casti.length) {
    out.historie = [...out.historie, { cas, co: `Kontakt doplněn z poptávky (${casti.join(', ')})` }].slice(-40);
  }

  const zmeneno =
    out.telefonRezervace !== rec.telefonRezervace ||
    out.emailHosta !== rec.emailHosta ||
    (out.telefonDoplnenZ || null) !== (rec.telefonDoplnenZ || null) ||
    (out.emailDoplnenZ || null) !== (rec.emailDoplnenZ || null) ||
    (out.pevnaZKarty || null) !== (rec.pevnaZKarty || null) ||
    out.historie.length !== rec.historie.length;

  return { rec: zmeneno ? out : rec, zmeneno };
}

/** Při načtení přehledu. Zapíše jen prázdná pole. Hostovi nic neodešle. */
export async function ulozKontaktyZPoptavek(store: ProcessStore, cas: string): Promise<void> {
  if (typeof store.listPoptavky !== 'function' || typeof store.listRezervace !== 'function') return;
  const poptavky = await store.listPoptavky();
  if (!poptavky.length) return;
  const seznam = await store.listRezervace();
  const podleId = new Map(seznam.map((e) => [e.record.rezervace, e.record]));
  for (const e of seznam) {
    const rec = e.record;
    if (!rec.poptavkaId) continue;
    const popt = poptavky.find((p) => p.id === rec.poptavkaId) || null;
    const minula = popt?.rezervace ? podleId.get(popt.rezervace) || null : null;
    const vys = doplnKontaktZPoptavky(rec, popt, minula, cas);
    if (!vys.zmeneno) continue;
    try {
      await store.setRezervace(rec.rezervace, vys.rec);
    } catch {
      /* Na Preview se ostrá karta nezapisuje. Přehled tím nepadá. */
    }
  }
}
