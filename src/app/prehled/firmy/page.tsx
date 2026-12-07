import { redirect } from 'next/navigation';
import { prehledPrihlasen } from '@/lib/prehled-session';
import { FirmyClient } from './FirmyClient';
import '../prehled.scss';

export const dynamic = 'force-dynamic';

export default async function PrehledFirmyPage({
  searchParams,
}: {
  searchParams: Promise<{ ukazka?: string }>;
}) {
  const lokalne = process.env.NODE_ENV !== 'production';
  if (!(await prehledPrihlasen()) && !lokalne) redirect('/prehled');
  const q = await searchParams;
  const ukazka = q.ukazka === 'detail' || q.ukazka === 'radky' ? q.ukazka : '';
  return <FirmyClient ukazka={ukazka} />;
}
