/**
 * Společná tabulka firem (sekce Firmy).
 * Klíče firma:* jsou oddělené od doporučitelů-lidí i od karet hostů.
 * Karta VIVIEN Club se zakládá do stávajícího klient:* a odkaz se vrátí do řádku.
 */

import { generujKod, normalizujKod } from './doporuceni';
import { doporuceniKlic } from './doporuceni-klic';
import { nactiKartuPodleKodu } from './doporucitel-karta';
import {
  nactiKlientPodleId,
  nactiKlientPodleKodu,
  nactiKlientPodleTajnehoKlice,
  nactiKlubPravidla,
  normalizujKlientKod,
  seznamKlientu,
  smazKlientKartu,
  ulozKlientKartu,
  zalozKlientKartu,
  type KlientKarta,
} from './klient-karta';
import { klubKlic } from './klub-klic';
import type { ProcessStore } from './store';

export type FirmaTyp = 'obj' | 'dop' | 'host';
export type EmailSablona = 'B' | 'F';

export type FirmaHovor = {
  datum: string;
  vysledek: string;
  souhlas: boolean;
  krok: string;
  termin: string;
  skym: string;
  poznamky: string;
};

export type FirmaKarta = {
  odkaz: string;
  tajnyKlic: string;
  zalozeno: string;
  odeslano: { kdy: string; kam: string } | null;
  smazano: string | null;
  klientId: string;
  pozastaveno: boolean;
};

/** Co majitel nebo Nikol upravili ručně. Import to nepřepíše. */
export type FirmaEmailNavrh = {
  sablona: 'objednatel' | 'doporucitel1';
  nadpis: string;
  osloveni: string;
  odstavec1: string;
  odstavec2: string;
  dohody: string[];
  zaver: string;
  vyhody: number[];
  upravy: Record<string, { nadpis: string; veta: string }>;
  ulozeno: string;
};

export type FirmaHistorie = { kdy: string; text: string };

export type FirmaRucni = {
  telefon?: boolean;
  email?: boolean;
  souhlas?: boolean;
  vysledek?: boolean;
  karta?: boolean;
  /** Texty z hovoru. Import je nesmí přepsat. */
  hovorText?: boolean;
};

export type FirmaZaznam = {
  ref: string;
  vlna: number | null;
  poradi: number | null;
  typ: FirmaTyp;
  nazev: string;
  kontaktOsoba: string;
  telefon: string;
  telefon2: string;
  email: string;
  misto: string;
  ico: string;
  potencial: string;
  kdoByJezdil: string;
  segment: string;
  kodDoporuceni: string;
  email_sablona: EmailSablona;
  email_osloveni: string;
  email_firma: string;
  email_nabidka: string;
  coONichVime: string;
  /** Co řekli oni. Píše se po hovoru. */
  hovorRekli: string;
  /** Co jim slibujeme. Píše se po hovoru. */
  hovorSlibujeme: string;
  /** cs, pokud chybí. */
  jazyk?: string;
  /** Odkliknuté dohody pro mail objednatele. */
  dohody?: string[];
  /** Text, který vložil Claude. */
  emailNavrh?: FirmaEmailNavrh | null;
  /** Kdo co u firmy udělal. */
  historie?: FirmaHistorie[];
  /** Vyplnili formulář doporučitele, čeká se na schválení. */
  cekaSchvaleni: boolean;
  pozvankaKlic: string;
  zdroje: string[];
  hovor: FirmaHovor | null;
  karta: FirmaKarta | null;
  rucni: FirmaRucni;
};

export type ImportPolozka = {
  ref: string;
  nazev: string;
  stav: 'nova' | 'doplneno' | 'beze-zmeny';
  doplni: string[];
  ponecha: string[];
};

const TITUL =
  /^(ing|mgr|bc|bca|judr|mudr|phdr|rndr|paeddr|phd|mba|dis|csc|pan|pani|pana|slečna|sl)$/i;

export function cistyEmail(raw: string | null | undefined): string {
  const m = String(raw || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return m ? m[0].toLowerCase() : '';
}

export function rozdelJmeno(raw: string): { jmeno: string; prijmeni: string } {
  const hlavni = String(raw || '')
    .split(/\s+[–—-]\s+/)[0]
    .split(',')[0]
    .replace(/\(.*?\)/g, ' ');
  const slova = hlavni
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((s) => !TITUL.test(s.replace(/\./g, '')))
    .filter((s) => !/^ph\.?d\.?$/i.test(s));
  if (!slova.length) return { jmeno: '', prijmeni: '' };
  if (slova.length === 1) return { jmeno: slova[0], prijmeni: '' };
  return { jmeno: slova[0], prijmeni: slova.slice(1).join(' ') };
}

function text(v: unknown): string {
  if (v == null) return '';
  return String(v).trim();
}

function cisloNeboNull(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v);
  return null;
}

