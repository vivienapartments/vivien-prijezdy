/**
 * Názvy úrovní Clubu podle jazyka hosta.
 * V pravidlech zůstává čeština (přehled). Na kartě / v e-mailu hostovi překlad.
 */

import { t } from './i18n';
import type { GuideLang, LText } from './types';

type UrovenId = 'host' | 'staly' | 'bronz' | 'stribrny' | 'zlaty' | 'platinovy';

function L(
  cs: string,
  en: string,
  rest: Partial<Record<GuideLang, string>>,
): LText {
  return {
    cs,
    en,
    de: rest.de || en,
    pl: rest.pl || en,
    uk: rest.uk || en,
    'zh-Hant': rest['zh-Hant'] || en,
    es: rest.es || en,
    fr: rest.fr || en,
    it: rest.it || en,
    pt: rest.pt || en,
    sv: rest.sv || en,
    hu: rest.hu || en,
    da: rest.da || en,
    fi: rest.fi || en,
  };
}

const HOST: Record<UrovenId, LText> = {
  host: L('Náš host', 'Our guest', {
    de: 'Unser Gast',
    pl: 'Nasz gość',
    uk: 'Наш гість',
    'zh-Hant': '我們的貴賓',
    es: 'Nuestro huésped',
    fr: 'Notre hôte',
    it: 'Nostro ospite',
    pt: 'Nosso hóspede',
    sv: 'Vår gäst',
    hu: 'Vendégünk',
    da: 'Vores gæst',
    fi: 'Vieraamme',
  }),
  staly: L('Věrný host', 'Loyal guest', {
    de: 'Treuer Gast',
    pl: 'Lojalny gość',
    uk: 'Вірний гість',
    'zh-Hant': '忠實貴賓',
    es: 'Huésped fiel',
    fr: 'Hôte fidèle',
    it: 'Ospite fedele',
    pt: 'Hóspede fiel',
    sv: 'Trogen gäst',
    hu: 'Hűséges vendég',
    da: 'Trofast gæst',
    fi: 'Uskollinen vieras',
  }),
  bronz: L('Bronzový host', 'Bronze guest', {
    de: 'Bronze-Gast',
    pl: 'Gość Brązowy',
    uk: 'Бронзовий гість',
    'zh-Hant': '青銅貴賓',
    es: 'Huésped Bronce',
    fr: 'Hôte Bronze',
    it: 'Ospite Bronzo',
    pt: 'Hóspede Bronze',
    sv: 'Bronsgäst',
    hu: 'Bronz vendég',
    da: 'Bronze-gæst',
    fi: 'Pronssivieras',
  }),
  stribrny: L('Stříbrný host', 'Silver guest', {
    de: 'Silber-Gast',
    pl: 'Gość Srebrny',
    uk: 'Срібний гість',
    'zh-Hant': '白銀貴賓',
    es: 'Huésped Plata',
    fr: 'Hôte Argent',
    it: 'Ospite Argento',
    pt: 'Hóspede Prata',
    sv: 'Silvergäst',
    hu: 'Ezüst vendég',
    da: 'Sølv-gæst',
    fi: 'Hopeavieras',
  }),
  zlaty: L('Zlatý host', 'Gold guest', {
    de: 'Gold-Gast',
    pl: 'Gość Złoty',
    uk: 'Золотий гість',
    'zh-Hant': '黃金貴賓',
    es: 'Huésped Oro',
    fr: 'Hôte Or',
    it: 'Ospite Oro',
    pt: 'Hóspede Ouro',
    sv: 'Guldgäst',
    hu: 'Arany vendég',
    da: 'Guld-gæst',
    fi: 'Kultavieras',
  }),
  platinovy: L('Platinový host', 'Platinum guest', {
    de: 'Platin-Gast',
    pl: 'Gość Platynowy',
    uk: 'Платиновий гість',
    'zh-Hant': '白金貴賓',
    es: 'Huésped Platino',
    fr: 'Hôte Platine',
    it: 'Ospite Platino',
    pt: 'Hóspede Platina',
    sv: 'Platinagäst',
    hu: 'Platina vendég',
    da: 'Platin-gæst',
    fi: 'Platinavieras',
  }),
};

