import {
  HOUSE_GOOGLE_URL,
  PARKING_DRIVE_GOOGLE_URL,
  WALK_BACK_GOOGLE_URL,
} from './constants';
import {
  V6_DUM_LAT,
  V6_DUM_LON,
  V6_NAV_AUTEM,
  V6_NAV_PESKY,
  V6_NAV_ZASTAVKA,
  V6_PARK_LAT,
  V6_PARK_LON,
} from './lokalita';

export type NavDruh = 'v6-auto' | 'v6-pesky' | 'v6-mhd' | 'park-auto' | 'z-parkoviste' | 'k-domu';

function bodZOdkazu(url: string, klic: 'destination' | 'origin' | 'query'): string {
  const q = new URL(url).searchParams.get(klic) || '';
  return decodeURIComponent(q);
}

function apple(daddr: string, dirflg: 'd' | 'w' | 'r', saddr?: string): string {
  const start = saddr ? `saddr=${saddr}&` : '';
  return `https://maps.apple.com/?${start}daddr=${daddr}&dirflg=${dirflg}`;
}

/** Google odkaz, který zůstává na Androidu, na počítači a jako záloha na iPhonu. */
export function googleProDruh(druh: NavDruh): string {
  switch (druh) {
    case 'v6-auto':
      return V6_NAV_AUTEM;
    case 'v6-pesky':
      return V6_NAV_PESKY;
    case 'v6-mhd':
      return V6_NAV_ZASTAVKA;
    case 'park-auto':
      return PARKING_DRIVE_GOOGLE_URL;
    case 'z-parkoviste':
      return WALK_BACK_GOOGLE_URL;
    case 'k-domu':
      return HOUSE_GOOGLE_URL;
  }
}

/** Apple Mapy. U V6 MHD vede hromadná doprava až k domu, zastávka je na trase. */
export function appleProDruh(druh: NavDruh): string {
  switch (druh) {
    case 'v6-auto':
      return apple(`${V6_PARK_LAT},${V6_PARK_LON}`, 'd');
    case 'v6-pesky':
      return apple(`${V6_DUM_LAT},${V6_DUM_LON}`, 'w');
    case 'v6-mhd':
      return apple(`${V6_DUM_LAT},${V6_DUM_LON}`, 'r');
    case 'park-auto':
      return apple(bodZOdkazu(PARKING_DRIVE_GOOGLE_URL, 'destination'), 'd');
    case 'z-parkoviste':
      return apple(
        bodZOdkazu(WALK_BACK_GOOGLE_URL, 'destination'),
        'w',
        bodZOdkazu(WALK_BACK_GOOGLE_URL, 'origin'),
      );
    case 'k-domu':
      return apple(bodZOdkazu(HOUSE_GOOGLE_URL, 'query'), 'w');
  }
}

export function hlavniNav(druh: NavDruh, ios: boolean): string {
  return ios ? appleProDruh(druh) : googleProDruh(druh);
}

/** iPhone, iPad, iPod a iPadOS, který se hlásí jako Mac s dotykem. */
export function jeIosKlient(ua: string, dotyku: number): boolean {
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && dotyku > 1;
}
