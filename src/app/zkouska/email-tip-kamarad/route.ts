import { NextResponse } from 'next/server';
import { htmlTipKamaradovi, predmetTipKamaradovi } from '@/lib/tip-kamarad-email';
import { GUIDE_LANGS, type GuideLang } from '@/lib/types';

/**
 * Náhled e-mailu tipu kamarádovi.
 * ?lang=de  ·  ?jmeno=Manuel
 */
export function GET(req: Request) {
  const u = new URL(req.url);
  const langRaw = (u.searchParams.get('lang') || 'cs').trim();
  const lang: GuideLang = GUIDE_LANGS.includes(langRaw as GuideLang)
    ? (langRaw as GuideLang)
    : 'cs';
  const jmeno = (u.searchParams.get('jmeno') || 'Manuel').trim() || 'Manuel';
  const odkaz = `${u.protocol}//${u.host}/poptavka?od=TESTTIP&lang=${lang}`;
  const html = htmlTipKamaradovi(lang, jmeno, odkaz);
  const predmet = predmetTipKamaradovi(lang);
  const banner = `<div style="position:sticky;top:0;z-index:9;background:#c9a84c;color:#1a1510;font-family:Arial,sans-serif;font-size:14px;font-weight:700;text-align:center;padding:10px 12px;">NÁHLED · tip kamarádovi · ${lang} · ${predmet}</div>`;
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
