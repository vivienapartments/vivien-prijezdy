import type { GuideLang } from './types';

/** Druhy vzkazů, které hostovi v jednom pobytu posíláme. */
export type DruhPodpisu =
  | 'checkin'
  | 'checkin2'
  | 'checkin3'
  | 'checkinNedojezd'
  | 'neotevrel'
  | 'pruvodceEmail'
  | 'nerozbalen'
  | 'denNerozbalen'
  | 'pruvodce3'
  | 'denCas'
  | 'doklady'
  | 'brana'
  | 'brana2'
  | 'brana3'
  | 'nedojezd'
  | 'odjezd'
  | 'pohoda'
  | 'podekovani'
  | 'shrnuti'
  | 'pripraveno';

/**
 * Každý vzkaz hostovi končí stejně, bez křestního jména.
 * Stejný druh vzkazu má pořád stejný podpis.
 */
const RODINA: Record<GuideLang, string> = {
  cs: 'Rodina VIVIEN',
  en: 'The VIVIEN family',
  de: 'Familie VIVIEN',
  pl: 'Rodzina VIVIEN',
  uk: 'Родина VIVIEN',
  'zh-Hant': 'VIVIEN 全家',
  sv: 'Familjen VIVIEN',
  es: 'La familia VIVIEN',
  hu: 'A VIVIEN család',
  da: 'Familien VIVIEN',
  fi: 'VIVIEN-perhe',
  fr: 'La famille VIVIEN',
  it: 'La famiglia VIVIEN',
  pt: 'A família VIVIEN',
};

export function podpisZpravy(_druh: DruhPodpisu, lang: GuideLang | null | undefined): string {
  const l = lang && lang in RODINA ? lang : 'en';
  return RODINA[l];
}

/** Vymění poslední řádek (dlouhý podpis ve schváleném textu) za podpis toho vzkazu. */
export function sPodpisemNaKonci(text: string, druh: DruhPodpisu, lang: GuideLang | null | undefined): string {
  const podpis = podpisZpravy(druh, lang);
  const i = text.lastIndexOf('\n');
  if (i === -1) return podpis;
  return `${text.slice(0, i)}\n${podpis}`;
}
