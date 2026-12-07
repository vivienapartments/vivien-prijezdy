import { KONEKTOR_MAX_AGE_SEC, vymenKodZaToken } from '@/lib/konektor-auth';
import { createProcessStore } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const typ = req.headers.get('content-type') || '';
  let kod = '';
  let verifier = '';
  if (typ.includes('application/json')) {
    const body = (await req.json()) as Record<string, unknown>;
    kod = String(body.code || '');
    verifier = String(body.code_verifier || '');
  } else {
    const form = await req.formData();
    kod = String(form.get('code') || '');
    verifier = String(form.get('code_verifier') || '');
  }
  const token = await vymenKodZaToken(createProcessStore(), kod, verifier);
  if (!token) {
    return Response.json({ error: 'invalid_grant' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  }
  return Response.json(
    { access_token: token, token_type: 'Bearer', expires_in: KONEKTOR_MAX_AGE_SEC },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