function typZ(v: unknown): FirmaTyp {
  const t = text(v);
  if (t === 'dop' || t === 'host' || t === 'obj') return t;
  return 'obj';
}

function sablonaZ(v: unknown, typ: FirmaTyp): EmailSablona {
  const s = text(v).toUpperCase();
  if (s === 'F' || s === 'B') return s;
  return typ === 'dop' ? 'F' : 'B';
}

function hovorZ(raw: unknown): FirmaHovor | null {
  if (!raw || typeof raw !== 'object') return null;
  const h = raw as Record<string, unknown>;
  const hovor: FirmaHovor = {
    datum: text(h.datum),
    vysledek: text(h.vysledek),
    souhlas: h.souhlas === true,
    krok: text(h.krok),
    termin: text(h.termin),
    skym: text(h.skym),
    poznamky: text(h.poznamky),
  };
  if (
    !hovor.datum &&
    !hovor.vysledek &&
    !hovor.krok &&
    !hovor.termin &&
    !hovor.skym &&
    !hovor.poznamky &&
    !hovor.souhlas
  ) {
    return null;
  }
  return hovor;
}

function kartaZ(raw: unknown): FirmaKarta | null {
  if (!raw || typeof raw !== 'object') return null;
  const k = raw as Record<string, unknown>;
  let odeslano: FirmaKarta['odeslano'] = null;
  if (k.odeslano && typeof k.odeslano === 'object') {
    const o = k.odeslano as Record<string, unknown>;
    const kdy = text(o.kdy);
    const kam = text(o.kam);
    if (kdy || kam) odeslano = { kdy, kam };
  }
  const karta: FirmaKarta = {
    odkaz: text(k.odkaz),
    tajnyKlic: text(k.tajnyKlic),
    zalozeno: text(k.zalozeno),
    odeslano,
    smazano: text(k.smazano) || null,
    klientId: text(k.klientId),
    pozastaveno: k.pozastaveno === true,
  };
  if (!karta.odkaz && !karta.tajnyKlic && !karta.zalozeno && !karta.smazano && !karta.odeslano) {
    return null;
  }
  return karta;
}

function rucniZ(raw: unknown): FirmaRucni {
  if (!raw || typeof raw !== 'object') return {};
  const r = raw as Record<string, unknown>;
  const out: FirmaRucni = {};
  if (r.telefon === true) out.telefon = true;
  if (r.email === true) out.email = true;
  if (r.souhlas === true) out.souhlas = true;
  if (r.vysledek === true) out.vysledek = true;
  if (r.karta === true) out.karta = true;
  if (r.hovorText === true) out.hovorText = true;
  return out;
}

function zdrojeZ(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((x) => text(x)).filter(Boolean).slice(0, 30);
}

/** Řádek z importu. `rucni` se z cizího souboru nebere. */
export function firmaZImportu(raw: unknown): FirmaZaznam | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const ref = text(r.ref);
  if (!/^[A-Za-z0-9._-]{1,40}$/.test(ref)) return null;
  const typ = typZ(r.typ);
  return {
    ref,
    vlna: cisloNeboNull(r.vlna),
    poradi: cisloNeboNull(r.poradi),
    typ,
    nazev: text(r.nazev),
    kontaktOsoba: text(r.kontaktOsoba),
    telefon: text(r.telefon),
    telefon2: text(r.telefon2),
    email: text(r.email),
    misto: text(r.misto),
    ico: text(r.ico),
    potencial: text(r.potencial),
    kdoByJezdil: text(r.kdoByJezdil),
    segment: text(r.segment),
    kodDoporuceni: text(r.kodDoporuceni).toUpperCase(),
    email_sablona: sablonaZ(r.email_sablona, typ),
    email_osloveni: text(r.email_osloveni),
    email_firma: text(r.email_firma),
    email_nabidka: text(r.email_nabidka),
    coONichVime: text(r.coONichVime),
    hovorRekli: text(r.hovorRekli),
    hovorSlibujeme: text(r.hovorSlibujeme),
    cekaSchvaleni: r.cekaSchvaleni === true,
    pozvankaKlic: text(r.pozvankaKlic),
    zdroje: zdrojeZ(r.zdroje),
    hovor: hovorZ(r.hovor),
    karta: kartaZ(r.karta),
    rucni: {},
  };
}

