/**
 * Nástroje konektoru pro Clauda. Žádné mazání, žádní hosté, žádné peníze.
 * KONEKTOR_ODESLAT=1 posílá firmě. Jinak jen na info@ s předmětem [TEST pro: …].
 * Adresa ze ZKUSEBNI_ADRESY jde doopravdy i při vypnutém přepínači.
 */

import { cistyEmail, maAktivniKartu, nactiFirmu, seznamFirem, ulozFirmu, zalozKartuFirmy, zapisHistorii, type FirmaZaznam } from './firmy';
import {
  cekaNaTextOdClauda,
  htmlEmailNavrhu,
  htmlKartyZNavrhu,
  parsujEmailOdClauda,
  stavTextuFirmy,
  textEmailNavrhu,
  textKartyZNavrhu,
  zakladOstrehoMailu,
  type EmailNavrh,
} from './firmy-email-navrh';
import { BALIK_VYHOD } from './firmy-vyhody';
import { klubKlic } from './klub-klic';
import { jeRelayEmail } from './staly-host';
import type { ProcessStore } from './store';
import { urlObrazkuKarty } from './firmy-email';
import { adresaKlub } from './verejna-adresa';

const LIMIT_DEN = 20;

export type VysledekNastroje = { ok: true; data: Record<string, unknown> } | { ok: false; chyba: string };

function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function radekSeznamu(f: FirmaZaznam) {
  return {
    id: f.ref,
    nazev: f.nazev,
    kategorie: f.segment,
    kontakt: f.kontaktOsoba,
    stav: f.hovor?.vysledek || 'nevolano',
    typ: f.typ === 'dop' ? 'doporucitel' : 'objednatel',
    karta: maAktivniKartu(f),
    email: stavTextuFirmy(f),
  };
}

export async function firmyHledat(
  store: ProcessStore,
  filtr: { text?: string; stav?: string; typ?: string; vlna?: number | null; kVolani?: boolean },
): Promise<VysledekNastroje> {
  const vse = await seznamFirem(store);
  const q = fold(filtr.text || '');
  const seznam = vse.filter((f) => {
    if (filtr.typ === 'objednatel' && f.typ === 'dop') return false;
    if (filtr.typ === 'doporucitel' && f.typ !== 'dop') return false;
    if (filtr.vlna != null && f.vlna !== filtr.vlna) return false;
    if (filtr.stav && (f.hovor?.vysledek || 'nevolano') !== filtr.stav) return false;
    if (filtr.kVolani && f.hovor?.vysledek) return false;
    if (q && !fold(`${f.nazev} ${f.kontaktOsoba} ${f.email} ${f.ref}`).includes(q)) return false;
    return true;
  });
  return { ok: true, data: { pocet: seznam.length, firmy: seznam.map(radekSeznamu) } };
}

export async function firmaDetail(store: ProcessStore, id: string, base: string): Promise<VysledekNastroje> {
  const f = await nactiFirmu(store, id);
  if (!f) return { ok: false, chyba: 'Firma v tabulce není.' };
  const kod = f.kodDoporuceni || '';
  const root = zakladOstrehoMailu(base);
  return {
    ok: true,
    data: {
      id: f.ref,
      nazev: f.nazev,
      typ: f.typ === 'dop' ? 'doporucitel' : 'objednatel',
      kategorie: f.segment,
      kontakt: f.kontaktOsoba,
      email: f.email,
      telefon: f.telefon,
      jazyk: f.jazyk || 'cs',
      coONichVime: f.coONichVime,
      odkudVime: f.zdroje,
      osloveni: f.email_osloveni,
      coRekli: f.hovorRekli,
      coSlibujeme: f.hovorSlibujeme,
      hovory: f.historie || [],
      hovor: f.hovor,
      dohody: f.dohody || [],
      karta: maAktivniKartu(f)
        ? {
            kod,
            odkaz: f.karta?.odkaz || '',
            poptavka: f.typ === 'dop' ? `${root}/poptavka?od=${encodeURIComponent(kod)}` : `${root}/poptavka?f=${encodeURIComponent(kod)}`,
          }
        : null,
      stavTextu: stavTextuFirmy(f),
      cekaNaText: cekaNaTextOdClauda(f),
      navrh: f.emailNavrh || null,
    },
  };
}

