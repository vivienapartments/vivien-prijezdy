import { NextResponse } from 'next/server';
import type { FirmaZaznam } from '@/lib/firmy';
import { prehledPrihlasen } from '@/lib/prehled-session';
import {
  htmlEmailFirmy,
  htmlKartyPoSchvaleni,
  UKAZKA_INFORMA,
  UKAZKA_NORTHMED,
  urlObrazkuKarty,
} from '@/lib/firmy-email';

function prazdna(cast: Partial<FirmaZaznam>): FirmaZaznam {
  return {
    ref: 'N-00',
    vlna: 1,
    poradi: 1,
    typ: 'obj',
    nazev: '',
    kontaktOsoba: '',
    telefon: '',
    telefon2: '',
    email: 'ukazka@firma.cz',
    misto: 'České Budějovice',
    ico: '',
    potencial: '',
    kdoByJezdil: '',
    segment: '',
    kodDoporuceni: '',
    email_sablona: 'B',
    email_osloveni: '',
    email_firma: '',
    email_nabidka: '',
    coONichVime: '',
    hovorRekli: '',
    hovorSlibujeme: '',
    cekaSchvaleni: false,
    pozvankaKlic: '',
    zdroje: [],
    hovor: { datum: '', vysledek: 'zajem', souhlas: true, krok: '', termin: '', skym: '', poznamky: '' },
    karta: null,
    rucni: {},
    ...cast,
  };
}

/** Na ostrém Vercelu je náhled jen pro přihlášený přehled. Lokálně a na Preview zůstává otevřený. */
function nahledEmailFirmyJenProPrihlasene(): boolean {
  return process.env.VERCEL_ENV === 'production';
}

/** Náhled tří mailů. ?druh=objednatel | doporucitel | karta. Vymyšlené firmy. */
export async function GET(req: Request) {
  if (nahledEmailFirmyJenProPrihlasene() && !(await prehledPrihlasen())) {
    return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  const u = new URL(req.url);
  const druh = u.searchParams.get('druh') || 'objednatel';
  const base = u.origin;
  let html = '';
  let popisek = '';
  if (druh === 'doporucitel') {
    const firma = prazdna({
      typ: 'dop',
      nazev: UKAZKA_INFORMA.nazev,
      email_osloveni: UKAZKA_INFORMA.osloveni,
      hovorRekli: UKAZKA_INFORMA.rekli,
      hovorSlibujeme: UKAZKA_INFORMA.slibujeme,
      kdoByJezdil: 'účastníci kurzů',
      kodDoporuceni: 'INFORMA',
    });
    html = htmlEmailFirmy({
      firma,
      odkaz: `${base}/doporucitel/pozvanka?zkouska=1&osoba=Jan%20Seidenglanz&nazev=INFORMA&email=ukazka@informa.cz&telefon=%2B420%20777%20000%20111&ico=12345678`,
      base,
    });
    popisek = '1. mail doporučitele · INFORMA';
  } else if (druh === 'karta') {
    html = htmlKartyPoSchvaleni({
      osloveni: UKAZKA_INFORMA.osloveni,
      odkaz: `${base}/klub?k=nahled-informa`,
      skupina: 'účastníky',
      obrazekKarty: urlObrazkuKarty(base, {
        firma: 'INFORMA',
        radek1: 'doporučení · kód',
        radek2: 'INFORMA',
      }),
      base,
    });
    popisek = '2. mail doporučitele · INFORMA';
  } else {
    const firma = prazdna({
      typ: 'obj',
      nazev: UKAZKA_NORTHMED.nazev,
      email_osloveni: UKAZKA_NORTHMED.osloveni,
      hovorRekli: UKAZKA_NORTHMED.rekli,
      hovorSlibujeme: UKAZKA_NORTHMED.slibujeme,
      kodDoporuceni: 'NORTHMED',
    });
    html = htmlEmailFirmy({
      firma,
      odkaz: `${base}/poptavka?f=NORTHMED`,
      odkazKarty: `${base}/klub?k=nahled-northmed`,
      obrazekKarty: urlObrazkuKarty(base, {
        firma: 'NORTH MED',
        radek1: 'sleva na další pobyt',
        radek2: '5 %',
      }),
      base,
    });
    popisek = 'Objednatel · NORTH MED';
  }
  const odkazy = [
    ['objednatel', 'Objednatel'],
    ['doporucitel', 'Doporučitel 1'],
    ['karta', 'Doporučitel 2'],
  ]
    .map(
      ([id, nazev]) =>
        `<a href="?druh=${id}" style="color:#1a1510;margin:0 8px;${id === druh ? 'font-weight:900;text-decoration:underline;' : ''}">${nazev}</a>`,
    )
    .join('');
  const banner = `<div style="position:sticky;top:0;z-index:9;background:#c9a84c;color:#1a1510;font-family:Arial,sans-serif;font-size:13px;font-weight:700;text-align:center;padding:10px 12px;">Náhled · ${popisek}<br>${odkazy}</div>`;
  const withBanner = html.replace(
    '<body style="margin:0;padding:0;background:#0d0b0a;">',
    `<body style="margin:0;padding:0;background:#0d0b0a;">${banner}`,
  );
  return new NextResponse(withBanner, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
