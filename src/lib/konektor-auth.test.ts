import { createHash } from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { beforeEach, describe, expect, it } from 'vitest';
import { signSession, verifySession } from './admin-auth';
import {
  odhlasKonektor,
  registrujKlienta,
  smiNavrat,
  tokenKonektoruPlati,
  vymenKodZaToken,
  vystavKod,
} from './konektor-auth';
import { FileProcessStore } from './store';

function store(): FileProcessStore {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'konektor-auth-'));
  return new FileProcessStore(path.join(dir, 'store.json'));
}

function vyzva(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url');
}

describe('přihlášení konektoru', () => {
  beforeEach(() => {
    process.env.ADMIN_HESLO = 'heslo-konektor-test';
    process.env.PRUVODCE_TOKEN_SECRET = 'k'.repeat(32);
    delete process.env.VERCEL_ENV;
  });

  it('cizí návratovou adresu odmítne a Claudovy pustí', () => {
    expect(smiNavrat('https://evil.example/steal')).toBe(false);
    expect(smiNavrat('https://claude.ai.evil.com/api/mcp/auth_callback')).toBe(false);
    expect(smiNavrat('https://claude.ai/api/mcp/auth_callback/dalsi')).toBe(false);
    expect(smiNavrat('https://claude.ai/api/mcp/auth_callback')).toBe(true);
    expect(smiNavrat('https://claude.com/api/mcp/auth_callback')).toBe(true);
    expect(smiNavrat('http://localhost:3118/callback')).toBe(true);
    process.env.VERCEL_ENV = 'production';
    expect(smiNavrat('http://localhost:3118/callback')).toBe(false);
    expect(smiNavrat('https://claude.ai/api/mcp/auth_callback')).toBe(true);
  });

  it('bez PKCE nevydá kód ani token a token přehledu sem nepatří', async () => {
    const s = store();
    const verifier = 'verifier-konektoru-1234567890abcd';
    const bez = await vystavKod(s, 'heslo-konektor-test', '', '198.51.100.10');
    expect(bez.ok).toBe(false);
    const sKodem = await vystavKod(s, 'heslo-konektor-test', vyzva(verifier), '198.51.100.10');
    expect(sKodem.ok).toBe(true);
    if (!sKodem.ok) return;
    expect(await vymenKodZaToken(s, sKodem.kod, '')).toBeNull();
    const znovu = await vystavKod(s, 'heslo-konektor-test', vyzva(verifier), '198.51.100.10');
    expect(znovu.ok).toBe(true);
    if (!znovu.ok) return;
    const token = await vymenKodZaToken(s, znovu.kod, verifier);
    expect(token).toBeTruthy();
    expect(verifySession(token, 'majitel')).toBe(false);
    expect(await tokenKonektoruPlati(s, token)).toBe(true);
    expect(await tokenKonektoruPlati(s, signSession('majitel'))).toBe(false);
    await odhlasKonektor(s);
    expect(await tokenKonektoruPlati(s, token)).toBe(false);
  });

  it('šesté špatné heslo už jen čeká', async () => {
    const s = store();
    const ip = '203.0.113.9';
    const ted = 1_700_000_000_000;
    for (let i = 0; i < 5; i += 1) {
      const vys = await vystavKod(s, 'spatne', vyzva('abcdefghij'), ip, ted + i);
      expect(vys.ok).toBe(false);
      if (!vys.ok) expect(vys.duvod).toBe('heslo');
    }
    const seste = await vystavKod(s, 'spatne', vyzva('abcdefghij'), ip, ted + 6);
    expect(seste.ok).toBe(false);
    if (!seste.ok) expect(seste.duvod).toBe('pauza');
    const jina = await vystavKod(s, 'heslo-konektor-test', vyzva('abcdefghij'), '203.0.113.10', ted + 6);
    expect(jina.ok).toBe(true);
    const jinyUcet = store();
    const zJineho = await vystavKod(jinyUcet, 'spatne', vyzva('abcdefghij'), ip, ted + 6);
    expect(zJineho.ok).toBe(false);
    if (!zJineho.ok) expect(zJineho.duvod).toBe('heslo');
  });

  it('registrace klienta vezme jen povolenou adresu', () => {
    expect(registrujKlienta({ redirect_uris: ['https://evil.example/x'] }).ok).toBe(false);
    const ok = registrujKlienta({ redirect_uris: ['https://claude.ai/api/mcp/auth_callback'] });
    expect(ok.ok).toBe(true);
  });
});