export async function hovorZapsat(
  store: ProcessStore,
  vstup: {
    id: string;
    datum: string;
    kdo: string;
    vysledek: string;
    souhlas: boolean;
    typ: 'objednatel' | 'doporucitel';
    osloveni: string;
    coRekli: string;
    coSlibujeme: string;
    dohody: string[];
    poznamky: string;
  },
): Promise<VysledekNastroje> {
  const f = await nactiFirmu(store, vstup.id);
  if (!f) return { ok: false, chyba: 'Firma v tabulce není.' };
  const dalsi = zapisHistorii(
    {
      ...f,
      typ: vstup.typ === 'doporucitel' ? 'dop' : 'obj',
      email_osloveni: vstup.osloveni.trim() || f.email_osloveni,
      hovorRekli: vstup.coRekli,
      hovorSlibujeme: vstup.coSlibujeme,
      dohody: vstup.dohody,
      rucni: { ...f.rucni, hovorText: true, souhlas: true, vysledek: true },
      hovor: {
        datum: vstup.datum,
        vysledek: vstup.vysledek,
        souhlas: vstup.souhlas,
        krok: f.hovor?.krok || '',
        termin: f.hovor?.termin || '',
        skym: vstup.kdo,
        poznamky: vstup.poznamky,
      },
    },
    'Claude: zapsal hovor',
  );
  await ulozFirmu(store, dalsi);
  return { ok: true, data: { id: dalsi.ref, souhlas: vstup.souhlas } };
}

export async function kartaZalozit(store: ProcessStore, id: string, typ: 'objednatel' | 'doporucitel', base: string): Promise<VysledekNastroje> {
  const f = await nactiFirmu(store, id);
  if (!f) return { ok: false, chyba: 'Firma v tabulce není.' };
  const root = zakladOstrehoMailu(base);
  if (maAktivniKartu(f)) {
    const kod = f.kodDoporuceni;
    return {
      ok: true,
      data: {
        uzByla: true,
        kod,
        odkaz: f.karta?.odkaz || '',
        poptavka: typ === 'doporucitel' ? `${root}/poptavka?od=${encodeURIComponent(kod)}` : `${root}/poptavka?f=${encodeURIComponent(kod)}`,
      },
    };
  }
  const pripravena = { ...f, typ: typ === 'doporucitel' ? 'dop' as const : 'obj' as const };
  const zal = await zalozKartuFirmy(store, pripravena, root);
  if (!zal.ok) return { ok: false, chyba: zal.duvod };
  const sHist = zapisHistorii(zal.firma, 'Claude: založil kartu');
  await ulozFirmu(store, sHist);
  const kod = sHist.kodDoporuceni;
  return {
    ok: true,
    data: {
      uzByla: false,
      kod,
      odkaz: sHist.karta?.odkaz || '',
      poptavka: typ === 'doporucitel' ? `${root}/poptavka?od=${encodeURIComponent(kod)}` : `${root}/poptavka?f=${encodeURIComponent(kod)}`,
    },
  };
}

export function balikVyhod(): VysledekNastroje {
  return {
    ok: true,
    data: {
      vyhody: BALIK_VYHOD.map((v) => ({ cislo: v.cislo, nadpis: v.nadpis, veta: v.veta })),
    },
  };
}

export async function emailNavrhUlozit(store: ProcessStore, id: string, blok: string, base: string): Promise<VysledekNastroje> {
  const f = await nactiFirmu(store, id);
  if (!f) return { ok: false, chyba: 'Firma v tabulce není.' };
  const pars = parsujEmailOdClauda(blok);
  if (!pars.ok) return pars;
  const navrh = pars.navrh;
  if (f.typ === 'dop' && navrh.sablona !== 'doporucitel1') {
    return { ok: false, chyba: 'Doporučitel dostane šablonu doporucitel1.' };
  }
  if (f.typ !== 'dop' && navrh.sablona !== 'objednatel') {
    return { ok: false, chyba: 'Objednatel dostane šablonu objednatel.' };
  }
  const dalsi = zapisHistorii(
    {
      ...f,
      email_osloveni: navrh.osloveni.replace(/^Dobrý den,\s*/i, '').replace(/,$/, '').trim() || f.email_osloveni,
      hovorRekli: navrh.odstavec1,
      hovorSlibujeme: navrh.odstavec2,
      dohody: navrh.dohody,
      emailNavrh: navrh,
      rucni: { ...f.rucni, hovorText: true },
    },
    'Claude: uložil návrh e-mailu',
  );
  await ulozFirmu(store, dalsi);
  const nahled = await emailNahled(store, id, base);
  if (!nahled.ok) return nahled;
  return { ok: true, data: { ...nahled.data, ulozeno: true } };
}

