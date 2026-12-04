import { NextResponse } from 'next/server';
import {
  htmlZpravaPoptavkyHostovi,
  nadpisNejdePoptavky,
  nadpisPotvrzeniPoptavky,
  predmetNejdePoptavky,
  predmetPotvrzeniPoptavky,
  textNejdeProEmail,
  textPotvrzeniProEmail,
  type PoptavkaEmailVerze,
} from '@/lib/poptavka-potvrzeni-email';
import { GUIDE_LANGS, type GuideLang } from '@/lib/types';

/**
 * Náhled učesaného e-mailu po potvrzení poptávky.
 * ?v=1|2|3|4  ·  ?typ=potvrzeni|nejde  ·  ?lang=de
 */
export function GET(req: Request) {
  const u = new URL(req.url);
  const vRaw = Number(u.searchParams.get('v') || '4');
  const verze = ([1, 2, 3, 4].includes(vRaw) ? vRaw : 4) as PoptavkaEmailVerze;
  const typ = (u.searchParams.get('typ') || 'potvrzeni').toLowerCase();
  const nejde = typ === 'nejde';
  const langRaw = (u.searchParams.get('lang') || 'cs').trim();
  const lang: GuideLang = GUIDE_LANGS.includes(langRaw as GuideLang)
    ? (langRaw as GuideLang)
    : 'cs';
  const jmeno = lang === 'de' ? 'Manuel' : 'Martine';
  const predmet = nejde
    ? predmetNejdePoptavky(false, lang)
    : predmetPotvrzeniPoptavky(false, lang);
  const nadpis = nejde ? nadpisNejdePoptavky(lang) : nadpisPotvrzeniPoptavky(lang);
  const text = nejde
    ? textNejdeProEmail(jmeno, '', lang)
    : textPotvrzeniProEmail(jmeno, lang);

  const html = htmlZpravaPoptavkyHostovi({
    predmet,
    nadpis,
    text,
    jmeno,
    termin: lang === 'de' ? '12.–14. 12. 2026 · 2 Nächte' : '12.–14. 12. 2026 · 2 noci',
    apartman: lang === 'cs' ? 'Jemná harmonie' : 'Gentle Harmony',
    cena: nejde ? '' : '4 750 Kč → 5 % 4 513 Kč',
    verze,
    lang,
  });

  const popisky: Record<PoptavkaEmailVerze, string> = {
    1: '1 · čistě',
    2: '2 · řádek VIVIEN',
    3: '3 · pozdrav',
    4: '4 · box + telefon',
  };

  const odkazyVerzi = ([1, 2, 3, 4] as PoptavkaEmailVerze[])
    .map(
      (n) =>
        `<a href="?v=${n}&typ=${nejde ? 'nejde' : 'potvrzeni'}&lang=${lang}" style="color:#1a1510;margin:0 6px;${n === verze ? 'text-decoration:underline;font-weight:900;' : ''}">${n}</a>`,
    )
    .join('');

  const banner = `<div style="position:sticky;top:0;z-index:9;background:#c9a84c;color:#1a1510;font-family:Arial,sans-serif;font-size:13px;font-weight:700;text-align:center;padding:10px 12px;line-height:1.45;">
    NÁHLED · ${popisky[verze]} · ${lang}<br>
    verze ${odkazyVerzi}
    · <a href="?v=${verze}&typ=potvrzeni&lang=${lang}" style="color:#1a1510;">potvrzení</a>
    · <a href="?v=${verze}&typ=nejde&lang=${lang}" style="color:#1a1510;">nejde</a>
    · <a href="?v=${verze}&typ=${nejde ? 'nejde' : 'potvrzeni'}&lang=de" style="color:#1a1510;">DE</a>
    · <a href="?v=${verze}&typ=${nejde ? 'nejde' : 'potvrzeni'}&lang=cs" style="color:#1a1510;">CS</a>
  </div>`;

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
