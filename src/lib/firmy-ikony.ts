/**
 * Ikony v kruzích jako PNG. Stejná zlatá linka jako ve schváleném mailu.
 * Gmail a Outlook inline SVG nezobrazí.
 */

import { createHash } from 'crypto';
import { IKONA } from './firmy-vyhody';

/** Cesty, které jsou v kruzích a nejsou v balíku 30. */
export const CESTY_MIMO_BALIK = [
  'M20 6L9 17l-5-5',
  'M21 4H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM1 10h22',
  'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7',
  'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
];

export function vsechnyCestyIkon(): string[] {
  return [...new Set([...Object.values(IKONA), ...CESTY_MIMO_BALIK])];
}

export function souborIkony(d: string): string {
  return `${createHash('sha256').update(d).digest('hex').slice(0, 12)}.png`;
}

/** Náhled na localhostu bere soubor odtud. Ostrý mail bere club.vivienapartments.cz. */
export function urlIkonyKruhu(d: string, base: string): string {
  let root = 'https://club.vivienapartments.cz';
  try {
    const u = new URL(base);
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') root = u.origin;
  } catch {
    /* club */
  }
  return `${root}/email/ikony/${souborIkony(d)}`;
}