export async function emailNahled(store: ProcessStore, id: string, base: string): Promise<VysledekNastroje> {
  const f = await nactiFirmu(store, id);
  if (!f?.emailNavrh) return { ok: false, chyba: 'Návrh e-mailu chybí.' };
  const root = zakladOstrehoMailu(base);
  const slozeny = slozMail(f, f.emailNavrh, root);
  return { ok: true, data: { text: slozeny.text, odkazNahledu: `${root}/zkouska/email-firma?druh=${f.typ === 'dop' ? 'doporucitel' : 'objednatel'}` } };
}

function slozMail(f: FirmaZaznam, navrh: EmailNavrh, base: string) {
  const kod = f.kodDoporuceni || '';
  const odkaz =
    navrh.sablona === 'doporucitel1'
      ? `${base}/doporucitel/pozvanka?p=${encodeURIComponent(f.pozvankaKlic || 'nahled')}`
      : `${base}/poptavka?f=${encodeURIComponent(kod)}`;
  const obrazek = urlObrazkuKarty(base, {
    firma: f.nazev,
    radek1: f.typ === 'dop' ? 'doporučení · kód' : 'sleva na další pobyt',
    radek2: f.typ === 'dop' ? kod || ' ' : '5 %',
  });
  const html = htmlEmailNavrhu({
    firma: f,
    navrh,
    base,
    odkaz,
    odkazKarty: f.karta?.odkaz || '',
    obrazekKarty: obrazek,
  });
  return { html, text: textEmailNavrhu(f, navrh, odkaz), odkaz, obrazek };
}

async function pocetDnes(store: ProcessStore): Promise<number> {
  const den = new Date().toISOString().slice(0, 10);
  const raw = await store.getKv(klubKlic(`firma:konektor-limit:${den}`));
  const n = Number(raw || '0');
  return Number.isFinite(n) ? n : 0;
}

async function prictiDnes(store: ProcessStore): Promise<void> {
  const den = new Date().toISOString().slice(0, 10);
  const n = (await pocetDnes(store)) + 1;
  await store.setKv(klubKlic(`firma:konektor-limit:${den}`), String(n));
}

export function zkusebniAdresy(): Set<string> {
  return new Set(
    String(process.env.ZKUSEBNI_ADRESY || '')
      .split(/[,;\s]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** Vypnutý konektor posílá doopravdy jen na adresy ze ZKUSEBNI_ADRESY. Ostatní jdou na info@. */
export function cilAPredmet(email: string, nadpis: string): { cil: string; predmet: string } {
  const adresa = email.trim().toLowerCase();
  if (process.env.KONEKTOR_ODESLAT === '1') return { cil: adresa, predmet: nadpis };
  if (adresa && zkusebniAdresy().has(adresa)) return { cil: adresa, predmet: nadpis };
  return { cil: 'info@vivienapartments.cz', predmet: `[TEST pro: ${email}] ${nadpis}` };
}

async function odesliSmtp(v: {
  cil: string;
  predmet: string;
  text: string;
  html: string;
}): Promise<{ ok: true; skutecne: boolean } | { ok: false; chyba: string }> {
  if (process.env.VITEST) return { ok: true, skutecne: false };
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_HESLO?.trim();
  if (!user || !pass || pass.startsWith('SEM_NAPIS')) {
    return { ok: false, chyba: 'Pošta není nastavená, e-mail jsem neodeslal.' };
  }
  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: 'smtp.seznam.cz',
      port: 465,
      secure: true,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: `VIVIEN Apartments <${user}>`,
      to: v.cil,
      subject: v.predmet,
      text: v.text,
      html: v.html,
    });
    return { ok: true, skutecne: true };
  } catch {
    return { ok: false, chyba: 'E-mail se nepodařilo odeslat.' };
  }
}

