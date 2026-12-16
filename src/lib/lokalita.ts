import {
  HOUSE_ADDRESS,
  HOUSE_GOOGLE_URL,
  PARKING_ADDRESS,
  PARKING_DRIVE_GOOGLE_URL,
} from './constants';

/** Přesný bod vchodu V6. 87C nahrazuje starší odhad. */
export const V6_DUM_LAT = 48.969502;
export const V6_DUM_LON = 14.467549;
export const V6_PARK_LAT = 48.969213;
export const V6_PARK_LON = 14.467438;

/** 89C. Bez startu, ať Google vezme místo, kde host právě je. */
export const V6_NAV_ZASTAVKA =
  'https://www.google.com/maps/dir/?api=1&destination=KOH-I-NOOR+-+U+Vod%C3%A1rny,+%C4%8Cesk%C3%A9+Bud%C4%9Bjovice&travelmode=transit';
export const V6_NAV_PESKY = `https://www.google.com/maps/dir/?api=1&destination=${V6_DUM_LAT},${V6_DUM_LON}&travelmode=walking`;
/** Průjezdní bod mimo most se zákazem vjezdu. Bod na Volejbalistů před domem Google stejně svedl do zákazu a zpět. */
export const V6_NAV_AUTEM =
  'https://www.google.com/maps/dir/?api=1&destination=48.969213,14.467438&waypoints=48.972002,14.465709&travelmode=driving';

export type Lokalita = {
  adresaDomu: string;
  navigaceDum: string;
  adresaParkovani: string;
  navigaceParkovani: string;
  brana: boolean;
};

/** V6 je na Volejbalistů a bránu nemá. V1–V5 zůstávají na Nádražní. */
export function maBranu(apt: string | null | undefined): boolean {
  return apt !== 'V6';
}

export function lokalita(apt: string | null | undefined): Lokalita {
  if (apt === 'V6') {
    return {
      adresaDomu: 'Volejbalistů 1782/7, České Budějovice',
      navigaceDum: `https://www.google.com/maps/dir/?api=1&destination=${V6_DUM_LAT},${V6_DUM_LON}`,
      adresaParkovani: 'Volejbalistů, místo č. 151',
      navigaceParkovani: V6_NAV_AUTEM,
      brana: false,
    };
  }
  return {
    adresaDomu: HOUSE_ADDRESS,
    navigaceDum: HOUSE_GOOGLE_URL,
    adresaParkovani: `${PARKING_ADDRESS}, České Budějovice`,
    navigaceParkovani: PARKING_DRIVE_GOOGLE_URL,
    brana: true,
  };
}
