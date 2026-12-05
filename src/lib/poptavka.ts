/**
 * Poptávka dalšího pobytu (věrnost / firma / doporučitel).
 * Etapa 1: bez ostrých cen z Better Hotelu.
 */

import { apartmany, aptRecord } from './guide-data';
import { NIKOL_PHONE, PARKING_OWNER_PHONE } from './constants';
import { formatKc, tvarNoci } from './kalendar-texty';
import { odkazSmsPodekovani } from './podekovani';
import { doporucitelUiTexty } from './poptavka-doporucitel-ui';
import { formatRozsahPoptavky } from './poptavka-texty';
import { nactiPoptavkaStav, type PoptavkaStav } from './poptavka-vyrizeni';
import type { AptId, GuideLang } from './types';
import { APT_IDS } from './types';
import { odkazWhatsApp } from './whatsapp-zprava';

export type PoptavkaZdroj = 'vernost' | 'firma' | 'doporucitel' | 'obecna';

export type PoptavkaKanal = 'formular' | 'whatsapp' | 'sms';

export type { PoptavkaStav };

export type PoptavkaZaznam = {
  id: string;
  cas: string;
  zdroj: PoptavkaZdroj;
  firmaKod: string | null;
  firmaNazev: string | null;
  doporucitelKod: string | null;
  rezervace: string | null;
  jmeno: string;
  telefon: string;
  /** Skutečný e-mail hosta (z potvrzení / NEJDE). Příště se předvyplní. */
  email?: string | null;
  prijezd: string;
  odjezd: string;
  apartmany: AptId[];
  libovolnyApartman: boolean;
  doprava: 'auto' | 'pesky' | 'nevim' | null;
  poznamka: string;
  jazyk: GuideLang;
  /** Jak host pokračoval. Chybí = klasický formulář. */
  kanal?: PoptavkaKanal | null;
  stav: PoptavkaStav;
  /** Apartmán držený předběžně v obsazenosti. */
  blokApt?: AptId | null;
  /** Lhůta pro odpověď hosta (ISO). */
  lhutaDo?: string | null;
  navrhMajitele?: string | null;
  pripominkaPosledni?: string | null;
  pripominkaNocniPocet?: number;
  /** Zkušební poptávka (bez Telegram připomínek). */
  zkouska?: boolean;
  /** Cena za pobyt před slevou (Kč), jak ji host viděl při odeslání. */
  cenaKc?: number | null;
  /** Cena po slevě 5 % (Kč). Null = bez slevy. */
  cenaSeSlevouKc?: number | null;
  /** Kolik kreditu z doporučení se z ceny odečte. Po slevě, nanejvýš do ceny pobytu. */
  kreditKc?: number | null;
  /** Karta klienta, na které kredit držíme. */
  kreditKlientId?: string | null;
  /** rezervovano = otevřená poptávka, spotrebovano = pobyt potvrzen. */
  kreditStav?: 'rezervovano' | 'spotrebovano' | 'uvolneno' | 'vypnuto' | null;
  /** Tajný odkaz na hezké potvrzení (WhatsApp / SMS). */
  potvrzeniToken?: string | null;
};

/** Firmy spravujeme tady (kód v odkazu ?f=). Hesla tu nejsou. */
export const POPTAVKA_FIRMY: Record<string, { nazev: string }> = {
  raccoon: { nazev: 'RACCOON' },
};

export const POPTAVKA_SLEVA_PCT = 5;

export const POPTAVKA_TEL_HOVOR = NIKOL_PHONE;
export const POPTAVKA_TEL_ZALOHA = PARKING_OWNER_PHONE;
/** WhatsApp / SMS na pracovní číslo VIVIEN (stejné jako u hostů). */
export const POPTAVKA_TEL_ZPRAVY = PARKING_OWNER_PHONE;

/** Telefon z karty hosta pro předvyplnění poptávky (check-in, jinak z rezervace). */
export function telefonZKarty(rec: {
  telefon?: string | null;
  telefonRezervace?: string | null;
} | null | undefined): string {
  return (rec?.telefon || rec?.telefonRezervace || '').trim();
}

/** Jméno z karty hosta pro předvyplnění poptávky. */
export function jmenoZKarty(rec: { jmeno?: string | null } | null | undefined): string {
  return (rec?.jmeno || '').trim();
}

