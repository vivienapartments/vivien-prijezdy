import type { AptId, GuideLang, LText, StayFacts } from './types';

export function t(map: LText | undefined, lang: GuideLang): string {
  if (!map) return '';
  return (map[lang] || '').trim() || (map.en || '').trim() || (map.cs || '').trim();
}

export function fillPlaceholders(
  text: string,
  opts: {
    stani: number;
    kodZahrada: string;
    branaTelefon: string;
    stay: StayFacts;
  },
): string {
  const noci = opts.stay.noci == null ? 'XXX' : String(opts.stay.noci);
  const osob = opts.stay.osob == null ? 'XXX' : String(opts.stay.osob);
  const odhad =
    opts.stay.noci == null || opts.stay.osob == null
      ? 'XXX'
      : String(opts.stay.noci * opts.stay.osob * 50);
  return text
    .replaceAll('{{STANI}}', String(opts.stani))
    .replaceAll('{{KOD_ZAHRADA}} + #', opts.kodZahrada)
    .replaceAll('{{KOD_ZAHRADA}}', opts.kodZahrada)
    .replaceAll('{{BRANA_TELEFON}}', formatTelefonCs(opts.branaTelefon))
    .replaceAll('{{POPLATEK_NOCI}}', noci)
    .replaceAll('{{POPLATEK_OSOB}}', osob)
    .replaceAll('{{POPLATEK_ODHAD}}', odhad);
}

/** Čitelné +420 xxx xxx xxx, ať je číslo v textu vidět a jde ťuknout. */
export function formatTelefonCs(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toUpperCase() === 'DOPLNIT') return trimmed || raw;
  let digits = trimmed.replace(/\D/g, '');
  // Mezinárodní zápis 00420… stejně jako +420…
  if (digits.startsWith('00')) digits = digits.slice(2);
  let local = digits;
  if (local.startsWith('420') && local.length >= 12) local = local.slice(3);
  if (local.length !== 9) return trimmed;
  return `+420 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

export function apartmentTitle(
  nazev: { cs: string; en: string },
  lang: GuideLang,
): string {
  return lang === 'cs' ? `${nazev.cs} (${nazev.en})` : nazev.en;
}

export function photoSrc(foto: string | null | undefined): string | null {
  if (!foto) return null;
  return '/' + foto.replace(/^fotky\//, 'pruvodce/');
}

export type PhonePart = {
  text: string;
  /** Klikatelné číslo (tel:), jinak obyčejný text. */
  href?: string;
};

/** tel:+420… z zobrazeného čísla. */
export function toTelHref(display: string): string {
  let digits = display.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('420') && digits.length >= 12) return `tel:+${digits}`;
  if (digits.length === 9) return `tel:+420${digits}`;
  return `tel:+${digits}`;
}

/**
 * Rozdělí text a telefonní čísla (+420 / 00420, s mezerami i bez)
 * na části vhodné pro odkaz tel: na mobilu.
 */
export function phoneParts(raw: string): PhonePart[] {
  const re = /(?:\+|00)420(?:[\s\u00a0]*\d{3}){3}|(?:\+|00)420\d{9}/g;
  const out: PhonePart[] = [];
  let last = 0;
  for (const m of raw.matchAll(re)) {
    const start = m.index ?? 0;
    if (start > last) out.push({ text: raw.slice(last, start) });
    const matched = m[0];
    out.push({ text: formatTelefonCs(matched), href: toTelHref(matched) });
    last = start + matched.length;
  }
  if (last < raw.length) out.push({ text: raw.slice(last) });
  return out.length ? out : [{ text: raw }];
}

export function wifiPayload(ssid: string, password: string): string {
  const esc = (v: string) => v.replace(/([\\;,:"])/g, '\\$1');
  return `WIFI:T:WPA;S:${esc(ssid)};P:${esc(password)};;`;
}

export function parseApt(raw: string | null | undefined): AptId {
  const v = (raw || '').toUpperCase();
  if (v === 'V1' || v === 'V2' || v === 'V3' || v === 'V4' || v === 'V5' || v === 'V6') return v;
  return 'V1';
}

export function parseLang(raw: string | null | undefined): GuideLang {
  const v = raw || '';
  if (
    v === 'cs' ||
    v === 'en' ||
    v === 'de' ||
    v === 'pl' ||
    v === 'uk' ||
    v === 'zh-Hant' ||
    v === 'es' ||
    v === 'fr' ||
    v === 'it' ||
    v === 'pt' ||
    v === 'sv' ||
    v === 'hu' ||
    v === 'da' ||
    v === 'fi'
  ) {
    return v;
  }
  if (v === 'zh') return 'zh-Hant';
  return 'cs';
}
export function wifiHesloProApt(
  secrets: {
    WIFI_HESLO_V1: string;
    WIFI_HESLO_V2: string;
    WIFI_HESLO_V3: string;
    WIFI_HESLO_V4: string;
    WIFI_HESLO_V5: string;
    WIFI_HESLO_V6: string;
  },
  apt: AptId,
): string {
  switch (apt) {
    case 'V1':
      return secrets.WIFI_HESLO_V1;
    case 'V2':
      return secrets.WIFI_HESLO_V2;
    case 'V3':
      return secrets.WIFI_HESLO_V3;
    case 'V4':
      return secrets.WIFI_HESLO_V4;
    case 'V5':
      return secrets.WIFI_HESLO_V5;
    case 'V6':
      return secrets.WIFI_HESLO_V6;
  }
}