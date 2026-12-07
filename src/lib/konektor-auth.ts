/**
 * Přihlášení konektoru. Stejné heslo jako přehled, ale vlastní token.
 * Heslo se nikam nezapisuje. Token z přehledu sem nepatří a tenhle token nepatří do přehledu.
 */

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { hesloSedí } from './admin-auth';
import { klubKlic } from './klub-klic';
import type { ProcessStore } from './store';

const KOD_MINUT = 10;
export const KONEKTOR_MAX_AGE_SEC = 60 * 60 * 24 * 30;
export const KONEKTOR_CLIENT_ID = 'vivien-konektor';

const NAVRATY = new Set([
  'https://claude.ai/api/mcp/auth_callback',
  'https://claude.com/api/mcp/auth_callback',
]);

const OKNO_MS = 15 * 60 * 1000;
const MAX_POKUSU = 5;

function klicPokusu(ip: string): string {
  const bezpecna = ip.replace(/[^a-zA-Z0-9.:_-]/g, '').slice(0, 80) || 'local';
  return klubKlic(`firma:konektor-pokusy:${bezpecna}`);
}

async function nactiPokusy(store: ProcessStore, ip: string, now: number): Promise<number[]> {
  const raw = await store.getKv(klicPokusu(ip));
  let list: unknown = [];
  try {
    list = JSON.parse(raw || '[]');
  } catch {
    list = [];
  }
  return (Array.isArray(list) ? list : [])
    .map((t) => Number(t))
    .filter((t) => Number.isFinite(t) && now - t < OKNO_MS);
}

function secret(): string {
  const token = process.env.PRUVODCE_TOKEN_SECRET?.trim() || '';
  if (token.length >= 32) return token;
  return process.env.ADMIN_HESLO?.trim() || '';
}

function safeEq(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  if (x.length !== y.length) return false;
  return timingSafeEqual(x, y);
}

function klicKodu(kod: string): string {
  return klubKlic(`firma:konektor-kod:${kod}`);
}

function klicGenerace(): string {
  return klubKlic('firma:konektor-generace');
}

export function jeOstraProdukce(): boolean {
  if (process.env.VERCEL_ENV === 'preview') return false;
  if (process.env.VERCEL_ENV === 'production') return true;
  return process.env.NODE_ENV === 'production';
}

/** Přesná návratová adresa Clauda. Localhost jen mimo ostrou produkci. */
export function smiNavrat(raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.username || u.password || u.search || u.hash) return false;
  const presne = `${u.origin}${u.pathname.replace(/\/$/, '')}`;
  if (NAVRATY.has(presne)) return true;
  if (jeOstraProdukce()) return false;
  return u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1');
}

export async function konektorLoginPovolen(store: ProcessStore, ip: string, now = Date.now()): Promise<boolean> {
  const list = await nactiPokusy(store, ip, now);
  return list.length < MAX_POKUSU;
}

export async function zapisSpatneHesloKonektoru(store: ProcessStore, ip: string, now = Date.now()): Promise<void> {
  const list = await nactiPokusy(store, ip, now);
  list.push(now);
  await store.setKv(klicPokusu(ip), JSON.stringify(list));
}

function pkceSedí(challenge: string, verifier: string): boolean {
  if (!challenge || !verifier) return false;
  const suma = createHash('sha256').update(verifier).digest('base64url');
  return safeEq(suma, challenge.replace(/=+$/, ''));
}

export type VystaveniKodu =
  | { ok: true; kod: string }
  | { ok: false; duvod: 'pkce' | 'pauza' | 'heslo' };

export async function vystavKod(
  store: ProcessStore,
  heslo: string,
  challenge: string,
  ip: string,
  now = Date.now(),
): Promise<VystaveniKodu> {
  if (!challenge.trim()) return { ok: false, duvod: 'pkce' };
  if (!(await konektorLoginPovolen(store, ip, now))) return { ok: false, duvod: 'pauza' };
  if (!hesloSedí(heslo)) {
    await zapisSpatneHesloKonektoru(store, ip, now);
    return { ok: false, duvod: 'heslo' };
  }
  await store.delKv(klicPokusu(ip));
  const kod = randomBytes(24).toString('base64url');
  const platnyDo = now + KOD_MINUT * 60 * 1000;
  await store.setKv(klicKodu(kod), JSON.stringify({ platnyDo, challenge: challenge.trim() }));
  return { ok: true, kod };
}

async function generace(store: ProcessStore): Promise<number> {
  const raw = await store.getKv(klicGenerace());
  const n = Number(raw || '1');
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

function podepis(exp: string, gen: string): string {
  return createHmac('sha256', secret()).update(`konektor:${exp}:${gen}`).digest('base64url');
}

export async function vymenKodZaToken(store: ProcessStore, kod: string, verifier = ''): Promise<string | null> {
  if (!kod || !verifier) return null;
  const raw = await store.getKv(klicKodu(kod));
  if (!raw) return null;
  await store.delKv(klicKodu(kod));
  let platnyDo = 0;
  let challenge = '';
  try {
    const data = JSON.parse(raw) as { platnyDo?: number; challenge?: string };
    platnyDo = Number(data.platnyDo || 0);
    challenge = String(data.challenge || '');
  } catch {
    return null;
  }
  if (!Number.isFinite(platnyDo) || platnyDo < Date.now()) return null;
  if (!pkceSedí(challenge, verifier)) return null;
  const key = secret();
  if (!key) return null;
  const exp = String(Date.now() + KONEKTOR_MAX_AGE_SEC * 1000);
  const gen = String(await generace(store));
  return `konektor.${exp}.${gen}.${podepis(exp, gen)}`;
}

export async function tokenKonektoruPlati(
  store: ProcessStore,
  token: string | null | undefined,
  now = Date.now(),
): Promise<boolean> {
  if (!token) return false;
  const key = secret();
  if (!key) return false;
  const casti = token.split('.');
  if (casti.length !== 4) return false;
  const [druh, exp, gen, sig] = casti;
  if (druh !== 'konektor') return false;
  const expMs = Number(exp);
  const genN = Number(gen);
  if (!Number.isFinite(expMs) || expMs < now) return false;
  if (!Number.isFinite(genN) || genN < 1) return false;
  if (!safeEq(sig, podepis(exp, gen))) return false;
  return genN === (await generace(store));
}

/** Zneplatní všechny dosud vydané tokeny konektoru. */
export async function odhlasKonektor(store: ProcessStore): Promise<void> {
  const n = await generace(store);
  await store.setKv(klicGenerace(), String(n + 1));
}

export function registrujKlienta(body: unknown): { ok: true; redirect_uris: string[] } | { ok: false; chyba: string } {
  const data = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const uris = Array.isArray(data.redirect_uris) ? data.redirect_uris.map((x) => String(x)) : [];
  if (!uris.length) return { ok: false, chyba: 'Chybí návratová adresa.' };
  if (uris.some((u) => !smiNavrat(u))) return { ok: false, chyba: 'Návratová adresa není povolená.' };
  return { ok: true, redirect_uris: uris };
}

export function dokumentKonektoru(origin: string): {
  resource: string;
  authorization_servers: string[];
  bearer_methods_supported: string[];
} {
  const root = origin.replace(/\/$/, '');
  return {
    resource: `${root}/api/mcp`,
    authorization_servers: [root],
    bearer_methods_supported: ['header'],
  };
}

export function adresaVolajiciho(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const prvni = forwarded.split(',')[0]?.trim();
  return (prvni || req.headers.get('x-real-ip') || 'local').slice(0, 80);
}
