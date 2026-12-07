import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { tokenKonektoruPlati } from '@/lib/konektor-auth';
import { NAZVY_NASTROJU, spustNastroj } from '@/lib/firmy-konektor';
import { createProcessStore } from '@/lib/store';
import { adresaKlub } from '@/lib/verejna-adresa';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const POPIS: Record<(typeof NAZVY_NASTROJU)[number], string> = {
  firmy_hledat: 'Seznam firem. Žádní hosté ani rezervace.',
  firma_detail: 'Jeden řádek firmy, hovory, karta a stav e-mailu.',
  hovor_zapsat: 'Zapíše hovor do firmy.',
  karta_zalozit: 'Založí kartu. Když už je, vrátí tu stávající.',
  balik_vyhod: 'Třicet výhod pro mail. Číslo, nadpis, věta.',
  email_navrh_ulozit: 'Uloží návrh mailu v7 a vrátí text.',
  email_nahled: 'Aktuální návrh mailu.',
  email_odeslat: 'Odešle jen při přesném slově pošli. Ve zkoušce nic neposílá na ostrou schránku firmy.',
};

const schemaNastroje = {
  id: z.string().optional(),
  text: z.string().optional(),
  stav: z.string().optional(),
  typ: z.string().optional(),
  vlna: z.number().optional(),
  k_volani: z.boolean().optional(),
  datum: z.string().optional(),
  kdo: z.string().optional(),
  vysledek: z.string().optional(),
  souhlas: z.boolean().optional(),
  osloveni: z.string().optional(),
  co_rekli: z.string().optional(),
  co_slibujeme: z.string().optional(),
  dohody: z.array(z.string()).optional(),
  poznamky: z.string().optional(),
  blok: z.string().optional(),
  sablona: z.string().optional(),
  nadpis: z.string().optional(),
  odstavec1: z.string().optional(),
  odstavec2: z.string().optional(),
  zaver: z.string().optional(),
  vyhody: z.array(z.number()).optional(),
  potvrzeni: z.string().optional(),
};

function server(): McpServer {
  const mcp = new McpServer({ name: 'vivien-firmy', version: '1.0.0' });
  for (const nazev of NAZVY_NASTROJU) {
    mcp.registerTool(nazev, { description: POPIS[nazev], inputSchema: schemaNastroje }, async (args) => {
      const vys = await spustNastroj(createProcessStore(), nazev, (args || {}) as Record<string, unknown>, adresaKlub());
      return {
        content: [{ type: 'text', text: JSON.stringify(vys.ok ? vys.data : { chyba: vys.chyba }) }],
        isError: !vys.ok,
      };
    });
  }
  return mcp;
}

async function obsluz(req: Request): Promise<Response> {
  const hlavicka = req.headers.get('authorization') || '';
  const token = hlavicka.toLowerCase().startsWith('bearer ') ? hlavicka.slice(7).trim() : '';
  if (!(await tokenKonektoruPlati(createProcessStore(), token))) {
    const meta = `${new URL(req.url).origin}/.well-known/oauth-protected-resource`;
    return new Response(JSON.stringify({ chyba: 'Nejste přihlášeni.' }), {
      status: 401,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'WWW-Authenticate': `Bearer realm="vivien", resource_metadata="${meta}"`,
        'Cache-Control': 'no-store',
      },
    });
  }
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  const mcp = server();
  await mcp.connect(transport);
  return transport.handleRequest(req);
}

export function GET(req: Request) {
  return obsluz(req);
}

export function POST(req: Request) {
  return obsluz(req);
}

export function DELETE(req: Request) {
  return obsluz(req);
}
