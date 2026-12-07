import { afterEach, describe, expect, it, vi } from 'vitest';

const prihlasen = vi.hoisted(() => vi.fn(async () => false));

vi.mock('@/lib/prehled-session', () => ({
  prehledPrihlasen: () => prihlasen(),
}));

import { GET } from './route';

function pozadavek(druh: string) {
  return new Request(`http://localhost:3011/zkouska/email-firma?druh=${druh}`);
}

describe('náhled mailu firmy', () => {
  const puvodni = process.env.VERCEL_ENV;

  afterEach(() => {
    if (puvodni === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = puvodni;
    prihlasen.mockReset();
    prihlasen.mockResolvedValue(false);
  });

  it('lokálně a na Preview jde bez přihlášení', async () => {
    delete process.env.VERCEL_ENV;
    expect((await GET(pozadavek('objednatel'))).status).toBe(200);

    process.env.VERCEL_ENV = 'preview';
    expect((await GET(pozadavek('doporucitel'))).status).toBe(200);
    expect(prihlasen).not.toHaveBeenCalled();
  });

  it('na ostré bez přihlášení je 404 a mail se nepošle ven', async () => {
    process.env.VERCEL_ENV = 'production';
    prihlasen.mockResolvedValue(false);
    const res = await GET(pozadavek('objednatel'));
    expect(res.status).toBe(404);
    const telo = await res.text();
    expect(telo).not.toContain('Leszko');
    expect(telo).not.toContain('Seidenglanz');
    const karta = await GET(pozadavek('karta'));
    expect(karta.status).toBe(404);
  });

  it('na ostré po přihlášení do přehledu náhled jde', async () => {
    process.env.VERCEL_ENV = 'production';
    prihlasen.mockResolvedValue(true);
    const res = await GET(pozadavek('objednatel'));
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('Leszko');
  });
});