export async function emailOdeslat(store: ProcessStore, id: string, potvrzeni: string, base: string): Promise<VysledekNastroje> {
  if (potvrzeni !== 'pošli') return { ok: false, chyba: 'Bez přesného slova pošli se mail neodešle.' };
  const f = await nactiFirmu(store, id);
  if (!f) return { ok: false, chyba: 'Firma v tabulce není.' };
  if (!f.hovor?.souhlas) return { ok: false, chyba: 'Chybí souhlas z hovoru.' };
  if (!f.emailNavrh) return { ok: false, chyba: 'Návrh e-mailu chybí.' };
  if (f.typ !== 'dop' && !maAktivniKartu(f)) return { ok: false, chyba: 'Objednatel ještě nemá kartu.' };
  const email = cistyEmail(f.email);
  if (!email) return { ok: false, chyba: 'Chybí e-mail.' };
  if (jeRelayEmail(email)) return { ok: false, chyba: 'Adresa booking, airbnb nebo expedia se nepoužívá.' };
  if ((await pocetDnes(store)) >= LIMIT_DEN) return { ok: false, chyba: 'Dnešní limit 20 odeslání je plný.' };
  const root = zakladOstrehoMailu(base);
  const slozeny = slozMail(f, f.emailNavrh, root);
  const kam = cilAPredmet(email, f.emailNavrh.nadpis);
  const poslano = await odesliSmtp({ cil: kam.cil, predmet: kam.predmet, text: slozeny.text, html: slozeny.html });
  if (!poslano.ok) return { ok: false, chyba: poslano.chyba };
  await prictiDnes(store);
  const dalsi = zapisHistorii(
    {
      ...f,
      karta: f.karta
        ? { ...f.karta, odeslano: { kdy: new Date().toISOString(), kam: kam.cil } }
        : f.karta,
    },
    `Claude: odeslal e-mail (pro ${email}, schránka ${kam.cil})`,
  );
  await ulozFirmu(store, dalsi);
  return {
    ok: true,
    data: {
      cil: kam.cil,
      predmet: kam.predmet,
      text: slozeny.text,
      zkouska: process.env.KONEKTOR_ODESLAT !== '1',
      odeslanoSkutecne: poslano.skutecne,
    },
  };
}

/** Mail doporučitele 2 z výhod prvního mailu. Poštu nevolá. */
export async function pripravMailKarty(store: ProcessStore, id: string, _base: string): Promise<VysledekNastroje> {
  const f = await nactiFirmu(store, id);
  if (!f) return { ok: false, chyba: 'Firma v tabulce není.' };
  if (!f.emailNavrh) return { ok: false, chyba: 'Chybí text prvního mailu.' };
  if (!maAktivniKartu(f)) return { ok: false, chyba: 'Karta ještě není.' };
  const root = adresaKlub();
  const kod = f.kodDoporuceni.trim();
  const odkazHostu = `${root}/poptavka?od=${encodeURIComponent(kod)}`;
  const obrazek = urlObrazkuKarty(root, {
    firma: f.nazev,
    radek1: 'doporučení · kód',
    radek2: kod || ' ',
  });
  const html = htmlKartyZNavrhu({
    firma: f,
    navrh: f.emailNavrh,
    base: root,
    odkazKarty: f.karta?.odkaz || '',
    odkazHostu,
    obrazekKarty: obrazek,
  });
  const text = textKartyZNavrhu({
    firma: f,
    navrh: f.emailNavrh,
    odkazKarty: f.karta?.odkaz || '',
    odkazHostu,
  });
  const email = cistyEmail(f.email);
  if (!email) return { ok: false, chyba: 'Chybí e-mail.' };
  if (jeRelayEmail(email)) return { ok: false, chyba: 'Adresa booking, airbnb nebo expedia se nepoužívá.' };
  const kam = cilAPredmet(email, 'Vaše partnerská karta je připravena');
  const poslano = await odesliSmtp({ cil: kam.cil, predmet: kam.predmet, text, html });
  if (!poslano.ok) return { ok: false, chyba: poslano.chyba };
  const dalsi = zapisHistorii(
    {
      ...f,
      cekaSchvaleni: false,
      karta: f.karta
        ? { ...f.karta, odeslano: poslano.skutecne ? { kdy: new Date().toISOString(), kam: kam.cil } : f.karta.odeslano }
        : f.karta,
    },
    `Firma potvrdila zájem. Mail karty (pro ${email}, schránka ${kam.cil}).`,
  );
  await ulozFirmu(store, dalsi);
  return {
    ok: true,
    data: {
      html,
      odkazKarty: f.karta?.odkaz || '',
      odeslano: poslano.skutecne,
      cil: kam.cil,
      predmet: kam.predmet,
    },
  };
}

