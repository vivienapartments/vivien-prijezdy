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
 * Jen Nikol. Ostatní druhy nechávají „Nikol a rodina VIVIEN“.
 * Jde to po sobě v čase pobytu, ne podle čísla rezervace.
 * Stejný druh vzkazu má pořád stejný podpis.
 */
const JEN_NIKOL = new Set<DruhPodpisu>([
  'checkin2',
  'checkinNedojezd',
  'pruvodceEmail',
  'denNerozbalen',
  'pruvodce3',
  'doklady',
  'brana2',
  'nedojezd',
  'odjezd',
  'pohoda',
  'shrnuti',
]);

const RODINA: Record<GuideLang, string> = {
  cs: 'Nikol a rodina VIVIEN',
  en: 'Nikol and the VIVIEN family',
  de: 'Nikol und Familie VIVIEN',
  pl: 'Nikol i rodzina VIVIEN',
  uk: 'Nikol і родина VIVIEN',
  'zh-Hant': 'Nikol 與 VIVIEN 家人',
  sv: 'Nikol och familjen VIVIEN',
  es: 'Nikol y la familia VIVIEN',
  hu: 'Nikol és a VIVIEN család',
  da: 'Nikol og familien VIVIEN',
  fi: 'Nikol ja VIVIEN-perhe',
  fr: 'Nikol et la famille VIVIEN',
  it: 'Nikol e la famiglia VIVIEN',
  pt: 'Nikol e a família VIVIEN',
};

export function podpisZpravy(druh: DruhPodpisu, lang: GuideLang | null | undefined): string {
  const l = lang && lang in RODINA ? lang : 'en';
  if (JEN_NIKOL.has(druh)) return 'Nikol';
  return RODINA[l];
}

/** Vymění poslední řádek (dlouhý podpis ve schváleném textu) za podpis toho vzkazu. */
export function sPodpisemNaKonci(text: string, druh: DruhPodpisu, lang: GuideLang | null | undefined): string {
  const podpis = podpisZpravy(druh, lang);
  const i = text.lastIndexOf('\n');
  if (i === -1) return podpis;
  return `${text.slice(0, i)}\n${podpis}`;
}
