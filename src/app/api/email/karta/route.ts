import { NextResponse } from 'next/server';
import { pngKartyPartner } from '@/lib/karta-obrazek';

export const runtime = 'nodejs';

/** PNG karty Partner pro e-mail. Jméno firmy je v obrázku. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const firma = (u.searchParams.get('firma') || '').slice(0, 48);
  const radek1 = (u.searchParams.get('radek1') || 'sleva na další pobyt').slice(0, 48);
  const radek2 = (u.searchParams.get('radek2') || '5 %').slice(0, 24);
  const png = await pngKartyPartner({ firma, radek1, radek2 });
  return new NextResponse(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'no-store',
    },
  });
}