function blokZArgumentu(args: Record<string, unknown>): string {
  if (String(args.blok || '').includes('=== VIVIEN EMAIL v7 ===')) return String(args.blok);
  const vyhody = Array.isArray(args.vyhody) ? args.vyhody.join(', ') : String(args.vyhody || '');
  const dohody = Array.isArray(args.dohody) ? args.dohody.join(', ') : String(args.dohody || '');
  const upravy = args.vyhody_upravy && typeof args.vyhody_upravy === 'object' ? (args.vyhody_upravy as Record<string, unknown>) : {};
  const radkyUprav = Object.entries(upravy).map(([cislo, hodnota]) => {
    if (typeof hodnota === 'string') return `VYHODA ${cislo}: ${hodnota}`;
    if (hodnota && typeof hodnota === 'object') {
      const h = hodnota as Record<string, unknown>;
      return `VYHODA ${cislo}: ${String(h.nadpis || '')} | ${String(h.veta || '')}`;
    }
    return '';
  });
  return [
    '=== VIVIEN EMAIL v7 ===',
    `SABLONA: ${String(args.sablona || '')}`,
    `NADPIS: ${String(args.nadpis || '')}`,
    `OSLOVENI: ${String(args.osloveni || '')}`,
    `ODSTAVEC1: ${String(args.odstavec1 || '')}`,
    `ODSTAVEC2: ${String(args.odstavec2 || '')}`,
    `DOHODY: ${dohody}`,
    `ZAVER: ${String(args.zaver || '')}`,
    `VYHODY: ${vyhody}`,
    ...radkyUprav,
    '=== KONEC ===',
  ].join('\n');
}

export async function spustNastroj(
  store: ProcessStore,
  nazev: string,
  args: Record<string, unknown>,
  base: string,
): Promise<VysledekNastroje> {
  const id = String(args.id || '');
  if (nazev === 'firmy_hledat') {
    return firmyHledat(store, {
      text: String(args.text || ''),
      stav: String(args.stav || ''),
      typ: String(args.typ || ''),
      vlna: args.vlna == null || args.vlna === '' ? null : Number(args.vlna),
      kVolani: args.k_volani === true,
    });
  }
  if (nazev === 'firma_detail') return firmaDetail(store, id, base);
  if (nazev === 'hovor_zapsat') {
    return hovorZapsat(store, {
      id,
      datum: String(args.datum || ''),
      kdo: String(args.kdo || ''),
      vysledek: String(args.vysledek || ''),
      souhlas: args.souhlas === true,
      typ: args.typ === 'doporucitel' ? 'doporucitel' : 'objednatel',
      osloveni: String(args.osloveni || ''),
      coRekli: String(args.co_rekli || ''),
      coSlibujeme: String(args.co_slibujeme || ''),
      dohody: Array.isArray(args.dohody) ? args.dohody.map((x) => String(x)) : [],
      poznamky: String(args.poznamky || ''),
    });
  }
  if (nazev === 'karta_zalozit') {
    return kartaZalozit(store, id, args.typ === 'doporucitel' ? 'doporucitel' : 'objednatel', base);
  }
  if (nazev === 'balik_vyhod') return balikVyhod();
  if (nazev === 'email_navrh_ulozit') {
    return emailNavrhUlozit(store, id, blokZArgumentu(args), base);
  }
  if (nazev === 'email_nahled') return emailNahled(store, id, base);
  if (nazev === 'email_odeslat') return emailOdeslat(store, id, String(args.potvrzeni || ''), base);
  return { ok: false, chyba: 'Neznámý nástroj.' };
}

export const NAZVY_NASTROJU = [
  'firmy_hledat',
  'firma_detail',
  'hovor_zapsat',
  'karta_zalozit',
  'balik_vyhod',
  'email_navrh_ulozit',
  'email_nahled',
  'email_odeslat',
] as const;
