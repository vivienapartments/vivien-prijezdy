/**
 * Návrh mailu od Clauda. Vzhled skládá schválené v7, texty bereme z bloku.
 */

import type { FirmaEmailNavrh, FirmaZaznam } from './firmy';
import { htmlDoporucitelV7, htmlKartaV7, htmlObjednatelV7, type DopisV7 } from './firmy-email-v7';
import { dohodyDoKruhu, jeDohodaId, vyhodaDoKruhu, vyhodaPodleCisla, type DohodaId } from './firmy-vyhody';
import { adresaKlub } from './verejna-adresa';

export type EmailNavrh = FirmaEmailNavrh;

const POVINNE = ['SABLONA', 'NADPIS', 'OSLOVENI', 'ODSTAVEC1', 'ODSTAVEC2', 'ZAVER', 'VYHODY'] as const;

function radkyBloku(blok: string): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const radek of blok.split(/\r?\n/)) {
    const m = radek.match(/^([A-Z0-9 ]+):\s*(.*)$/);
    if (!m) continue;
    mapa.set(m[1].trim(), m[2].trim());
  }
  return mapa;
}

export function parsujEmailOdClauda(blok: string): { ok: true; navrh: EmailNavrh } | { ok: false; chyba: string } {
  const text = String(blok || '').replace(/^\uFEFF/, '').trim();
  if (!text.includes('=== VIVIEN EMAIL v7 ===') || !text.includes('=== KONEC ===')) {
    return { ok: false, chyba: 'Blok musí začínat === VIVIEN EMAIL v7 === a končit === KONEC ===.' };
  }
  const telo = text.slice(text.indexOf('=== VIVIEN EMAIL v7 ==='), text.indexOf('=== KONEC ==='));
  const pole = radkyBloku(telo);
  for (const klic of POVINNE) {
    if (!pole.get(klic)) return { ok: false, chyba: `chybí ${klic}` };
  }
  const sablona = pole.get('SABLONA') as string;
  if (sablona !== 'objednatel' && sablona !== 'doporucitel1') {
    return { ok: false, chyba: 'SABLONA musí být objednatel nebo doporucitel1.' };
  }
  const cisla = (pole.get('VYHODY') || '')
    .split(',')
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isInteger(n));
  if (cisla.length !== 6) return { ok: false, chyba: 'VYHODY musí mít přesně 6 čísel.' };
  if (cisla.some((n) => !vyhodaPodleCisla(n))) return { ok: false, chyba: 'Neznámé číslo výhody.' };
  const dohody = (pole.get('DOHODY') || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  if (sablona !== 'objednatel' && dohody.length) {
    return { ok: false, chyba: 'DOHODY patří jen k objednateli.' };
  }
  if (dohody.some((id) => !jeDohodaId(id))) return { ok: false, chyba: 'Neznámá dohoda.' };
  const upravy: EmailNavrh['upravy'] = {};
  for (const [klic, hodnota] of pole) {
    const m = klic.match(/^VYHODA (\d+)$/);
    if (!m) continue;
    const casti = hodnota.split('|').map((x) => x.trim());
    if (casti.length < 2 || !casti[0] || !casti[1]) {
      return { ok: false, chyba: `${klic} má být nadpis | věta.` };
    }
    upravy[m[1]] = { nadpis: casti[0], veta: casti.slice(1).join(' | ') };
  }
  return {
    ok: true,
    navrh: {
      sablona,
      nadpis: pole.get('NADPIS') || '',
      osloveni: pole.get('OSLOVENI') || '',
      odstavec1: pole.get('ODSTAVEC1') || '',
      odstavec2: pole.get('ODSTAVEC2') || '',
      dohody: dohody as DohodaId[],
      zaver: pole.get('ZAVER') || '',
      vyhody: cisla,
      upravy,
      ulozeno: new Date().toISOString(),
    },
  };
}

export function vyhodyNavrhu(navrh: EmailNavrh) {
  return navrh.vyhody.map((cislo) => {
    const v = vyhodaPodleCisla(cislo)!;
    return vyhodaDoKruhu(v, navrh.upravy[String(cislo)]);
  });
}

function dopisZ(firma: FirmaZaznam, navrh: EmailNavrh): DopisV7 {
  const osloveni = firma.email_osloveni.trim();
  return {
    osloveni: navrh.osloveni.trim() || (osloveni ? `Dobrý den, ${osloveni},` : ''),
    odstavec1: firma.hovorRekli.trim() || navrh.odstavec1,
    odstavec2: firma.hovorSlibujeme.trim() || navrh.odstavec2,
    zaver: navrh.zaver,
  };
}

