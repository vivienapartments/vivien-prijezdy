import { KONEKTOR_CLIENT_ID, registrujKlienta } from '@/lib/konektor-auth';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'invalid_client_metadata' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  }
  const vys = registrujKlienta(body);
  if (!vys.ok) {
    return Response.json(
      { error: 'invalid_redirect_uri', error_description: vys.chyba },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  return Response.json(
    {
      client_id: KONEKTOR_CLIENT_ID,
      client_id_issued_at: Math.floor(Date.now() / 1000),
      redirect_uris: vys.redirect_uris,
      token_endpoint_auth_method: 'none',
      grant_types: ['authorization_code'],
      response_types: ['code'],
    },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  );
}
