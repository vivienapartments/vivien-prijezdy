import { NextResponse } from 'next/server';
import { htmlPodekovaniEmail } from '@/lib/podekovani-email';
import { nazevUrovne } from '@/lib/klub-uroven-nazvy';
import { GUIDE_LANGS, type GuideLang } from '@/lib/types';

/**
 * Náhled e-mailu poděkování.
 * ?barva=stribrna|zlata
 * ?lang=de (výchozí cs)
 * ?booking=0 přímý / věrný host (výchozí booking=1)
 * ?jmeno=Manuel%20Peter
 */
export function GET(req: Request) {
  const u = new URL(req.url);
  const barvaRaw = (u.searchParams.get('barva') || u.searchParams.get('v') || 'stribrna').toLowerCase();
  const zlata = barvaRaw === 'zlata' || barvaRaw === '2' || barvaRaw === 'zlaty';
  const langRaw = (u.searchParams.get('lang') || 'cs').trim();
  const lang: GuideLang = GUIDE_LANGS.includes(langRaw as GuideLang)
    ? (langRaw as GuideLang)
    : 'cs';
  const booking =
    u.searchParams.get('booking') !== '0' &&
    u.searchParams.get('primy') !== '1' &&
    u.searchParams.get('zdroj') !== 'primy';
  const jmeno = (u.searchParams.get('jmeno') || 'Pravoslav Tomek').trim() || 'Pravoslav Tomek';
  const asset = `${u.protocol}//${u.host}`;
  const odkazKarty = `${asset}/klub?k=test-tomek-pravoslav`;
  const urovenId = booking ? 'host' : 'staly';

  const klub = {
    odkazKarty,
    jmeno,
    urovenId,
    urovenNazev: nazevUrovne(urovenId, lang, false),
    slevaPct: booking ? 5 : 6,
    booking,
    urovenNova: booking,
    dalsiNazev: booking
      ? nazevUrovne('staly', lang, false)
      : nazevUrovne('bronz', lang, false),
    dalsiPct: booking ? 6 : 7,
    chybiKc: booking ? 8000 : 1500,
    pruhPct: booking ? 0 : 55,
    kartaReprezentacni: true,
    navrhKarty: 1 as const,
    kartaBarva: (zlata ? 'zlata' : 'stribrna') as 'stribrna' | 'zlata',
  };

  const html = htmlPodekovaniEmail(
    lang,
    `${asset}/zkouska/po-odjezdu`,
    asset,
    `${asset}/klub?k=test-tomek-pravoslav&doporucit=1`,
    `${asset}/klub?k=test-tomek-pravoslav&plocha=1`,
    `${asset}/poptavka?zkouska=1`,
    klub,
  );

  const popisek = zlata
    ? `NÁHLED · zlatá karta · ${lang}`
    : `NÁHLED · stříbrná karta · ${lang}`;
  const banner = `<div style="position:sticky;top:0;z-index:9;background:#c9a84c;color:#1a1510;font-family:Arial,sans-serif;font-size:14px;font-weight:700;text-align:center;padding:10px 12px;">${popisek} · <a href="/zkouska/karta-email-tri" style="color:#1a1510;">zpět k výběru</a></div>`;
  const withBanner = html.replace(
    '<body style="margin:0;padding:0;background:#0d0b0a;">',
    `<body style="margin:0;padding:0;background:#0d0b0a;">${banner}`,
  );

  return new NextResponse(withBanner, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