const FIRMA: Record<UrovenId, LText> = {
  host: L('Partner', 'Partner', {
    de: 'Partner',
    pl: 'Partner',
    uk: 'Партнер',
    'zh-Hant': '合作夥伴',
    es: 'Socio',
    fr: 'Partenaire',
    it: 'Partner',
    pt: 'Parceiro',
    sv: 'Partner',
    hu: 'Partner',
    da: 'Partner',
    fi: 'Kumppani',
  }),
  staly: L('Věrný partner', 'Loyal partner', {
    de: 'Treuer Partner',
    pl: 'Lojalny partner',
    uk: 'Вірний партнер',
    'zh-Hant': '忠實合作夥伴',
    es: 'Socio fiel',
    fr: 'Partenaire fidèle',
    it: 'Partner fedele',
    pt: 'Parceiro fiel',
    sv: 'Troget partner',
    hu: 'Hűséges partner',
    da: 'Trofast partner',
    fi: 'Uskollinen kumppani',
  }),
  bronz: L('Bronzový partner', 'Bronze partner', {
    de: 'Bronze-Partner',
    pl: 'Partner Brązowy',
    uk: 'Бронзовий партнер',
    'zh-Hant': '青銅合作夥伴',
    es: 'Socio Bronce',
    fr: 'Partenaire Bronze',
    it: 'Partner Bronzo',
    pt: 'Parceiro Bronze',
    sv: 'Bronspartner',
    hu: 'Bronz partner',
    da: 'Bronze-partner',
    fi: 'Pronssikumppani',
  }),
  stribrny: L('Stříbrný partner', 'Silver partner', {
    de: 'Silber-Partner',
    pl: 'Partner Srebrny',
    uk: 'Срібний партнер',
    'zh-Hant': '白銀合作夥伴',
    es: 'Socio Plata',
    fr: 'Partenaire Argent',
    it: 'Partner Argento',
    pt: 'Parceiro Prata',
    sv: 'Silverpartner',
    hu: 'Ezüst partner',
    da: 'Sølv-partner',
    fi: 'Hopeakumppani',
  }),
  zlaty: L('Zlatý partner', 'Gold partner', {
    de: 'Gold-Partner',
    pl: 'Partner Złoty',
    uk: 'Золотий партнер',
    'zh-Hant': '黃金合作夥伴',
    es: 'Socio Oro',
    fr: 'Partenaire Or',
    it: 'Partner Oro',
    pt: 'Parceiro Ouro',
    sv: 'Guldpartner',
    hu: 'Arany partner',
    da: 'Guld-partner',
    fi: 'Kultakumppani',
  }),
  platinovy: L('Platinový partner', 'Platinum partner', {
    de: 'Platin-Partner',
    pl: 'Partner Platynowy',
    uk: 'Платиновий партнер',
    'zh-Hant': '白金合作夥伴',
    es: 'Socio Platino',
    fr: 'Partenaire Platine',
    it: 'Partner Platino',
    pt: 'Parceiro Platina',
    sv: 'Platinapartner',
    hu: 'Platina partner',
    da: 'Platin-partner',
    fi: 'Platinakumppani',
  }),
};

function idUrovne(id: string): UrovenId {
  if (id in HOST) return id as UrovenId;
  return 'host';
}

/** Název úrovně pro hosta (osoba). */
export function nazevUrovneHost(id: string, lang: GuideLang): string {
  return t(HOST[idUrovne(id)], lang);
}

/** Název úrovně pro firmu. */
export function nazevUrovneFirma(id: string, lang: GuideLang): string {
  return t(FIRMA[idUrovne(id)], lang);
}

export function nazevUrovne(
  id: string,
  lang: GuideLang,
  jeFirma: boolean,
): string {
  return jeFirma ? nazevUrovneFirma(id, lang) : nazevUrovneHost(id, lang);
}

/** Krátký název bez „host“ / „partner“ (pro legendu ✓). */
export function nazevUrovneKratce(
  id: string,
  lang: GuideLang,
  jeFirma: boolean,
): string {
  const plny = nazevUrovne(id, lang, jeFirma);
  return (
    plny
      .replace(
        /\s+(host|partner|gast|gość|гість|huésped|hôte|ospite|hóspede|gäst|vendég|gæst|vieras|kumppani|гость)$/i,
        '',
      )
      .replace(/-(Gast|Partner)$/i, '')
      .trim() || plny
  );
}
