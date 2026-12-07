import { adresaVolajiciho, KONEKTOR_CLIENT_ID, smiNavrat, vystavKod } from '@/lib/konektor-auth';
import { createProcessStore } from '@/lib/store';
import { posliTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formular(redirect: string, state: string, challenge: string, hlaska = ''): Response {
  let host = '';
  try {
    host = new URL(redirect).hostname;
  } catch {
    host = '';
  }
  const html = `<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><title>VIVIEN konektor</title></head>
<body style="font-family:Arial,sans-serif;background:#100e0c;color:#f3eadc;padding:32px;">
  <h1 style="font-weight:500;color:#e0c58f;">Přihlášení do konektoru</h1>
  <p>Stejné heslo jako do přehledu. Patří jen majiteli a Nikol.</p>
  <p>Po přihlášení se vrátíte na ${esc(host)}.</p>
  ${hlaska ? `<p>${esc(hlaska)}</p>` : ''}
  <form method="post">
    <input type="hidden" name="redirect_uri" value="${esc(redirect)}">
    <input type="hidden" name="state" value="${esc(state)}">
    <input type="hidden" name="code_challenge" value="${esc(challenge)}">
    <input name="heslo" type="password" autocomplete="current-password" style="padding:10px;width:240px;">
    <button type="submit" style="padding:10px 16px;">Vstoupit</button>
  </form>
</body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function odmítnuto(text: string, status = 400): Response {
  return new Response(text, { status, headers: { 'Cache-Control': 'no-store' } });
}

function vyzvaJeS256(method: string, challenge: string): boolean {
  return method === 'S256' && challenge.trim().length > 0;
}

export function GET(req: Request) {
  const u = new URL(req.url);
  const redirect = u.searchParams.get('redirect_uri') || '';
  const method = u.searchParams.get('code_challenge_method') || '';
  const challenge = u.searchParams.get('code_challenge') || '';
  const client = u.searchParams.get('client_id') || '';
  if (!smiNavrat(redirect)) return odmítnuto('Návratová adresa není povolená.');
  if (client && client !== KONEKTOR_CLIENT_ID) return odmítnuto('Neznámý klient.');
  if (!vyzvaJeS256(method, challenge)) return odmítnuto('Chybí ověření PKCE.');
  return formular(redirect, u.searchParams.get('state') || '', challenge);
}

export async function POST(req: Request) {
  const form = await req.formData();
  const redirect = String(form.get('redirect_uri') || '');
  const state = String(form.get('state') || '');
  const challenge = String(form.get('code_challenge') || '');
  const heslo = String(form.get('heslo') || '');
  if (!smiNavrat(redirect)) return odmítnuto('Návratová adresa není povolená.');
  if (!challenge.trim()) return odmítnuto('Chybí ověření PKCE.');
  const vys = await vystavKod(createProcessStore(), heslo, challenge, adresaVolajiciho(req));
  if (!vys.ok) {
    const text =
      vys.duvod === 'pauza'
        ? 'Příliš mnoho pokusů. Zkuste to za 15 minut.'
        : vys.duvod === 'pkce'
          ? 'Chybí ověření PKCE.'
          : 'Heslo nesedí.';
    if (vys.duvod === 'pkce') return odmítnuto(text);
    return formular(redirect, state, challenge, text);
  }
  await posliTelegram('Konektor přihlášen', 'automat');
  const cil = new URL(redirect);
  cil.searchParams.set('code', vys.kod);
  if (state) cil.searchParams.set('state', state);
  return Response.redirect(cil, 302);
}