function emailNavrhZ(raw: unknown): FirmaEmailNavrh | null {
  if (!raw || typeof raw !== 'object') return null;
  const n = raw as Record<string, unknown>;
  const sablona = text(n.sablona);
  if (sablona !== 'objednatel' && sablona !== 'doporucitel1') return null;
  const vyhody = Array.isArray(n.vyhody) ? n.vyhody.map((x) => Number(x)).filter((x) => Number.isInteger(x)) : [];
  const dohody = Array.isArray(n.dohody) ? n.dohody.map((x) => text(x)).filter(Boolean) : [];
  const upravy: FirmaEmailNavrh['upravy'] = {};
  if (n.upravy && typeof n.upravy === 'object') {
    for (const [klic, hodnota] of Object.entries(n.upravy as Record<string, unknown>)) {
      if (!hodnota || typeof hodnota !== 'object') continue;
      const h = hodnota as Record<string, unknown>;
      const nadpis = text(h.nadpis);
      const veta = text(h.veta);
      if (nadpis && veta) upravy[klic] = { nadpis, veta };
    }
  }
  return {
    sablona,
    nadpis: text(n.nadpis),
    osloveni: text(n.osloveni),
    odstavec1: text(n.odstavec1),
    odstavec2: text(n.odstavec2),
    dohody,
    zaver: text(n.zaver),
    vyhody,
    upravy,
    ulozeno: text(n.ulozeno),
  };
}

function historieZ(raw: unknown): FirmaHistorie[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((x) => {
      if (!x || typeof x !== 'object') return null;
      const h = x as Record<string, unknown>;
      const textZaznamu = text(h.text);
      if (!textZaznamu) return null;
      return { kdy: text(h.kdy), text: textZaznamu };
    })
    .filter((x): x is FirmaHistorie => Boolean(x))
    .slice(-40);
}

