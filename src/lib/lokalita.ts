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
      navigaceParkovani: `https://www.google.com/maps/dir/?api=1&destination=${V6_PARK_LAT},${V6_PARK_LON}&travelmode=driving`,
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
