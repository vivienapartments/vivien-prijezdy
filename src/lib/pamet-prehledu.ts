import type { Zalozka } from './zalozky';

/** Kam se přehled vrátí po novém otevření aplikace. */
export const KLIC_POHLEDU = 'vivien-pohled';
/** Jiná stránka přehledu (poptávky, firmy…). */
export const KLIC_CESTY = 'vivien-cesta';

export type PametPohledu = {
  den: string;
  zalozka: Zalozka;
  pohledDomu: boolean;
  vybranyDen: string;
  karta: string | null;
  y: number;
};

const ZALOZKY: Zalozka[] = ['prijezdy', 'dluhy', 'hledat'];
const DEN = /^\d{4}-\d{2}-\d{2}$/;
/** Kotvy na Domů, ne číslo karty. */
const NEKARTA = new Set([
  'pohoda',
  'podekovani',
  'vse-pripraveno',
  'odsouhlasit-odjezdy',
  'faktury',
  'faktury-pozdeji',
  'brana',
  'predani-zpet',
]);

const CELE_CESTY = ['/prehled/poptavky', '/prehled/doporucitele', '/prehled/firmy', '/prehled/klienti'];

export function prazdnyPohled(dnes: string): PametPohledu {
  return { den: dnes, zalozka: 'prijezdy', pohledDomu: true, vybranyDen: dnes, karta: null, y: 0 };
}

/** Včerejší obrazovku nevrací. Neznámý zápis je celé Domů. */
export function normalizujPohled(raw: unknown, dnes: string): PametPohledu {
  const prazdny = prazdnyPohled(dnes);
  if (!raw || typeof raw !== 'object') return prazdny;
  const o = raw as Partial<PametPohledu>;
  if (o.den !== dnes) return prazdny;
  const zalozka = ZALOZKY.includes(o.zalozka as Zalozka) ? (o.zalozka as Zalozka) : 'prijezdy';
  const pohledDomu = o.pohledDomu !== false;
  const vybranyDen =
    !pohledDomu && typeof o.vybranyDen === 'string' && DEN.test(o.vybranyDen) ? o.vybranyDen : dnes;
  let karta: string | null = null;
  if (typeof o.karta === 'string') {
    const id = o.karta.trim().split(/[?&]/)[0];
    if (id && id.length <= 40 && !id.startsWith('odjezdy') && !NEKARTA.has(id)) karta = id;
  }
  const y = typeof o.y === 'number' && Number.isFinite(o.y) && o.y > 0 ? Math.min(20000, Math.round(o.y)) : 0;
  return { den: dnes, zalozka, pohledDomu, vybranyDen, karta, y };
}

/** Poptávky, doporučitelé, firmy a klienti. Samotné Domů řeší paměť pohledu. */
export function cestaKNavratu(cesta: string): string | null {
  try {
    const u = new URL(cesta, 'https://vivien.local');
    const pathname = u.pathname.replace(/\/$/, '') || '/prehled';
    if (pathname === '/prehled') return null;
    const ok = CELE_CESTY.some((p) => pathname === p || pathname.startsWith(`${p}/`));
    if (!ok) return null;
    return pathname + u.search + u.hash;
  } catch {
    return null;
  }
}
