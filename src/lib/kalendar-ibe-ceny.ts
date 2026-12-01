/**
 * Denní ceny z veřejného IBE Better Hotelu (stejné API jako rezervace na webu).
 * Ruční načtení v přehledu + automat 3× denně. Bez placeného Open API.
 */
import {
  sloucitKalendar,
  zajistiDen,
  type KalendarDenni,
} from './kalendar-denni';
import { KLIC_KALENDAR_IBE_AUTO, kalendarKlic } from './kalendar-klic';
import { nactiUlozenyKalendar, ulozKalendar } from './kalendar-uloziste';
import { ymdDnesPraha } from './poptavka';
import { hodinaPraha } from './poptavka-vyrizeni';
import type { ProcessStore } from './store';
import { APT_IDS, type AptId } from './types';

const BH_IBE_CLIENT = '0f8ac74aa8e08e7ccb2246428b46acff';
const BH_APP = 'https://app.better-hotel.com/api/ibe4';
const BH_PONS = 'https://pons.better-hotel.com/api/public/ibe4';

/** Max. nocí v jednom načtení (5 apartmánů × ~93 ≈ ~465 volání). */
export const IBE_CENY_MAX_DNU = 93;

/** Automat: kolik nocí dopředu (včetně dneška). */
export const IBE_AUTO_DNU = 90;

/** Hodiny Europe/Prague, kdy smí proběhnout automatické načtení (jednou za slot). */
export const IBE_AUTO_HODINY = [7, 14, 21] as const;

/**
 * IBE vrací cenu pro 2 osoby včetně městského poplatku (2 × 50 Kč).
 * Do kalendáře poptávky patří cena ubytování bez poplatku (jako xlsx).
 */
export const IBE_POPLATEK_2_OSOBY_KC = 100;

const NAZEV_NA_APT: Record<string, AptId> = {
  'Jemná harmonie': 'V1',
  'Zlatá rovnováha': 'V2',
  'Večerní elegance': 'V3',
  'Ušlechtilý kontrast': 'V4',
  'Pohodlí v tlumených tónech': 'V5',
};

type IbeRoom = { id: number; apt: AptId };

export type IbeCenyNahledRadek = {
  ymd: string;
  apt: AptId;
  pred: number | null;
  po: number;
};

export type IbeCenyVysledek = {
  patch: KalendarDenni;
  nacteno: number;
  dnu: number;
  bezCeny: number;
  zmeneno: number;
  nove: number;
  stejne: number;
  ukazy: IbeCenyNahledRadek[];
};

function ibeHeaders(json = false): HeadersInit {
  const h: Record<string, string> = {
    'X-Client': BH_IBE_CLIENT,
    'X-Lang': 'cs',
    'X-Currency': 'CZK',
    Accept: 'application/json',
  };
  if (json) h['Content-Type'] = 'application/json';
  return h;
}

function pridejDenYmd(ymd: string, dnu: number): string {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dnu);
  return d.toISOString().slice(0, 10);
}

/** Seznam nocí (příjezdových dat) včetně od i do. */
export function seznamNociIbe(od: string, doYmd: string): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(od) || !/^\d{4}-\d{2}-\d{2}$/.test(doYmd)) return [];
  if (doYmd < od) return [];
  const out: string[] = [];
  let cur = od;
  while (cur <= doYmd) {
    out.push(cur);
    cur = pridejDenYmd(cur, 1);
    if (out.length > IBE_CENY_MAX_DNU) break;
  }
  return out;
}

export function overRozmeziIbe(od: string, doYmd: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(od) || !/^\d{4}-\d{2}-\d{2}$/.test(doYmd)) {
    return 'Zadejte platné datum od a do.';
  }
  if (doYmd < od) return 'Datum do musí být po datu od.';
  const noci = seznamNociIbe(od, doYmd);
  if (!noci.length) return 'Prázdné rozmezí.';
  if (noci.length > IBE_CENY_MAX_DNU) {
    return `Najednou nejvýš ${IBE_CENY_MAX_DNU} dní. Zkraťte rozmezí.`;
  }
  return null;
}