export function firmaZUloziste(raw: unknown): FirmaZaznam | null {
  const f = firmaZImportu(raw);
  if (!f || !raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  f.rucni = rucniZ(r.rucni);
  f.karta = kartaZ(r.karta);
  f.jazyk = text(r.jazyk) || 'cs';
  f.dohody = Array.isArray(r.dohody) ? r.dohody.map((x) => text(x)).filter(Boolean) : [];
  f.emailNavrh = emailNavrhZ(r.emailNavrh);
  f.historie = historieZ(r.historie);
  return f;
}

export function zapisHistorii(firma: FirmaZaznam, veta: string): FirmaZaznam {
  const historie = [...(firma.historie || []), { kdy: new Date().toISOString(), text: veta }].slice(-40);
  return { ...firma, historie };
}

export function maAktivniKartu(f: FirmaZaznam): boolean {
  return Boolean(f.karta && f.karta.odkaz && f.karta.tajnyKlic && !f.karta.smazano);
}

function kartaJeZiva(k: FirmaKarta | null): boolean {
  if (!k) return false;
  return Boolean(k.odkaz || k.tajnyKlic || k.zalozeno || k.odeslano || k.smazano);
}

function kodKratky(raw: string): string {
  return normalizujKlientKod(raw).slice(0, 12);
}

async function getJson<T>(store: ProcessStore, key: string): Promise<T | null> {
  const raw = await store.getKv(klubKlic(key));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function setJson(store: ProcessStore, key: string, value: unknown): Promise<void> {
  await store.setKv(klubKlic(key), JSON.stringify(value));
}

export async function nactiFirmu(store: ProcessStore, ref: string): Promise<FirmaZaznam | null> {
  const id = text(ref);
  if (!id) return null;
  return firmaZUloziste(await getJson(store, `firma:${id}`));
}

export async function ulozFirmu(store: ProcessStore, firma: FirmaZaznam): Promise<void> {
  await setJson(store, `firma:${firma.ref}`, firma);
  const list = (await getJson<string[]>(store, 'firma-seznam')) || [];
  if (!list.includes(firma.ref)) {
    list.push(firma.ref);
    await setJson(store, 'firma-seznam', list.slice(0, 5000));
  }
}

export async function seznamFirem(store: ProcessStore): Promise<FirmaZaznam[]> {
  const list = (await getJson<string[]>(store, 'firma-seznam')) || [];
  if (!list.length) return [];
  const klice = list.map((ref) => klubKlic(`firma:${ref}`));
  const hodnoty =
    typeof store.getKvMany === 'function'
      ? await store.getKvMany(klice)
      : await Promise.all(klice.map((k) => store.getKv(k)));
  const out: FirmaZaznam[] = [];
  for (const raw of hodnoty) {
    if (!raw) continue;
    try {
      const f = firmaZUloziste(JSON.parse(raw));
      if (f) out.push(f);
    } catch {
      /* poškozený řádek přeskočit */
    }
  }
  out.sort((a, b) => {
    const va = a.vlna ?? 99;
    const vb = b.vlna ?? 99;
    if (va !== vb) return va - vb;
    const pa = a.poradi ?? 9999;
    const pb = b.poradi ?? 9999;
    if (pa !== pb) return pa - pb;
    return a.nazev.localeCompare(b.nazev, 'cs');
  });
  return out;
}

const TEXT_POLE = [
  'nazev',
  'kontaktOsoba',
  'telefon2',
  'misto',
  'ico',
  'potencial',
  'kdoByJezdil',
  'segment',
  'kodDoporuceni',
  'email_osloveni',
  'email_firma',
  'email_nabidka',
  'coONichVime',
] as const;

/**
 * Import doplní prázdný telefon, e-mail a ostatní texty.
 * Ruční telefon, e-mail, souhlas, výsledek a karta zůstanou.
 * Výzkumná pole (název, nabídka, poznámka k hovoru) se u firmy bez ruční zámky aktualizují.
 */
export function slouciFirmu(
  stav: FirmaZaznam,
  prislo: FirmaZaznam,
): { firma: FirmaZaznam; doplni: string[]; ponecha: string[] } {
  const doplni: string[] = [];
  const ponecha: string[] = [];
  const out: FirmaZaznam = {
    ...stav,
    zdroje: [...stav.zdroje],
    rucni: { ...stav.rucni },
    hovor: stav.hovor ? { ...stav.hovor } : null,
    karta: stav.karta ? { ...stav.karta } : null,
  };

  const telefon = chranenyText(stav.telefon, prislo.telefon, Boolean(stav.rucni.telefon));
  out.telefon = telefon.hodnota;
  if (telefon.doplnek) doplni.push('telefon');
  if (telefon.ponechano) ponecha.push('telefon');

  const email = chranenyText(stav.email, prislo.email, Boolean(stav.rucni.email));
  out.email = email.hodnota;
  if (email.doplnek) doplni.push('email');
  if (email.ponechano) ponecha.push('email');

  if (prislo.vlna != null && prislo.vlna !== stav.vlna) {
    out.vlna = prislo.vlna;
    doplni.push('vlna');
  }
  if (prislo.poradi != null && prislo.poradi !== stav.poradi) {
    out.poradi = prislo.poradi;
    doplni.push('poradi');
  }
  if (prislo.typ && prislo.typ !== stav.typ) {
    out.typ = prislo.typ;
    doplni.push('typ');
  }
  if (prislo.email_sablona !== stav.email_sablona) {
    out.email_sablona = prislo.email_sablona;
    doplni.push('email_sablona');
  }

  for (const pole of TEXT_POLE) {
    if (pole === 'kodDoporuceni' && (stav.rucni.karta || kartaJeZiva(stav.karta))) {
      const nove = prislo.kodDoporuceni.trim();
      if (nove && nove !== stav.kodDoporuceni) ponecha.push('kodDoporuceni');
      continue;
    }
    const nove = prislo[pole].trim();
    if (!nove || nove === stav[pole]) continue;
    out[pole] = prislo[pole];
    doplni.push(pole);
  }

  if (prislo.zdroje.length && zdrojeJine(stav.zdroje, prislo.zdroje)) {
    out.zdroje = [...prislo.zdroje];
    doplni.push('zdroje');
  }

  if (stav.hovorRekli || stav.hovorSlibujeme || stav.rucni.hovorText) {
    out.hovorRekli = stav.hovorRekli;
    out.hovorSlibujeme = stav.hovorSlibujeme;
    if (
      (prislo.hovorRekli && prislo.hovorRekli !== stav.hovorRekli) ||
      (prislo.hovorSlibujeme && prislo.hovorSlibujeme !== stav.hovorSlibujeme)
    ) {
      ponecha.push('hovorText');
    }
  }
  out.cekaSchvaleni = stav.cekaSchvaleni;
  out.pozvankaKlic = stav.pozvankaKlic;
  slouciHovor(out, stav, prislo, doplni, ponecha);
  slouciKartu(out, stav, prislo, doplni, ponecha);

  return { firma: out, doplni, ponecha };
}

function chranenyText(
  stav: string,
  nove: string,
  rucni: boolean,
): { hodnota: string; doplnek: boolean; ponechano: boolean } {
  const n = (nove || '').trim();
  if (rucni) {
    return { hodnota: stav, doplnek: false, ponechano: Boolean(n) && n !== stav.trim() };
  }
  if (stav.trim()) {
    return { hodnota: stav, doplnek: false, ponechano: Boolean(n) && n !== stav.trim() };
  }
  if (!n) return { hodnota: stav, doplnek: false, ponechano: false };
  return { hodnota: n, doplnek: true, ponechano: false };
}

function zdrojeJine(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return true;
  return a.some((x, i) => x !== b[i]);
}

function slouciHovor(
  out: FirmaZaznam,
  stav: FirmaZaznam,
  prislo: FirmaZaznam,
  doplni: string[],
  ponecha: string[],
): void {
  if (!prislo.hovor) return;
  if (!stav.hovor) {
    out.hovor = { ...prislo.hovor };
    doplni.push('hovor');
    return;
  }
  const h: FirmaHovor = { ...stav.hovor };
  if (stav.rucni.vysledek) {
    if (prislo.hovor.vysledek && prislo.hovor.vysledek !== h.vysledek) ponecha.push('vysledek');
  } else if (prislo.hovor.vysledek && prislo.hovor.vysledek !== h.vysledek) {
    h.vysledek = prislo.hovor.vysledek;
    doplni.push('vysledek');
  }
  if (stav.rucni.souhlas) {
    if (prislo.hovor.souhlas !== h.souhlas) ponecha.push('souhlas');
  } else if (prislo.hovor.souhlas !== h.souhlas) {
    h.souhlas = prislo.hovor.souhlas;
    doplni.push('souhlas');
  }
  const volne = ['datum', 'krok', 'termin', 'skym', 'poznamky'] as const;
  for (const pole of volne) {
    const n = prislo.hovor[pole].trim();
    if (n && n !== h[pole]) {
      h[pole] = n;
      doplni.push(pole);
    }
  }
  out.hovor = h;
}

function slouciKartu(
  out: FirmaZaznam,
  stav: FirmaZaznam,
  prislo: FirmaZaznam,
  doplni: string[],
  ponecha: string[],
): void {
  if (stav.rucni.karta || kartaJeZiva(stav.karta)) {
    if (prislo.karta && prislo.karta.odkaz && prislo.karta.odkaz !== (stav.karta?.odkaz || '')) {
      ponecha.push('karta');
    }
    return;
  }
  if (prislo.karta && (prislo.karta.odkaz || prislo.karta.tajnyKlic)) {
    out.karta = { ...prislo.karta };
    doplni.push('karta');
  }
}

export function nahledImportu(stavajici: FirmaZaznam[], prichoziRaw: unknown[]): ImportPolozka[] {
  const mapa = new Map(stavajici.map((f) => [f.ref, f]));
  const out: ImportPolozka[] = [];
  for (const raw of prichoziRaw) {
    const prislo = firmaZImportu(raw);
    if (!prislo) continue;
    const stav = mapa.get(prislo.ref);
    if (!stav) {
      out.push({ ref: prislo.ref, nazev: prislo.nazev, stav: 'nova', doplni: [], ponecha: [] });
      continue;
    }
    const sl = slouciFirmu(stav, prislo);
    out.push({
      ref: prislo.ref,
      nazev: sl.firma.nazev || stav.nazev,
      stav: sl.doplni.length ? 'doplneno' : 'beze-zmeny',
      doplni: sl.doplni,
      ponecha: sl.ponecha,
    });
  }
  return out;
}

export async function zapisImport(
  store: ProcessStore,
  prichoziRaw: unknown[],
): Promise<{ nove: number; doplnene: number; bezeZmeny: number; polozky: ImportPolozka[] }> {
  const stavajici = await seznamFirem(store);
  const mapa = new Map(stavajici.map((f) => [f.ref, f]));
  const polozky = nahledImportu(stavajici, prichoziRaw);
  let nove = 0;
  let doplnene = 0;
  let bezeZmeny = 0;
  for (const raw of prichoziRaw) {
    const prislo = firmaZImportu(raw);
    if (!prislo) continue;
    const stav = mapa.get(prislo.ref);
    if (!stav) {
      await ulozFirmu(store, prislo);
      nove += 1;
      continue;
    }
    const sl = slouciFirmu(stav, prislo);
    if (!sl.doplni.length) {
      bezeZmeny += 1;
      continue;
    }
    await ulozFirmu(store, sl.firma);
    doplnene += 1;
  }
  return { nove, doplnene, bezeZmeny, polozky };
}

export function firmaProExport(f: FirmaZaznam): Record<string, unknown> {
  const typPopis = f.typ === 'dop' ? 'Doporučitel' : f.typ === 'host' ? 'Přímý host' : 'Objednatel';
  return {
    ref: f.ref,
    vlna: f.vlna,
    poradi: f.poradi,
    typ: f.typ,
    typPopis,
    nazev: f.nazev,
    kontaktOsoba: f.kontaktOsoba,
    telefon: f.telefon,
    telefon2: f.telefon2,
    email: f.email,
    misto: f.misto,
    ico: f.ico || null,
    potencial: f.potencial,
    kdoByJezdil: f.kdoByJezdil,
    segment: f.segment,
    kodDoporuceni: f.kodDoporuceni || null,
    email_sablona: f.email_sablona,
    email_osloveni: f.email_osloveni,
    email_firma: f.email_firma,
    email_nabidka: f.email_nabidka,
    coONichVime: f.coONichVime,
    hovorRekli: f.hovorRekli,
    hovorSlibujeme: f.hovorSlibujeme,
    cekaSchvaleni: f.cekaSchvaleni,
    pozvankaKlic: f.pozvankaKlic,
    zdroje: f.zdroje,
    hovor: f.hovor,
    karta: f.karta
      ? {
          odkaz: f.karta.odkaz,
          tajnyKlic: f.karta.tajnyKlic,
          zalozeno: f.karta.zalozeno,
          odeslano: f.karta.odeslano,
          smazano: f.karta.smazano,
        }
      : null,
    rucni: f.rucni,
  };
}

export function duvodProcNeposlat(f: FirmaZaznam): string | null {
  if (!f.hovor?.souhlas) return 'Chybí souhlas z hovoru.';
  if (!cistyEmail(f.email)) return 'Chybí e-mail.';
  if (!f.hovorRekli.trim() || !f.hovorSlibujeme.trim()) return 'doplňte text z hovoru';
  return null;
}

export async function najdiFirmuPodleKodu(
  store: ProcessStore,
  kodRaw: string,
): Promise<FirmaZaznam | null> {
  const kod = kodKratky(kodRaw);
  if (!kod) return null;
  const vse = await seznamFirem(store);
  return vse.find((f) => kodKratky(f.kodDoporuceni) === kod) || null;
}

export async function oznacFirmuCekaSchvaleni(store: ProcessStore, ref: string): Promise<void> {
  const f = await nactiFirmu(store, ref);
  if (!f) return;
  await ulozFirmu(store, { ...f, cekaSchvaleni: true, rucni: { ...f.rucni, hovorText: true } });
}

export function stitkyFirmy(f: FirmaZaznam): string[] {
  const out: string[] = [];
  const v = f.hovor?.vysledek || '';
  if (!f.hovor || !v) out.push('Zatím nevoláno');
  else if (v === 'nedovolano') out.push('Nedovoláno');
  else if (v === 'mozna') out.push('Možná');
  else if (v === 'zajem') out.push('Zájem');
  else if (v === 'rezervace') out.push('Rezervace');
  else if (v === 'ne') out.push('Ne');
  else out.push('Zatím nevoláno');
  if (f.hovor?.souhlas) out.push('✓ souhlas');
  if (f.cekaSchvaleni) out.push('čeká na schválení');
  if (maAktivniKartu(f)) out.push(f.karta?.pozastaveno ? 'Karta pozastavena' : 'Karta založena');
  if (f.karta?.odeslano?.kdy) {
    const den = f.karta.odeslano.kdy.slice(0, 10).split('-').reverse().join('.');
    out.push(`E-mail odeslán (${den})`);
  }
  return out;
}

export function odkazNaKartu(base: string, tajny: string): string {
  const root = (base || '').replace(/\/$/, '');
  return `${root}/klub?k=${encodeURIComponent(tajny)}`;
}

/** Kód nesmí patřit jinému člověku, jiné firmě ani rezervovanému kódu. */
export async function kodJeObsazeny(
  store: ProcessStore,
  kodRaw: string,
  kromeRef?: string,
): Promise<boolean> {
  const kod = kodKratky(kodRaw);
  if (!kod) return true;
  const pravidla = await nactiKlubPravidla(store);
  if (pravidla.rezervovaneKody.some((x) => kodKratky(x) === kod)) return true;
  if (await nactiKlientPodleKodu(store, kod)) return true;
  if (await nactiKartuPodleKodu(store, kod)) return true;
  const osoba = await store.getKv(doporuceniKlic(`od:${normalizujKod(kod)}`));
  if (osoba) return true;
  const firmy = await seznamFirem(store);
  return firmy.some((f) => f.ref !== kromeRef && kodKratky(f.kodDoporuceni) === kod && Boolean(f.kodDoporuceni));
}

async function volnyKod(store: ProcessStore, kromeRef: string): Promise<string> {
  for (let i = 0; i < 40; i += 1) {
    const kod = generujKod(6).toUpperCase();
    if (!(await kodJeObsazeny(store, kod, kromeRef))) return kod;
  }
  throw new Error('kod-nejde');
}

export async function zalozKartuFirmy(
  store: ProcessStore,
  firma: FirmaZaznam,
  base: string,
): Promise<{ ok: true; firma: FirmaZaznam } | { ok: false; duvod: string }> {
  if (maAktivniKartu(firma)) return { ok: false, duvod: 'Firma už kartu má.' };
  const jeOsoba = firma.typ === 'host';
  let kod = kodKratky(firma.kodDoporuceni);
  if (kod) {
    if (await kodJeObsazeny(store, kod, firma.ref)) {
      return { ok: false, duvod: 'Kód už má jiná karta. Zvolte jiný.' };
    }
  } else {
    try {
      kod = await volnyKod(store, firma.ref);
    } catch {
      return { ok: false, duvod: 'Kód se nepodařilo založit.' };
    }
  }
  const jmena = rozdelJmeno(jeOsoba ? firma.nazev || firma.kontaktOsoba : firma.kontaktOsoba);
  const karta = await zalozKlientKartu(store, {
    kod,
    typ: jeOsoba ? 'host' : 'firma',
    role: jeOsoba ? ['host', 'doporucitel'] : ['firma', 'doporucitel'],
    jmeno: jmena.jmeno,
    prijmeni: jmena.prijmeni,
    email: cistyEmail(firma.email),
    telefon: firma.telefon,
    firma: jeOsoba
      ? null
      : {
          ico: firma.ico.replace(/\D/g, ''),
          dic: '',
          nazev: firma.nazev,
          sidlo: firma.misto,
          platceDph: false,
        },
    urovenId: 'host',
    zalozil: 'firmy',
    poznamka: `firma:${firma.ref}`,
  });
  if (firma.ref && (karta.tajnyKlic.includes(firma.ref) || karta.kod === firma.ref)) {
    await smazKlientKartu(store, karta.id);
    return { ok: false, duvod: 'Klíč karty nesmí vycházet z čísla firmy.' };
  }
  const odkaz = odkazNaKartu(base, karta.tajnyKlic);
  if (odkaz.includes(firma.ref)) {
    await smazKlientKartu(store, karta.id);
    return { ok: false, duvod: 'Odkaz nesmí obsahovat číslo firmy.' };
  }
  const dalsi: FirmaZaznam = {
    ...firma,
    kodDoporuceni: karta.kod,
    rucni: { ...firma.rucni, karta: true },
    karta: {
      odkaz,
      tajnyKlic: karta.tajnyKlic,
      zalozeno: new Date().toISOString(),
      odeslano: firma.karta?.odeslano || null,
      smazano: null,
      klientId: karta.id,
      pozastaveno: false,
    },
  };
  await ulozFirmu(store, dalsi);
  return { ok: true, firma: dalsi };
}

export async function promítniKontaktDoKarty(store: ProcessStore, firma: FirmaZaznam): Promise<void> {
  if (!firma.karta?.klientId || firma.karta.smazano) return;
  const karta = await nactiKlientPodleId(store, firma.karta.klientId);
  if (!karta || karta.stav === 'zrusena') return;
  const jeOsoba = karta.typ !== 'firma';
  const jmena = rozdelJmeno(jeOsoba ? firma.nazev || firma.kontaktOsoba : firma.kontaktOsoba);
  karta.jmeno = jmena.jmeno;
  karta.prijmeni = jmena.prijmeni;
  karta.email = cistyEmail(firma.email);
  karta.telefon = firma.telefon;
  if (karta.typ === 'firma') {
    karta.firma = {
      ico: firma.ico.replace(/\D/g, ''),
      dic: karta.firma?.dic || '',
      nazev: firma.nazev,
      sidlo: firma.misto,
      platceDph: Boolean(karta.firma?.platceDph),
    };
  }
  await ulozKlientKartu(store, karta);
}

export async function procNelzeSmazat(store: ProcessStore, karta: KlientKarta): Promise<string | null> {
  if ((karta.rezervace || []).length > 0 || karta.utrataKc > 0) {
    return 'Karta má pobyty. Jde jen pozastavit.';
  }
  if (karta.kreditKc > 0 || (karta.kredit || []).some((x) => x.castka - x.pouzito > 0)) {
    return 'Karta má kredit. Jde jen pozastavit.';
  }
  const kod = normalizujKlientKod(karta.kod);
  const vsichni = await seznamKlientu(store);
  if (vsichni.some((j) => j.id !== karta.id && j.dopKodPuvod && normalizujKlientKod(j.dopKodPuvod) === kod)) {
    return 'Karta má doporučené hosty. Jde jen pozastavit.';
  }
  const dop = await nactiKartuPodleKodu(store, karta.kod);
  if (
    dop &&
    ((dop.doporuceni || []).length > 0 || (dop.penize?.kVyplate || 0) > 0 || (dop.penize?.ceka || 0) > 0)
  ) {
    return 'Karta má doporučené hosty. Jde jen pozastavit.';
  }
  return null;
}

export async function smazNeboPozastavKartu(
  store: ProcessStore,
  firma: FirmaZaznam,
): Promise<{ ok: true; firma: FirmaZaznam; pozastaveno: boolean } | { ok: false; duvod: string }> {
  if (!firma.karta?.klientId || !maAktivniKartu(firma)) {
    return { ok: false, duvod: 'Firma kartu nemá.' };
  }
  const karta = await nactiKlientPodleId(store, firma.karta.klientId);
  if (!karta) {
    const dalsi: FirmaZaznam = {
      ...firma,
      karta: {
        ...firma.karta,
        odkaz: '',
        tajnyKlic: '',
        smazano: new Date().toISOString(),
        pozastaveno: false,
      },
    };
    await ulozFirmu(store, dalsi);
    return { ok: true, firma: dalsi, pozastaveno: false };
  }
  const duvod = await procNelzeSmazat(store, karta);
  if (duvod) {
    karta.stav = 'pozastavena';
    await ulozKlientKartu(store, karta);
    const dalsi: FirmaZaznam = {
      ...firma,
      karta: { ...firma.karta, pozastaveno: true },
    };
    await ulozFirmu(store, dalsi);
    return { ok: true, firma: dalsi, pozastaveno: true };
  }
  const tajny = karta.tajnyKlic;
  await smazKlientKartu(store, karta.id);
  const dalsi: FirmaZaznam = {
    ...firma,
    rucni: { ...firma.rucni, karta: true },
    karta: {
      ...firma.karta,
      odkaz: '',
      tajnyKlic: '',
      smazano: new Date().toISOString(),
      pozastaveno: false,
      klientId: '',
    },
  };
  await ulozFirmu(store, dalsi);
  const jeste = await nactiKlientPodleTajnehoKlice(store, tajny);
  if (jeste) return { ok: false, duvod: 'Odkaz se nepodařilo zrušit.' };
  return { ok: true, firma: dalsi, pozastaveno: false };
}

/** Úprava z detailu. Změněný telefon, e-mail, souhlas a výsledek se zamknou proti importu. */
export function uplatniUpravu(stav: FirmaZaznam, pole: Record<string, unknown>): FirmaZaznam {
  const out: FirmaZaznam = {
    ...stav,
    zdroje: [...stav.zdroje],
    rucni: { ...stav.rucni },
    hovor: stav.hovor
      ? { ...stav.hovor }
      : { datum: '', vysledek: '', souhlas: false, krok: '', termin: '', skym: '', poznamky: '' },
    karta: stav.karta ? { ...stav.karta } : null,
  };
  const nastav = (klic: keyof FirmaZaznam, hodnota: string) => {
    if (klic === 'email_sablona') {
      out.email_sablona = sablonaZ(hodnota, out.typ);
      return;
    }
    if (klic === 'typ') {
      out.typ = typZ(hodnota);
      return;
    }
    (out as unknown as Record<string, unknown>)[klic] = hodnota;
  };
  const textove: (keyof FirmaZaznam)[] = [
    'nazev',
    'kontaktOsoba',
    'telefon',
    'telefon2',
    'email',
    'misto',
    'ico',
    'potencial',
    'kdoByJezdil',
    'segment',
    'kodDoporuceni',
    'email_sablona',
    'email_osloveni',
    'email_firma',
    'email_nabidka',
    'coONichVime',
    'hovorRekli',
    'hovorSlibujeme',
    'typ',
  ];
  for (const klic of textove) {
    if (typeof pole[klic] !== 'string') continue;
    const hodnota = text(pole[klic]);
    if (klic === 'telefon' && hodnota !== stav.telefon) out.rucni.telefon = true;
    if (klic === 'email' && hodnota !== stav.email) out.rucni.email = true;
    if ((klic === 'hovorRekli' || klic === 'hovorSlibujeme') && hodnota !== stav[klic]) {
      out.rucni.hovorText = true;
    }
    nastav(klic, klic === 'kodDoporuceni' ? hodnota.toUpperCase() : hodnota);
  }
  if (typeof pole.jazyk === 'string') out.jazyk = text(pole.jazyk) || 'cs';
  if (Array.isArray(pole.dohody)) out.dohody = pole.dohody.map((x) => text(x)).filter(Boolean);
  if (pole.emailNavrh && typeof pole.emailNavrh === 'object') {
    out.emailNavrh = emailNavrhZ(pole.emailNavrh);
  }
  if (!out.hovor) return out;
  if (typeof pole.vysledek === 'string' && text(pole.vysledek) !== (stav.hovor?.vysledek || '')) {
    out.hovor.vysledek = text(pole.vysledek);
    out.rucni.vysledek = true;
  }
  if (typeof pole.souhlas === 'boolean' && pole.souhlas !== Boolean(stav.hovor?.souhlas)) {
    out.hovor.souhlas = pole.souhlas;
    out.rucni.souhlas = true;
  }
  if (typeof pole.datum === 'string') out.hovor.datum = text(pole.datum);
  if (typeof pole.krok === 'string') out.hovor.krok = text(pole.krok);
  if (typeof pole.termin === 'string') out.hovor.termin = text(pole.termin);
  if (typeof pole.skym === 'string') out.hovor.skym = text(pole.skym);
  if (typeof pole.poznamky === 'string') out.hovor.poznamky = text(pole.poznamky);
  const prazdny =
    !out.hovor.datum &&
    !out.hovor.vysledek &&
    !out.hovor.souhlas &&
    !out.hovor.krok &&
    !out.hovor.termin &&
    !out.hovor.skym &&
    !out.hovor.poznamky;
  if (prazdny) out.hovor = null;
  return out;
}

/** Doporučitelé-lidé se při práci s firmou nemění. Pomocník pro test. */
export async function dopKartaBezeZmeny(
  store: ProcessStore,
  kod: string,
): Promise<string | null> {
  const k = await nactiKartuPodleKodu(store, kod);
  return k ? `${k.kod}|${k.jmeno}|${k.tajnyKlic}` : null;
}