export function textKartyZNavrhu(v: {
  firma: FirmaZaznam;
  navrh: EmailNavrh;
  odkazKarty: string;
  odkazHostu: string;
}): string {
  const osloveni = v.firma.email_osloveni.trim();
  const pozdrav = osloveni ? `Dobrý den, ${osloveni},` : v.navrh.osloveni;
  const vyhody = vyhodyNavrhu(v.navrh)
    .map((polozka) => `${polozka.nazev}. ${polozka.veta}`)
    .join('\n');
  return [
    'Vaše partnerská karta je připravena',
    pozdrav,
    'děkuji za potvrzení naší spolupráce. Připravili jsme pro vás osobní partnerskou kartu VIVIEN Club, díky které můžete našim společným hostům jednoduše doporučit ubytování.',
    'Na kartě najdete přehled sjednaných výhod i svůj osobní odkaz, který můžete předávat účastníkům vašich kurzů.',
    v.odkazKarty,
    v.odkazHostu,
    vyhody,
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function textEmailNavrhu(firma: FirmaZaznam, navrh: EmailNavrh, odkaz: string): string {
  const dopis = dopisZ(firma, navrh);
  const vyhody = vyhodyNavrhu(navrh)
    .map((v) => `${v.nazev}. ${v.veta}`)
    .join('\n');
  const dohody =
    navrh.sablona === 'objednatel'
      ? dohodyDoKruhu(navrh.dohody)
          .map((d) => `${d.nazev}. ${d.veta}`)
          .join('\n')
      : '';
  return [navrh.nadpis, dopis.osloveni, dopis.odstavec1, dopis.odstavec2, dohody, dopis.zaver, vyhody, odkaz]
    .filter(Boolean)
    .join('\n\n');
}

/** Ostrý mail má odkazy na club. Náhled na localhostu nechá adresu náhledu. */
export function zakladOstrehoMailu(base: string): string {
  try {
    const h = new URL(base).hostname;
    if (h === 'localhost' || h === '127.0.0.1') return base.replace(/\/$/, '');
  } catch {
    /* club */
  }
  return adresaKlub();
}

export function htmlEmailNavrhu(v: {
  firma: FirmaZaznam;
  navrh: EmailNavrh;
  base: string;
  odkaz: string;
  odkazKarty: string;
  obrazekKarty: string;
}): string {
  const dopis = dopisZ(v.firma, v.navrh);
  const vyhody = vyhodyNavrhu(v.navrh);
  if (v.navrh.sablona === 'doporucitel1') {
    return htmlDoporucitelV7({
      base: v.base,
      firma: v.firma.nazev,
      odkazPotvrzeni: v.odkaz,
      nadpis: v.navrh.nadpis,
      dopis,
      vyhody,
    });
  }
  return htmlObjednatelV7({
    base: v.base,
    firma: v.firma.nazev,
    odkazTermin: v.odkaz,
    odkazKarty: v.odkazKarty,
    obrazekKarty: v.obrazekKarty,
    vzhled: 3,
    spodek: 4,
    nadpis: v.navrh.nadpis,
    dopis,
    dohody: dohodyDoKruhu(v.firma.dohody ?? v.navrh.dohody),
    vyhody,
  });
}

export function htmlKartyZNavrhu(v: {
  firma: FirmaZaznam;
  navrh: EmailNavrh;
  base: string;
  odkazKarty: string;
  odkazHostu: string;
  obrazekKarty: string;
}): string {
  const osloveni = v.firma.email_osloveni.trim();
  return htmlKartaV7({
    base: v.base,
    firma: v.firma.nazev,
    odkazKarty: v.odkazKarty,
    odkazHostu: v.odkazHostu,
    obrazekKarty: v.obrazekKarty,
    osloveni: osloveni ? `Dobrý den, ${osloveni},` : v.navrh.osloveni,
    vyhody: vyhodyNavrhu(v.navrh),
  });
}

export function textProClauda(f: FirmaZaznam): string {
  const typ = f.typ === 'dop' ? 'doporucitel' : 'objednatel';
  const kod = f.kodDoporuceni.trim() || 'karta zatím není';
  return [
    `FIRMA: ${f.nazev} · ID ${f.ref} · typ ${typ} · jazyk ${f.jazyk?.trim() || 'cs'}`,
    `KONTAKT: ${f.email_osloveni || 'oslovení chybí'} · ${f.email || 'e-mail chybí'}`,
    `KATEGORIE: ${f.segment || 'neuvedeno'} · CO O NICH VÍME: ${f.coONichVime || 'neuvedeno'}`,
    `HOVOR ${f.hovor?.datum || 'bez data'}, volala ${f.hovor?.skym || 'neuvedeno'}: výsledek ${f.hovor?.vysledek || 'neuvedeno'}, souhlas ${f.hovor?.souhlas ? 'ano' : 'ne'}`,
    `CO ŘEKLI: ${f.hovorRekli || 'neuvedeno'}`,
    `CO SLIBUJEME: ${f.hovorSlibujeme || 'neuvedeno'}`,
    `POZNÁMKY: ${f.hovor?.poznamky || 'neuvedeno'}`,
    `KÓD KARTY: ${kod}`,
  ].join('\n');
}

export function stavTextuFirmy(f: FirmaZaznam): 'chybi' | 'navrh' | 'odeslano' {
  if (f.karta?.odeslano?.kdy) return 'odeslano';
  if (f.emailNavrh) return 'navrh';
  return 'chybi';
}

export function cekaNaTextOdClauda(f: FirmaZaznam): boolean {
  return Boolean(f.hovor?.souhlas) && !f.emailNavrh && !f.karta?.odeslano?.kdy;
}