async function nactiMistnosti(): Promise<{ rooms: IbeRoom[]; guestType: number }> {
  const res = await fetch(`${BH_APP}/defaults`, {
    method: 'POST',
    headers: ibeHeaders(true),
    body: '{}',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`IBE defaults ${res.status}`);
  const data = (await res.json()) as {
    room_types?: { id?: number; name?: { cs?: string } }[];
    defaults?: { guest_type?: number };
  };
  const rooms: IbeRoom[] = [];
  for (const r of data.room_types || []) {
    const name = r.name?.cs || '';
    const apt = NAZEV_NA_APT[name];
    if (apt && typeof r.id === 'number') rooms.push({ id: r.id, apt });
  }
  if (rooms.length < 5) {
    throw new Error('IBE nevrátilo všech 5 apartmánů.');
  }
  const guestType = data.defaults?.guest_type || 715;
  return { rooms, guestType };
}

/** Volné noci z veřejného availability (bez ceny). Chyba = zkusíme všechny noci. */
async function volneNoci(
  roomId: number,
  od: string,
  doYmd: string,
): Promise<Set<string> | null> {
  const url =
    `${BH_PONS}/availability?client=${BH_IBE_CLIENT}` +
    `&from=${od}&to=${doYmd}&persons=2&room_types_id=${roomId}`;
  try {
    const res = await fetch(url, { headers: ibeHeaders(), cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as { date?: string; availability?: boolean }[];
    if (!Array.isArray(data)) return null;
    const set = new Set<string>();
    for (const row of data) {
      if (row.availability && typeof row.date === 'string') set.add(row.date.slice(0, 10));
    }
    return set;
  } catch {
    return null;
  }
}

async function cenaNoci(
  roomId: number,
  ymd: string,
  guestType: number,
): Promise<number | null> {
  const next = pridejDenYmd(ymd, 1);
  const res = await fetch(`${BH_APP}/base-rates`, {
    method: 'POST',
    headers: ibeHeaders(true),
    body: JSON.stringify({
      arrival: ymd,
      departure: next,
      persons: 2,
      guest_list: [
        { guest_type_id: guestType, food_id: 0 },
        { guest_type_id: guestType, food_id: 0 },
      ],
      room_types_id: String(roomId),
    }),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { price?: number }[];
  if (!Array.isArray(data) || !data[0]) return null;
  const sPoplatkem = Math.round(Number(data[0].price) || 0);
  if (sPoplatkem <= 0) return null;
  const bez = sPoplatkem - IBE_POPLATEK_2_OSOBY_KC;
  return bez > 0 ? bez : null;
}

async function mapLimit<T, R>(
  polozky: T[],
  limit: number,
  fn: (x: T) => Promise<R>,
): Promise<R[]> {
  const out: R[] = new Array(polozky.length);
  let i = 0;
  async function worker() {
    while (i < polozky.length) {
      const idx = i++;
      out[idx] = await fn(polozky[idx]);
    }
  }
  const workers = Array.from({ length: Math.min(limit, polozky.length) }, () => worker());
  await Promise.all(workers);
  return out;
}

export function porovnejCenyIbe(
  stavajici: KalendarDenni,
  patch: KalendarDenni,
): Pick<IbeCenyVysledek, 'zmeneno' | 'nove' | 'stejne' | 'ukazy'> {
  let zmeneno = 0;
  let nove = 0;
  let stejne = 0;
  const zmeny: IbeCenyNahledRadek[] = [];
  const stejneRadky: IbeCenyNahledRadek[] = [];
  for (const [ymd, den] of Object.entries(patch)) {
    for (const apt of APT_IDS) {
      const po = den[apt]?.cena;
      if (po == null || po <= 0) continue;
      const pred = stavajici[ymd]?.[apt]?.cena ?? null;
      if (pred == null) {
        nove += 1;
        if (zmeny.length < 40) zmeny.push({ ymd, apt, pred, po });
      } else if (pred !== po) {
        zmeneno += 1;
        if (zmeny.length < 40) zmeny.push({ ymd, apt, pred, po });
      } else {
        stejne += 1;
        if (stejneRadky.length < 8) stejneRadky.push({ ymd, apt, pred, po });
      }
    }
  }
  const ukazy = [...zmeny, ...stejneRadky].slice(0, 40);
  return { zmeneno, nove, stejne, ukazy };
}

/**
 * Stáhne denní ceny z IBE pro rozmezí (včetně).
 * U nocí bez nabídky IBE cenu nepřepisuje (v patch není).
 */
export async function nactiCenyZIbe(
  od: string,
  doYmd: string,
  stavajici: KalendarDenni = {},
): Promise<IbeCenyVysledek> {
  const chybaRozmezi = overRozmeziIbe(od, doYmd);
  if (chybaRozmezi) throw new Error(chybaRozmezi);

  const noci = seznamNociIbe(od, doYmd);
  const { rooms, guestType } = await nactiMistnosti();

  const volnoPodleApt = new Map<AptId, Set<string> | null>();
  await Promise.all(
    rooms.map(async (r) => {
      volnoPodleApt.set(r.apt, await volneNoci(r.id, od, doYmd));
    }),
  );

  type Ukol = { roomId: number; apt: AptId; ymd: string };
  const ukoly: Ukol[] = [];
  for (const r of rooms) {
    const volno = volnoPodleApt.get(r.apt);
    for (const ymd of noci) {
      if (volno && !volno.has(ymd)) continue;
      ukoly.push({ roomId: r.id, apt: r.apt, ymd });
    }
  }

  const ceny = await mapLimit(ukoly, 6, async (u) => ({
    ...u,
    cena: await cenaNoci(u.roomId, u.ymd, guestType),
  }));

  const patch: KalendarDenni = {};
  let nacteno = 0;
  let bezCeny = 0;
  for (const c of ceny) {
    if (c.cena == null) {
      bezCeny += 1;
      continue;
    }
    const den = zajistiDen(patch, c.ymd);
    den[c.apt] = { ...den[c.apt], cena: c.cena };
    nacteno += 1;
  }

  const porov = porovnejCenyIbe(stavajici, patch);
  return {
    patch,
    nacteno,
    dnu: noci.length,
    bezCeny,
    ...porov,
  };
}

export type IbeAutoStav = {
  /** Např. 2026-12-01-7 */
  posledniSlot: string | null;
  nacteno: string | null;
  nactenoCeny: number;
  zmeneno: number;
  nove: number;
  chyba: string | null;
};

export const PRAZDNY_IBE_AUTO: IbeAutoStav = {
  posledniSlot: null,
  nacteno: null,
  nactenoCeny: 0,
  zmeneno: 0,
  nove: 0,
  chyba: null,
};

export async function nactiIbeAutoStav(store: ProcessStore): Promise<IbeAutoStav> {
  const raw = await store.getKv(kalendarKlic(KLIC_KALENDAR_IBE_AUTO));
  if (!raw) return { ...PRAZDNY_IBE_AUTO };
  try {
    const j = JSON.parse(raw) as Partial<IbeAutoStav>;
    return {
      posledniSlot: typeof j.posledniSlot === 'string' ? j.posledniSlot : null,
      nacteno: typeof j.nacteno === 'string' ? j.nacteno : null,
      nactenoCeny: typeof j.nactenoCeny === 'number' ? j.nactenoCeny : 0,
      zmeneno: typeof j.zmeneno === 'number' ? j.zmeneno : 0,
      nove: typeof j.nove === 'number' ? j.nove : 0,
      chyba: typeof j.chyba === 'string' ? j.chyba : null,
    };
  } catch {
    return { ...PRAZDNY_IBE_AUTO };
  }
}

async function ulozIbeAutoStav(store: ProcessStore, stav: IbeAutoStav): Promise<void> {
  await store.setKv(kalendarKlic(KLIC_KALENDAR_IBE_AUTO), JSON.stringify(stav));
}

/** Slot dneška pro danou hodinu, nebo null mimo 7 / 14 / 21. */
export function ibeAutoSlotId(now = new Date()): string | null {
  const h = hodinaPraha(now);
  if (!(IBE_AUTO_HODINY as readonly number[]).includes(h)) return null;
  return `${ymdDnesPraha(now)}-${h}`;
}

export type IbeAutoVysledek =
  | { probehlo: false; duvod: 'mimo-cas' | 'uz-probehlo' }
  | {
      probehlo: true;
      ok: boolean;
      slot: string;
      nacteno: number;
      zmeneno: number;
      nove: number;
      stejne: number;
      bezCeny: number;
      chyba?: string;
    };

/**
 * V 7, 14 a 21 (Praha) jednou za slot stáhne ~90 dní cen z IBE a uloží.
 * Volá se z cronu /api/zpracuj. Při běhu má cron tu minutu jen na ceny.
 */
export async function obnovIbeCenyKdyzCas(
  store: ProcessStore,
  now = new Date(),
): Promise<IbeAutoVysledek> {
  const slot = ibeAutoSlotId(now);
  if (!slot) return { probehlo: false, duvod: 'mimo-cas' };

  const pred = await nactiIbeAutoStav(store);
  if (pred.posledniSlot === slot) return { probehlo: false, duvod: 'uz-probehlo' };

  const od = ymdDnesPraha(now);
  const doYmd = pridejDenYmd(od, IBE_AUTO_DNU - 1);

  try {
    const { dny: puvodni, meta } = await nactiUlozenyKalendar(store);
    const vysl = await nactiCenyZIbe(od, doYmd, puvodni);
    const dny = sloucitKalendar(puvodni, vysl.patch, 'cena');
    const novaMeta = {
      ...meta,
      cenyNahrano: new Date().toISOString(),
      zdrojCen: 'bh-api' as const,
    };
    await ulozKalendar(store, dny, novaMeta);
    await ulozIbeAutoStav(store, {
      posledniSlot: slot,
      nacteno: novaMeta.cenyNahrano,
      nactenoCeny: vysl.nacteno,
      zmeneno: vysl.zmeneno,
      nove: vysl.nove,
      chyba: null,
    });
    return {
      probehlo: true,
      ok: true,
      slot,
      nacteno: vysl.nacteno,
      zmeneno: vysl.zmeneno,
      nove: vysl.nove,
      stejne: vysl.stejne,
      bezCeny: vysl.bezCeny,
    };
  } catch (err) {
    const chyba =
      err instanceof Error ? err.message.replace(/https?:\S+/gi, '[url]') : 'ibe-auto';
    await ulozIbeAutoStav(store, {
      ...pred,
      nacteno: new Date().toISOString(),
      chyba,
    });
    return {
      probehlo: true,
      ok: false,
      slot,
      nacteno: 0,
      zmeneno: 0,
      nove: 0,
      stejne: 0,
      bezCeny: 0,
      chyba,
    };
  }
}
