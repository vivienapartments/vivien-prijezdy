import { dokumentKonektoru } from '@/lib/konektor-auth';

export function GET(req: Request) {
  return Response.json(dokumentKonektoru(new URL(req.url).origin), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
