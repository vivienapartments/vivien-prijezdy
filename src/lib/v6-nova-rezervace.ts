import { nightsBetween } from './dates';
import { formatRozsahPoptavky } from './poptavka-texty';
import type { RezervaceRecord } from './store';
import { upozorniMajitele } from './upozorneni';
import type { ProcessStore } from './store';

function sklonNoci(n: number): string {
  if (n === 1) return '1 noc';
  if (n >= 2 && n <= 4) return `${n} noci`;
  return `${n} nocí`;
}

function sklonOsob(n: number): string {
  if (n === 1) return '1 osoba';
  if (n >= 2 && n <= 4) return `${n} osoby`;
  return `${n} osob`;
}

function zdrojDoZpravy(zdroj: string | null | undefined): string | null {
  const s = (zdroj || '').trim();
  if (!s) return null;
  if (/booking/i.test(s)) return 'Booking';
  return s;
}

function pocetNoci(rec: Pick<RezervaceRecord, 'noci' | 'prijezd' | 'odjezd'>): number | null {
  if (typeof rec.noci === 'number' && rec.noci > 0) return rec.noci;
  if (rec.prijezd && rec.odjezd) return nightsBetween(rec.prijezd, rec.odjezd);
  return null;
}

/** Text do Telegramu při nové rezervaci River Dream. Majitel vybral 20. 12. 2026. */
export function textNoveRezervaceV6(
  rec: Pick<RezervaceRecord, 'prijezd' | 'odjezd' | 'noci' | 'osob' | 'zdroj'>,
): string {
  const radky = ['River Dream má novou rezervaci.'];
  const termin =
    rec.prijezd && rec.odjezd ? formatRozsahPoptavky(rec.prijezd, rec.odjezd, 'cs') : null;
  const noci = pocetNoci(rec);
  const osob = typeof rec.osob === 'number' && rec.osob > 0 ? rec.osob : null;
  const stred = [termin, noci ? sklonNoci(noci) : null, osob ? sklonOsob(osob) : null].filter(Boolean);
  if (stred.length) radky.push(`${stred.join(', ')}.`);
  const zdroj = zdrojDoZpravy(rec.zdroj);
  if (zdroj) radky.push(`${zdroj}.`);
  return radky.join('\n');
}

export function htmlTucne(text: string): string {
  const bezpecne = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<b>${bezpecne}</b>`;
}

/** Jen první založení karty V6. Staré karty a ostatní apartmány nic neposílají. */
export async function upozorniNovouRezervaciV6(
  store: ProcessStore,
  prev: RezervaceRecord | null,
  rec: RezervaceRecord,
): Promise<void> {
  if (prev) return;
  if (rec.apartman !== 'V6' || rec.stav === 'zruseno') return;
  const text = textNoveRezervaceV6(rec);
  try {
    await upozorniMajitele(store, text, `/prehled#${rec.rezervace}`, {
      telegram: 'automat',
      telegramHtml: htmlTucne(text),
    });
  } catch (err) {
    console.error('v6: nova rezervace', err instanceof Error ? err.message : err);
  }
}
