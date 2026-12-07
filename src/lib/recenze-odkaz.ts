/**
 * Odkaz na recenze (web VIVIEN).
 * Od VIVIEN: „Co píší hosté, kteří u nás bydleli“ (29. 11. 2026).
 * Tip od hosta kamarádovi: „Co píšou hosté, kteří u nich bydleli“ (1A, 29. 11. 2026).
 */

import type { GuideLang } from './types';

const ZAKLAD = 'https://www.vivienapartments.cz';

/** Česká úvodní stránka webu. V mailu se ukáže jako vivienapartments.cz. */
export const ODKAZ_WEB = `${ZAKLAD}/cs`;
export const TEXT_WEB = 'vivienapartments.cz';

export type RecenzeHlas = 'vivien' | 'tip';

/** Locale na webu: cs / en / de, jinak en. */
export function localeRecenze(lang: GuideLang | null | undefined): 'cs' | 'en' | 'de' {
  if (lang === 'cs') return 'cs';
  if (lang === 'de') return 'de';
  return 'en';
}

export function odkazRecenze(lang: GuideLang | null | undefined = 'cs'): string {
  return `${ZAKLAD}/${localeRecenze(lang)}/recenze`;
}

/** Popisek odkazu, když píše VIVIEN. */
export const TEXT_RECENZE: Record<GuideLang, string> = {
  cs: 'Co píší hosté, kteří u nás bydleli',
  en: 'What guests who stayed with us write',
  de: 'Was Gäste schreiben, die bei uns gewohnt haben',
  pl: 'Co piszą goście, którzy u nas mieszkali',
  uk: 'Що пишуть гості, які у нас жили',
  'zh-Hant': '住過的旅客怎麼說',
  es: 'Qué escriben los huéspedes que se alojaron con nosotros',
  fr: 'Ce qu’écrivent les hôtes qui ont séjourné chez nous',
  it: 'Cosa scrivono gli ospiti che hanno soggiornato da noi',
  pt: 'O que escrevem os hóspedes que ficaram connosco',
  sv: 'Vad gäster som bott hos oss skriver',
  hu: 'Mit írnak a nálunk megszállt vendégek',
  da: 'Hvad gæster, der har boet hos os, skriver',
  fi: 'Mitä luonamme majoittuneet vieraat kirjoittavat',
};

/** Tip kamarádovi: host píše o VIVIEN („u nich“). Majitel 1A 29. 11. 2026. */
export const TEXT_RECENZE_TIP: Record<GuideLang, string> = {
  cs: 'Co píšou hosté, kteří u nich bydleli',
  en: 'What guests who stayed with them write',
  de: 'Was Gäste schreiben, die dort übernachtet haben',
  pl: 'Co piszą goście, którzy u nich mieszkali',
  uk: 'Що пишуть гості, які у них жили',
  'zh-Hant': '住過的旅客怎麼說',
  es: 'Qué escriben los huéspedes que se alojaron con ellos',
  fr: 'Ce qu’écrivent les hôtes qui ont séjourné chez eux',
  it: 'Cosa scrivono gli ospiti che hanno soggiornato da loro',
  pt: 'O que escrevem os hóspedes que ficaram com eles',
  sv: 'Vad gäster som bott hos dem skriver',
  hu: 'Mit írnak a náluk megszállt vendégek',
  da: 'Hvad gæster, der har boet hos dem, skriver',
  fi: 'Mitä heidän luonaan majoittuneet vieraat kirjoittavat',
};

export function textRecenze(
  lang: GuideLang | null | undefined = 'cs',
  hlas: RecenzeHlas = 'vivien',
): string {
  const mapa = hlas === 'tip' ? TEXT_RECENZE_TIP : TEXT_RECENZE;
  return (lang && mapa[lang]) || mapa.en;
}

/** Plain text: popisek + URL (WhatsApp, SMS, e-mail text). */
export function radekRecenzePlain(
  lang: GuideLang | null | undefined = 'cs',
  hlas: RecenzeHlas = 'vivien',
): string {
  return `${textRecenze(lang, hlas)}\n${odkazRecenze(lang)}`;
}

/** Připojí recenze na konec zprávy. */
export function sRecenziNaKonci(
  text: string,
  lang: GuideLang | null | undefined = 'cs',
  hlas: RecenzeHlas = 'vivien',
): string {
  const zaklad = (text || '').trim();
  const radek = radekRecenzePlain(lang, hlas);
  if (!zaklad) return radek;
  if (zaklad.includes(odkazRecenze(lang))) return zaklad;
  return `${zaklad}\n\n${radek}`;
}

/**
 * HTML řádek do e-mailů (tabulka). Zlatý odkaz, popisek je text odkazu.
 */
export function htmlRadekRecenze(
  lang: GuideLang | null | undefined = 'cs',
  opts?: { sans?: string; padding?: string; hlas?: RecenzeHlas; fontSize?: string },
): string {
  const sans = opts?.sans || 'Arial,Helvetica,sans-serif';
  const padding = opts?.padding || '10px 24px 8px';
  const fontSize = opts?.fontSize || '14px';
  const url = odkazRecenze(lang).replaceAll('"', '%22');
  const pop = textRecenze(lang, opts?.hlas || 'vivien')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
  return `<tr><td style="padding:${padding};font-family:${sans};font-size:${fontSize};line-height:1.45;text-align:center;">
    <a href="${url}" style="color:#c9a84c;text-decoration:underline;">${pop}</a>
  </td></tr>`;
}

/** Odkaz na web, bez tlačítka. */
export function htmlRadekWeb(opts?: { sans?: string; padding?: string }): string {
  const sans = opts?.sans || 'Arial,Helvetica,sans-serif';
  const padding = opts?.padding || '4px 24px 18px';
  return `<tr><td style="padding:${padding};font-family:${sans};font-size:14px;line-height:1.4;text-align:center;">
    <a href="${ODKAZ_WEB}" style="color:#c9a84c;text-decoration:underline;">${TEXT_WEB}</a>
  </td></tr>`;
}

/** Zlaté kulaté tlačítko na recenze (pro výběr zviditelnění). */
export function htmlTlacitkoRecenze(
  lang: GuideLang | null | undefined = 'cs',
  opts?: { sans?: string; padding?: string; hlas?: RecenzeHlas },
): string {
  const sans = opts?.sans || 'Arial,Helvetica,sans-serif';
  const padding = opts?.padding || '10px 24px 8px';
  const url = odkazRecenze(lang).replaceAll('"', '%22');
  const pop = textRecenze(lang, opts?.hlas || 'vivien')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
  return `<tr><td align="center" style="padding:${padding};">
    <table role="presentation" cellspacing="0" cellpadding="0"><tr>
      <td align="center" style="background:#c9a84c;border-radius:28px;">
        <a href="${url}" style="display:inline-block;padding:12px 22px;font-family:${sans};font-size:15px;line-height:1.3;color:#1a1510;text-decoration:none;border-radius:28px;font-weight:700;">${pop}</a>
      </td>
    </tr></table>
  </td></tr>`;
}
