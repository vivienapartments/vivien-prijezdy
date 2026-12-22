import { notFound } from 'next/navigation';
import { UklidClient } from '@/app/uklid/UklidClient';
import '@/app/uklid/uklid.scss';

export default function NahledUklidPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return (
    <UklidClient
      nahled={{
        ok: true,
        dnes: '2026-12-21',
        den: '2026-12-21',
        pocetKUklidu: 2,
        pocty: { dnes: 2, zitra: 0, pozitri: 0 },
        dny: { dnes: '2026-12-21', zitra: '2026-12-22', pozitri: '2026-12-23' },
        karty: [
          {
            apartman: 'V2',
            rezervace: 'nahled-v2',
            poradi: 0,
            poradiStitek: 'Uklidit první',
            odjezdText: 'převzato 9:40 ✓',
            dalsiText: 'dnes 13:00 · 2 osoby · 2 noci',
            poznamka: null,
            uklizeno: false,
            uklizenoKdy: null,
            uklizenoText: null,
            muzeUklidit: true,
            dalsiRezervace: null,
            emailHostovi: { stav: 'skryt', odeslanoText: null },
            pripominka: true,
            pripominkaHotovo: false,
            pripominkaKdy: null,
            pripominkaText: null,
          },
          {
            apartman: 'V5',
            rezervace: 'nahled-v5',
            poradi: 1,
            poradiStitek: '2. v pořadí',
            odjezdText: 'kolem 10:30 · ještě nepřevzato',
            dalsiText: 'dnes 16:00 · 3 osoby',
            poznamka: null,
            uklizeno: false,
            uklizenoKdy: null,
            uklizenoText: null,
            muzeUklidit: true,
            dalsiRezervace: null,
            emailHostovi: { stav: 'skryt', odeslanoText: null },
            pripominka: true,
            pripominkaHotovo: false,
            pripominkaKdy: null,
            pripominkaText: null,
          },
        ],
      }}
    />
  );
}