/** Doplní chybějící jméno/telefon u věrné poptávky z karty rezervace. */
export function doplnKontaktZKarty(
  z: Pick<PoptavkaZaznam, 'jmeno' | 'telefon' | 'rezervace'>,
  rec: {
    jmeno?: string | null;
    telefon?: string | null;
    telefonRezervace?: string | null;
  } | null | undefined,
): { jmeno: string; telefon: string; zmeneno: boolean } {
  const jmeno = (z.jmeno || '').trim() || jmenoZKarty(rec);
  const telefon = (z.telefon || '').trim() || telefonZKarty(rec);
  return {
    jmeno,
    telefon,
    zmeneno: jmeno !== (z.jmeno || '').trim() || telefon !== (z.telefon || '').trim(),
  };
}

export function normalizujKod(raw: string | null | undefined): string {
  return (raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 40);
}

export function firmaZKodu(kod: string | null | undefined): { kod: string; nazev: string } | null {
  const k = normalizujKod(kod);
  if (!k) return null;
  const f = POPTAVKA_FIRMY[k];
  if (!f) return null;
  return { kod: k, nazev: f.nazev };
}

export function ymdDnesPraha(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function jeYmd(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

/** Příjezd nejdřív dnes (Praha), odjezd po příjezdu. */
export function overTerminy(
  prijezd: string,
  odjezd: string,
  dnes = ymdDnesPraha(),
): { ok: true } | { ok: false; duvod: 'format' | 'minulost' | 'poradi' } {
  if (!jeYmd(prijezd) || !jeYmd(odjezd)) return { ok: false, duvod: 'format' };
  if (prijezd < dnes) return { ok: false, duvod: 'minulost' };
  if (odjezd <= prijezd) return { ok: false, duvod: 'poradi' };
  return { ok: true };
}

export function nociMezi(prijezd: string, odjezd: string): number {
  if (!jeYmd(prijezd) || !jeYmd(odjezd)) return 0;
  const a = Date.parse(`${prijezd}T12:00:00Z`);
  const b = Date.parse(`${odjezd}T12:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  return Math.round((b - a) / 86_400_000);
}

export function nazevApartmanuCs(id: AptId): string {
  const a = apartmany.find((x) => x.id === id);
  return a?.nazev.cs || id;
}

export function formatDatumCs(ymd: string): string {
  if (!jeYmd(ymd)) return ymd;
  const [y, m, d] = ymd.split('-');
  return `${Number(d)}. ${Number(m)}. ${y}`;
}

export function filtrApartmany(ids: string[]): AptId[] {
  const out: AptId[] = [];
  for (const raw of ids) {
    const id = String(raw || '').toUpperCase() as AptId;
    if ((APT_IDS as readonly string[]).includes(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

export type PoptavkaVstup = {
  zdroj: PoptavkaZdroj;
  firmaKod?: string | null;
  firmaNazev?: string | null;
  doporucitelKod?: string | null;
  rezervace?: string | null;
  jmeno: string;
  telefon: string;
  prijezd: string;
  odjezd: string;
  apartmany?: string[];
  libovolnyApartman?: boolean;
  doprava?: string | null;
  poznamka?: string;
  jazyk?: GuideLang;
  /** Cena za pobyt v Kč (už se slevou, pokud platí). */
  cenaKc?: number | null;
  /** Je uplatněná sleva 5 %. */
  cenaSeSlevou?: boolean;
};

export function sestavZpravuPoptavky(v: PoptavkaVstup): string {
  const kdo =
    v.zdroj === 'firma' && v.firmaNazev
      ? v.firmaNazev
      : v.zdroj === 'vernost' && v.rezervace
        ? `věrný host · rezervace ${v.rezervace}`
        : v.zdroj === 'doporucitel' && v.doporucitelKod
          ? `doporučitel ${v.doporucitelKod}`
          : 'poptávka z webu';
  const apts = filtrApartmany(v.apartmany || []);
  const aptText = v.libovolnyApartman
    ? 'apartmán libovolný (doporučíme)'
    : apts.length
      ? apts.map(nazevApartmanuCs).join(', ')
      : 'apartmán neuveden';
  const noci = nociMezi(v.prijezd, v.odjezd);
  const termin = `${formatDatumCs(v.prijezd)}–${formatDatumCs(v.odjezd)}${noci ? ` (${noci} noci)` : ''}`;
  const doprava =
    v.doprava === 'auto' ? 'přijede autem' : v.doprava === 'pesky' ? 'přijede pěšky' : '';
  const maCenu = typeof v.cenaKc === 'number' && v.cenaKc > 0;
  const radky = [
    `Dobrý den, ${kdo}.`,
    `Poptávka ubytování: ${aptText}, ${termin}.`,
    `${(v.jmeno || '').trim() || 'bez jména'}, ${(v.telefon || '').trim() || 'bez telefonu'}.`,
  ];
  if (maCenu) {
    const sleva =
      v.cenaSeSlevou || v.zdroj === 'vernost' || v.zdroj === 'doporucitel'
        ? ` (sleva ${POPTAVKA_SLEVA_PCT} %)`
        : '';
    radky.push(`Cena za pobyt ${Math.round(v.cenaKc!)} Kč${sleva}.`);
  } else {
    radky.push(
      `Sleva ${POPTAVKA_SLEVA_PCT} % (věrnostní / partnerská cesta). Cenu dopočítáme.`,
    );
  }
  if (doprava) radky.push(doprava.charAt(0).toUpperCase() + doprava.slice(1) + '.');
  const poz = (v.poznamka || '').trim();
  if (poz) radky.push(`Poznámka: ${poz.slice(0, 300)}`);
  let text = radky.join(' ');
  if (v.zdroj === 'doporucitel') {
    const z = doporucitelUiTexty(v.jazyk || 'cs').zpravaDoporuceni;
    text = `${text} ${z}`;
  }
  return text;
}

export function odkazWaPoptavky(text: string): string {
  const wa = POPTAVKA_TEL_ZPRAVY.replace(/\D/g, '');
  return odkazWhatsApp(wa, text);
}

export function odkazSmsPoptavky(text: string, ios: boolean): string {
  return odkazSmsPodekovani(POPTAVKA_TEL_ZPRAVY, text, ios);
}

export type TelegramPoptavkaOpts = {
  cenaKc?: number | null;
  seSlevouKc?: number | null;
  slevaPct?: number | null;
  doporucitelJmeno?: string | null;
};

export function textTelegramPoptavky(z: PoptavkaZaznam, opts: TelegramPoptavkaOpts = {}): string {
  const noci = nociMezi(z.prijezd, z.odjezd);
  const termin = `${formatRozsahPoptavky(z.prijezd, z.odjezd, 'cs')} · ${tvarNoci(noci, 'cs')}`;
  const apt = z.libovolnyApartman
    ? 'libovolný apartmán'
    : z.apartmany.length
      ? z.apartmany.map((id) => aptRecord(id).nazev.cs).join(', ')
      : '?';
  let odkud = 'web';
  if (z.zdroj === 'vernost') odkud = 'věrný host';
  else if (z.zdroj === 'firma') odkud = `firma: ${z.firmaNazev || z.firmaKod || '?'}`;
  else if (z.zdroj === 'doporucitel') {
    odkud = `doporučení od: ${opts.doporucitelJmeno || z.doporucitelKod || '?'}`;
  }
  const radky = [`Poptávka: ${z.jmeno}`, termin, apt];
  if (opts.seSlevouKc != null && opts.slevaPct != null && opts.slevaPct > 0 && opts.cenaKc != null) {
    radky.push(
      `${formatKc(opts.cenaKc)}, se slevou ${opts.slevaPct} % ${formatKc(opts.seSlevouKc)}`,
    );
  } else if (opts.seSlevouKc != null && opts.slevaPct != null && opts.slevaPct > 0) {
    radky.push(`${formatKc(opts.seSlevouKc)}, sleva ${opts.slevaPct} %`);
  } else if (opts.cenaKc != null) {
    radky.push(formatKc(opts.cenaKc));
  }
  radky.push(odkud, `jazyk: ${z.jazyk}`, z.telefon);
  if (z.poznamka.trim()) radky.push(`poznámka: ${z.poznamka.trim().slice(0, 200)}`);
  if (z.kanal === 'whatsapp') radky.push('host pokračuje na WhatsApp');
  if (z.kanal === 'sms') radky.push('host pokračuje na SMS');
  let text = radky.join('\n');
  if (z.rezervace && /^TEST/i.test(z.rezervace)) text = `ZKOUŠKA\n${text}`;
  return text;
}

export function novyIdPoptavky(now = new Date()): string {
  return `p${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function nactiPoptavkySeznam(raw: unknown): PoptavkaZaznam[] {
  if (!Array.isArray(raw)) return [];
  const out: PoptavkaZaznam[] = [];
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const id = typeof r.id === 'string' ? r.id : '';
    const cas = typeof r.cas === 'string' ? r.cas : '';
    const jmeno = typeof r.jmeno === 'string' ? r.jmeno.trim() : '';
    const telefon = typeof r.telefon === 'string' ? r.telefon.trim() : '';
    const prijezd = typeof r.prijezd === 'string' ? r.prijezd : '';
    const odjezd = typeof r.odjezd === 'string' ? r.odjezd : '';
    if (!id || !cas || !jeYmd(prijezd) || !jeYmd(odjezd)) continue;
    const zdroj =
      r.zdroj === 'vernost' || r.zdroj === 'firma' || r.zdroj === 'doporucitel' || r.zdroj === 'obecna'
        ? r.zdroj
        : 'obecna';
    const doprava =
      r.doprava === 'auto' || r.doprava === 'pesky' || r.doprava === 'nevim' ? r.doprava : null;
    out.push({
      id,
      cas,
      zdroj,
      firmaKod: typeof r.firmaKod === 'string' ? r.firmaKod : null,
      firmaNazev: typeof r.firmaNazev === 'string' ? r.firmaNazev : null,
      doporucitelKod: typeof r.doporucitelKod === 'string' ? r.doporucitelKod : null,
      rezervace: typeof r.rezervace === 'string' ? r.rezervace : null,
      jmeno: jmeno || '—',
      telefon: telefon || '—',
      email:
        typeof r.email === 'string' && r.email.includes('@')
          ? r.email.trim().slice(0, 120)
          : null,
      prijezd,
      odjezd,
      apartmany: filtrApartmany(Array.isArray(r.apartmany) ? r.apartmany.map(String) : []),
      libovolnyApartman: Boolean(r.libovolnyApartman),
      doprava,
      poznamka: typeof r.poznamka === 'string' ? r.poznamka.slice(0, 500) : '',
      jazyk: (typeof r.jazyk === 'string' ? r.jazyk : 'cs') as GuideLang,
      kanal:
        r.kanal === 'whatsapp' || r.kanal === 'sms' || r.kanal === 'formular' ? r.kanal : null,
      stav: nactiPoptavkaStav(r.stav),
      blokApt: filtrApartmany([String(r.blokApt || '')])[0] || null,
      lhutaDo: typeof r.lhutaDo === 'string' ? r.lhutaDo : null,
      navrhMajitele: typeof r.navrhMajitele === 'string' ? r.navrhMajitele.slice(0, 500) : null,
      pripominkaPosledni: typeof r.pripominkaPosledni === 'string' ? r.pripominkaPosledni : null,
      pripominkaNocniPocet:
        typeof r.pripominkaNocniPocet === 'number' && r.pripominkaNocniPocet >= 0
          ? Math.min(20, Math.floor(r.pripominkaNocniPocet))
          : 0,
      zkouska: r.zkouska === true,
      cenaKc:
        typeof r.cenaKc === 'number' && r.cenaKc > 0 ? Math.round(r.cenaKc) : null,
      cenaSeSlevouKc:
        typeof r.cenaSeSlevouKc === 'number' && r.cenaSeSlevouKc > 0
          ? Math.round(r.cenaSeSlevouKc)
          : null,
      kreditKc: typeof r.kreditKc === 'number' && r.kreditKc > 0 ? Math.round(r.kreditKc) : null,
      kreditKlientId: typeof r.kreditKlientId === 'string' && r.kreditKlientId ? r.kreditKlientId : null,
      kreditStav:
        r.kreditStav === 'rezervovano' ||
        r.kreditStav === 'spotrebovano' ||
        r.kreditStav === 'uvolneno' ||
        r.kreditStav === 'vypnuto'
          ? r.kreditStav
          : null,
      potvrzeniToken:
        typeof r.potvrzeniToken === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(r.potvrzeniToken)
          ? r.potvrzeniToken
          : null,
    });
    if (out.length >= 200) break;
  }
  return out;
}
