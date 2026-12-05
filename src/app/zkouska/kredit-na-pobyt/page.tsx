import Link from 'next/link';
import { textPotvrditHostovi } from '@/lib/poptavka-vyrizeni';
import type { PoptavkaZaznam } from '@/lib/poptavka';

const ukazka: PoptavkaZaznam = {
  id: 'ukazka-kredit',
  cas: '2026-12-05T10:00:00.000Z',
  zdroj: 'vernost',
  firmaKod: null,
  firmaNazev: null,
  doporucitelKod: null,
  rezervace: null,
  jmeno: 'Jana Nováková',
  telefon: '+420 604 692 573',
  email: 'info@vivienapartments.cz',
  prijezd: '2026-12-10',
  odjezd: '2026-12-13',
  apartmany: ['V1'],
  libovolnyApartman: false,
  doprava: null,
  poznamka: '',
  jazyk: 'cs',
  stav: 'predbezne',
  cenaKc: 6000,
  cenaSeSlevouKc: 5700,
  kreditKc: 300,
  kreditStav: 'rezervovano',
};

export default function KreditNahledPage() {
  const nabidka = textPotvrditHostovi(ukazka, {
    cenaKc: 5700,
    cenaPredKc: 6000,
    seSlevou: true,
  });
  return (
    <main lang="cs" style={{ background: '#16130f', color: '#f3ead7', minHeight: '100vh', padding: 16, fontFamily: 'Georgia, serif' }}>
      <p style={{ fontSize: 13 }}>
        <Link href="/poptavka?zkouska=1&kredit=300" style={{ color: '#e6c98a' }}>
          Formulář s kreditem
        </Link>
      </p>
      <section style={{ maxWidth: 375, margin: '12px 0 28px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 500 }}>Jana Nováková</h1>
        <p>10.–13. 12. 2026 · 3 noci</p>
        <p>Jemná harmonie</p>
        <p>
          Cena 6 000 Kč · Sleva 5 % −300 Kč · Kredit z doporučení −300 Kč · <b>K úhradě 5 400 Kč</b>
        </p>
        <p>
          <label>
            Kredit Kč <input defaultValue="300" readOnly style={{ width: 72 }} />
          </label>
        </p>
      </section>
      <section style={{ maxWidth: 375 }}>
        <h2 style={{ fontSize: 18, fontWeight: 500 }}>Text nabídky hostovi</h2>
        <p style={{ whiteSpace: 'pre-wrap', textAlign: 'justify', hyphens: 'auto', lineHeight: 1.45 }}>{nabidka}</p>
      </section>
    </main>
  );
}
