/**
 * Dvě veřejné adresy (stejná aplikace na Vercelu):
 * - klub = poptávka, karta, tip kamarádovi (club.vivienapartments.cz běží)
 * - příjezd = odkaz na průvodce z e-mailu (zatím vercel.app, doména příjezdu není napojená)
 */
export const ADRESA_KLUB = 'https://club.vivienapartments.cz';
export const ADRESA_PRUJEZD = 'https://prijezd.vivienapartments.cz';
export const OSTRA_ADRESA_ZALOHA = 'https://vivien-prijezdy-six.vercel.app';

/** @deprecated použij adresaKlub() */
export const OSTRA_ADRESA = OSTRA_ADRESA_ZALOHA;

function zEnv(klic: string): string {
  return (process.env[klic] || '').trim().replace(/\/$/, '');
}

function jeLokalni(url: string): boolean {
  return url.includes('127.0.0.1') || url.includes('localhost');
}

/** Příjezdová doména ještě není napojená. Klub (poptávka, karta) už běží. */
export function domenaJesteNebezi(url: string): boolean {
  try {
    const h = new URL(url).hostname.toLowerCase();
    return h === 'prijezd.vivienapartments.cz';
  } catch {
    return false;
  }
}

function ostráNeboZaloha(url: string): string {
  if (!url || jeLokalni(url) || domenaJesteNebezi(url)) return OSTRA_ADRESA_ZALOHA;
  return url;
}

/** Na Preview vždy adresa tohoto nasazení (test data nejsou na ostré). */
function adresaPreviewNasazeni(): string | null {
  if (process.env.VERCEL_ENV !== 'preview') return null;
  const u = (process.env.VERCEL_URL || process.env.NEXT_PUBLIC_VERCEL_URL || '')
    .trim()
    .replace(/^https?:\/\//, '');
  if (!u) return null;
  return `https://${u}`;
}

/** Poptávka, tip kamarádovi, karta klubu. Na Preview zůstane adresa toho nasazení. */
export function adresaKlub(): string {
  const preview = adresaPreviewNasazeni();
  if (preview) return preview;
  const z = zEnv('NEXT_PUBLIC_KLUB_URL') || zEnv('NEXT_PUBLIC_BASE_URL');
  if (!z || jeLokalni(z) || domenaJesteNebezi(z)) return ADRESA_KLUB;
  return z;
}

/** Průvodce z e-mailu. Env: PRUVODCE_BASE_URL. */
export function adresaPrujezd(): string {
  const preview = adresaPreviewNasazeni();
  if (preview) return preview;
  return ostráNeboZaloha(zEnv('PRUVODCE_BASE_URL'));
}

/** @deprecated použij adresaKlub() */
export function verejnaAdresa(): string {
  return adresaKlub();
}

/**
 * Odkaz na příjezd (průvodce) přepíše na vercel.app. Odkaz na klub nechá.
 * Cestu, query i hash nechá.
 */
export function opravVerejnyOdkaz(url: string): string {
  const raw = String(url || '').trim();
  if (!raw) return OSTRA_ADRESA_ZALOHA;
  try {
    const u = new URL(raw);
    if (!domenaJesteNebezi(u.origin)) return raw;
    return `${OSTRA_ADRESA_ZALOHA}${u.pathname}${u.search}${u.hash}`;
  } catch {
    return raw;
  }
}
