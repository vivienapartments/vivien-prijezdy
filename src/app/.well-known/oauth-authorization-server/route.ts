export function GET(req: Request) {
  const origin = new URL(req.url).origin;
  return Response.json(
    {
      issuer: origin,
      authorization_endpoint: `${origin}/api/mcp/oauth/authorize`,
      token_endpoint: `${origin}/api/mcp/oauth/token`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none'],
      registration_endpoint: `${origin}/api/mcp/oauth/register`,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
