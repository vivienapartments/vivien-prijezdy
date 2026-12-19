/**
 * Denní ceny z veřejného IBE Better Hotelu (stejné API jako rezervace na webu).
 * Ruční načtení v přehledu + automat 3× denně. Bez placeného Open API.
 */
import {
  sloucitKalendar,
  type DenKalendare,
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

/** Max. nocí v jednom načtení (6 apartmánů × ~93 ≈ ~558 volání). */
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
  'River Dream': 'V6',
  'VIVIEN River Dream': 'V6',
};

/** Název pokoje z IBE na V1–V6. */
export function aptZNazvuIbe(name: string | null | undefined): AptId | null {
  const n = (name || '').trim();
  if (!n) return null;
  if (NAZEV_NA_APT[n]) return NAZEV_NA_APT[n];
  if (/river\s*dream/i.test(n)) return 'V6';
  return null;
}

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
    room_types?: { id?: number; name?: { cs?: string; en?: string } }[];
    defaults?: { guest_type?: number };
  };
  const rooms: IbeRoom[] = [];
  for (const r of data.room_types || []) {
    const apt = aptZNazvuIbe(r.name?.cs || r.name?.en || '');
    if (apt && typeof r.id === 'number') rooms.push({ id: r.id, apt });
  }
  const chybi = APT_IDS.filter((id) => !rooms.some((r) => r.apt === id));
  if (chybi.length) {
    throw new Error(`IBE nevrátilo apartmány: ${chybi.join(', ')}.`);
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

/** Cena z IBE včetně městského poplatku. Prázdná nabídka = null. */
async function sazbaPobytu(
  roomId: number,
  arrival: string,
  departure: string,
  guestType: number,
): Promise<number | null> {
  const res = await fetch(`${BH_APP}/base-rates`, {
    method: 'POST',
    headers: ibeHeaders(true),
    body: JSON.stringify({
      arrival,
      departure,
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
  return sPoplatkem > 0 ? sPoplatkem : null;
}

/** Ubytování bez poplatku za 2 osoby. Částka z IBE je i s poplatkem. */
export function ubytovaniBezPoplatku(sPoplatkem: number): number | null {
  if (!(sPoplatkem > 0)) return null;
  const bez = Math.round(sPoplatkem) - IBE_POPLATEK_2_OSOBY_KC;
  return bez > 0 ? bez : null;
}

/**
 * Jedna noc z nabídky nejde. Dvě noci mínus den, který nabídka dala.
 * Obě částky jsou z IBE i s poplatkem. Výsledek je ubytování bez poplatku.
 */
export function cenaDneZRozdilu(cenaDvouNoci: number, cenaZnamehoDne: number): number | null {
  if (!(cenaDvouNoci > 0) || !(cenaZnamehoDne > 0)) return null;
  if (cenaDvouNoci <= cenaZnamehoDne) return null;
  return ubytovaniBezPoplatku(cenaDvouNoci - cenaZnamehoDne);
}

/** O kolik dní dopředu se díváme, když jednu noc nabídka nedá. */
export const IBE_SKOK_DNU = 5;

/**
 * Pobyty od dvou nocí, v řadě za sebou. Rozdíl delšího a kratšího je noc na konci.
 * Částky jsou i s poplatkem. První výsledek je třetí noc pobytu.
 */
export function suroveNociNaKonci(delkyOdDvou: (number | null)[]): (number | null)[] {
  const out: (number | null)[] = [];
  for (let i = 1; i < delkyOdDvou.length; i += 1) {
    const kratsi = delkyOdDvou[i - 1];
    const delsi = delkyOdDvou[i];
    if (kratsi == null || delsi == null || delsi <= kratsi) {
      out.push(null);
      continue;
    }
    out.push(Math.round(delsi - kratsi));
  }
  return out;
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
 * Nejdřív jde dopředu od noci, kterou nabídka dá. Když začátek chybí,
 * zeptá se na delší pobyt a vrátí se pozpátku. Starou cenu nemaže.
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

  const ceny = await mapLimit(ukoly, 6, async (u) => {
    const raw = await sazbaPobytu(u.roomId, u.ymd, pridejDenYmd(u.ymd, 1), guestType);
    return { ...u, raw, cena: raw == null ? null : ubytovaniBezPoplatku(raw) };
  });

  const rawDne = new Map<string, number>();
  for (const c of ceny) {
    if (c.raw) rawDne.set(`${c.apt}|${c.ymd}`, c.raw);
  }
  const zRozdilu = new Map<string, number>();
  const nejde = new Set<string>();

  function klicDne(apt: AptId, ymd: string): string {
    return `${apt}|${ymd}`;
  }

  function zapisRozdil(apt: AptId, ymd: string, raw: number): void {
    const cena = ubytovaniBezPoplatku(raw);
    if (cena == null) return;
    rawDne.set(klicDne(apt, ymd), raw);
    const uz = stavajici[ymd]?.[apt]?.cena;
    if (!(uz != null && uz > 0)) zRozdilu.set(klicDne(apt, ymd), cena);
  }

  async function krokVpred(): Promise<void> {
    for (let kolo = 0; kolo < ceny.length; kolo += 1) {
      type Krok = {
        roomId: number;
        apt: AptId;
        ymd: string;
        znamyRaw: number;
        od: string;
        doYmd: string;
      };
      const kroky: Krok[] = [];
      for (const c of ceny) {
        const klic = klicDne(c.apt, c.ymd);
        if (rawDne.has(klic) || nejde.has(klic)) continue;
        const predYmd = pridejDenYmd(c.ymd, -1);
        const znamyRaw = rawDne.get(klicDne(c.apt, predYmd));
        if (!znamyRaw) continue;
        kroky.push({
          roomId: c.roomId,
          apt: c.apt,
          ymd: c.ymd,
          znamyRaw,
          od: predYmd,
          doYmd: pridejDenYmd(c.ymd, 1),
        });
      }
      if (!kroky.length) return;
      const vysl = await mapLimit(kroky, 6, async (d) => {
        const dve = await sazbaPobytu(d.roomId, d.od, d.doYmd, guestType);
        const raw = dve != null && dve > d.znamyRaw ? Math.round(dve - d.znamyRaw) : null;
        return { ...d, raw };
      });
      let posun = false;
      for (const v of vysl) {
        if (!v.raw) {
          nejde.add(klicDne(v.apt, v.ymd));
          continue;
        }
        zapisRozdil(v.apt, v.ymd, v.raw);
        posun = true;
      }
      if (!posun) return;
    }
  }

  async function krokZpet(): Promise<void> {
    const podleApt = new Map<AptId, typeof ceny>();
    for (const c of ceny) {
      const seznam = podleApt.get(c.apt) || [];
      seznam.push(c);
      podleApt.set(c.apt, seznam);
    }
    for (const seznam of podleApt.values()) {
      seznam.sort((a, b) => a.ymd.localeCompare(b.ymd));
      let i = 0;
      while (i < seznam.length) {
        if (rawDne.has(klicDne(seznam[i].apt, seznam[i].ymd))) {
          i += 1;
          continue;
        }
        const beh = [seznam[i]];
        let j = i + 1;
        while (
          j < seznam.length &&
          !rawDne.has(klicDne(seznam[j].apt, seznam[j].ymd)) &&
          seznam[j].ymd === pridejDenYmd(seznam[j - 1].ymd, 1)
        ) {
          beh.push(seznam[j]);
          j += 1;
        }
        i = j;
        if (beh.length < 2) continue;
        const delky: (number | null)[] = [];
        const strop = Math.min(beh.length, IBE_SKOK_DNU + 1);
        for (let noci = 2; noci <= strop; noci += 1) {
          const pobyt = await sazbaPobytu(
            beh[0].roomId,
            beh[0].ymd,
            pridejDenYmd(beh[0].ymd, noci),
            guestType,
          );
          if (pobyt == null) break;
          delky.push(pobyt);
        }
        const konce = suroveNociNaKonci(delky);
        for (let k = 0; k < konce.length; k += 1) {
          const raw = konce[k];
          const noc = beh[k + 2];
          if (raw == null || !noc) continue;
          zapisRozdil(noc.apt, noc.ymd, raw);
        }
        let zpet = true;
        while (zpet) {
          zpet = false;
          for (let k = 1; k < beh.length; k += 1) {
            const noc = beh[k];
            const pred = beh[k - 1];
            if (noc.ymd !== pridejDenYmd(pred.ymd, 1)) continue;
            const znamy = rawDne.get(klicDne(noc.apt, noc.ymd));
            if (!znamy || rawDne.has(klicDne(pred.apt, pred.ymd))) continue;
            const dve = await sazbaPobytu(
              pred.roomId,
              pred.ymd,
              pridejDenYmd(pred.ymd, 2),
              guestType,
            );
            if (dve == null || dve <= znamy) continue;
            zapisRozdil(pred.apt, pred.ymd, Math.round(dve - znamy));
            zpet = true;
          }
        }
      }
    }
  }

  async function krokZpetOdDalsi(): Promise<void> {
    for (let kolo = 0; kolo < ceny.length; kolo += 1) {
      type Krok = {
        roomId: number;
        apt: AptId;
        ymd: string;
        znamyRaw: number;
      };
      const kroky: Krok[] = [];
      for (const c of ceny) {
        const klic = klicDne(c.apt, c.ymd);
        if (rawDne.has(klic)) continue;
        const dalsi = pridejDenYmd(c.ymd, 1);
        const znamyRaw = rawDne.get(klicDne(c.apt, dalsi));
        if (!znamyRaw) continue;
        kroky.push({ roomId: c.roomId, apt: c.apt, ymd: c.ymd, znamyRaw });
      }
      if (!kroky.length) return;
      const vysl = await mapLimit(kroky, 6, async (d) => {
        const dve = await sazbaPobytu(d.roomId, d.ymd, pridejDenYmd(d.ymd, 2), guestType);
        const raw = dve != null && dve > d.znamyRaw ? Math.round(dve - d.znamyRaw) : null;
        return { ...d, raw };
      });
      let posun = false;
      for (const v of vysl) {
        if (!v.raw) continue;
        zapisRozdil(v.apt, v.ymd, v.raw);
        posun = true;
      }
      if (!posun) return;
    }
  }

  await krokVpred();
  await krokZpet();
  await krokZpetOdDalsi();
  nejde.clear();
  await krokVpred();

  const patch: KalendarDenni = {};
  let nacteno = 0;
  let bezCeny = 0;
  for (const c of ceny) {
    const cena = c.cena ?? zRozdilu.get(`${c.apt}|${c.ymd}`) ?? null;
    if (cena == null) {
      bezCeny += 1;
      continue;
    }
    if (!patch[c.ymd]) patch[c.ymd] = {} as DenKalendare;
    patch[c.ymd][c.apt] = { cena, obsazeno: false, bezPrijezdu: false };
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
