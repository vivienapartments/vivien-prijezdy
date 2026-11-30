import { NextResponse } from 'next/server';
import { nactiKlientPodleTajnehoKlice } from '@/lib/klient-karta';
import { jeZkouskaKlubu, klubZapnut } from '@/lib/klub-klic';
import {
  jeUkazkaKlic,
  pohledZKarty,
  pohledZPreviewDetailu,
  ukazkovaKlientKarta,
  type KlubUkazkaId,
} from '@/lib/klub-ukazka';
import { najdiPreviewPodleKlice } from '@/lib/klub-preview-klienti';
import { nadpisPobytuKlub } from '@/lib/klub-termin-format';
import { createProcessStore } from '@/lib/store';
import type { KlientRole } from '@/lib/klient-karta';
import { adresaKlub } from '@/lib/verejna-adresa';

export const runtime = 'nodejs';
const noStore = { 'Cache-Control': 'no-store' };

function klubPovolen(): boolean {
  return (
    klubZapnut() ||
    jeZkouskaKlubu() ||
    process.env.NODE_ENV === 'development'
  );
}

export async function GET(req: Request) {
  if (!klubPovolen()) {
    return NextResponse.json(
      { ok: false, chyba: 'Club je vypnutý.' },
      { status: 404, headers: noStore },
    );
  }

  const url = new URL(req.url);
  const k = (url.searchParams.get('k') || '').trim();
  const pohledRaw = (url.searchParams.get('pohled') || '').trim();
  const pohled =
    pohledRaw === 'host' || pohledRaw === 'doporucitel' || pohledRaw === 'firma'
      ? (pohledRaw as KlientRole)
      : undefined;

  if (!k) {
    return NextResponse.json({ ok: false, chyba: 'Chybí kód karty.' }, { status: 400, headers: noStore });
  }

  const base = adresaKlub();

  const preview = najdiPreviewPodleKlice(k);
  if (preview) {
    const role = preview.karta?.role || [];
    const defaultPohled: KlientRole =
      pohled ||
      (preview.typ === 'firma' || role.includes('firma')
        ? 'firma'
        : role.includes('doporucitel') && !role.includes('host')
          ? 'doporucitel'
          : 'host');
    const testExtra = preview as {
      pratele?: import('@/lib/klub-ukazka').KlubPratelRadek[];
      bookingRezim?: 'bez-klubu' | 'po-ubytovani' | null;
    };
    return NextResponse.json(
      {
        ok: true,
        karta: pohledZPreviewDetailu(
          {
            ...preview,
            pratele: testExtra.pratele || [],
            bookingRezim: testExtra.bookingRezim ?? null,
          },
          base,
          { pohled: defaultPohled },
        ),
      },
      { headers: noStore },
    );
  }

  if (jeUkazkaKlic(k)) {
    const karta = ukazkovaKlientKarta(k as KlubUkazkaId);
    const defaultPohled: KlientRole =
      k === 'ukazka-firma' ? 'firma' : k === 'ukazka-dop' ? 'doporucitel' : 'host';
    return NextResponse.json(
      {
        ok: true,
        karta: pohledZKarty(karta, base, {
          ukazka: true,
          pohled: pohled || defaultPohled,
        }),
      },
      { headers: noStore },
    );
  }

  const store = createProcessStore();
  const karta = await nactiKlientPodleTajnehoKlice(store, k);
  if (!karta || karta.stav === 'zrusena') {
    return NextResponse.json(
      { ok: false, chyba: 'Kartu se nepodařilo otevřít.' },
      { status: 404, headers: noStore },
    );
  }

  /** Booking host: klub až po kartaPredana (PROMPT 5b).
   *  Když už má klubovou útratu (přímé pobyty), karta je plná Club karta,
   *  ne režim „Booking bez klubu“ (ten by schoval útratu a úroveň). */
  let bookingRezim: 'bez-klubu' | 'po-ubytovani' | null = null;
  const { jeBookingZdroj } = await import('@/lib/klub-karta-predana');
  const { odkazNaPruvodce } = await import('@/lib/posli-pruvodce');
  const { denPraha } = await import('@/lib/brana');
  const dnes = denPraha(new Date());
  const nadchazejici: import('@/lib/klub-ukazka').KlubPobytRadek[] = [];
  const pobyty: import('@/lib/klub-ukazka').KlubPobytRadek[] = [];
  const maKlubovouUtratu = (karta.utrataKc || 0) > 0;

  type RadekSDatem = {
    prijezd: string;
    radek: import('@/lib/klub-ukazka').KlubPobytRadek;
  };
  const nadchazejiciSDatem: RadekSDatem[] = [];
  const pobytySDatem: RadekSDatem[] = [];
  /** Jazyk z probíhající / nadcházející rezervace má přednost před starým na kartě. */
  let jazykZRez: import('@/lib/types').GuideLang | null = null;
  let jazykZRezPrijezd = '';

  for (const rezId of karta.rezervace || []) {
    const rec = await store.getRezervace(rezId);
    if (!rec || !rec.prijezd || !rec.odjezd) continue;
    if (!maKlubovouUtratu && jeBookingZdroj(rec.zdroj, rec.emailHosta)) {
      // Po odjezdu / poděkování / poslání karty vždy Club. „Bez klubu“ jen když ještě bydlí nebo čeká.
      const jesteUNas = rec.odjezd > dnes;
      const club =
        !jesteUNas || Boolean(rec.kartaPredana?.kdy) || Boolean(rec.podekovaniKdy);
      if (club) bookingRezim = 'po-ubytovani';
      else if (bookingRezim == null) bookingRezim = 'bez-klubu';
    }
    const apt = rec.apartman || 'Apartmán';
    const castka =
      typeof rec.cenaPobytu === 'number' && rec.cenaPobytu > 0 ? rec.cenaPobytu : null;
    const nadpisBox = nadpisPobytuKlub(rec.prijezd, rec.odjezd, apt);
    const nadpisSeznam = nadpisPobytuKlub(rec.prijezd, rec.odjezd, apt, castka);
    const pruvodceUrl = odkazNaPruvodce(rec);
    const probiha = rec.prijezd <= dnes && rec.odjezd > dnes;
    const ceka = rec.prijezd > dnes;
    if (rec.jazyk && (probiha || ceka || !jazykZRez)) {
      const ber =
        !jazykZRez ||
        probiha ||
        (ceka && (!jazykZRezPrijezd || rec.prijezd <= jazykZRezPrijezd));
      if (ber) {
        jazykZRez = rec.jazyk;
        jazykZRezPrijezd = rec.prijezd;
      }
    }
    if (probiha || ceka) {
      nadchazejiciSDatem.push({
        prijezd: rec.prijezd,
        radek: {
          nadpis: nadpisBox,
          podnadpis: 'Adresa, příjezd, kódy',
          pruvodceUrl,
          barva: probiha ? 'probiha' : 'ceka',
          stavText: probiha ? 'započítáno' : 'čeká',
        },
      });
      pobytySDatem.push({
        prijezd: rec.prijezd,
        radek: {
          nadpis: nadpisSeznam,
          podnadpis: '',
          barva: probiha ? 'probiha' : 'ceka',
          stavText: probiha ? 'započítáno' : 'čeká',
        },
      });
    } else {
      const bookingPobyt = jeBookingZdroj(rec.zdroj, rec.emailHosta);
      pobytySDatem.push({
        prijezd: rec.prijezd,
        radek: {
          nadpis: nadpisSeznam,
          podnadpis: '',
          barva: bookingPobyt ? 'ceka' : 'zapocteno',
          stavText: bookingPobyt ? 'nepočítá se' : 'započítáno',
        },
      });
    }
  }

  // Nejnovější nahoře (podle příjezdu).
  const odNejnovejsi = (a: RadekSDatem, b: RadekSDatem) =>
    a.prijezd < b.prijezd ? 1 : a.prijezd > b.prijezd ? -1 : 0;
  nadchazejiciSDatem.sort(odNejnovejsi);
  pobytySDatem.sort(odNejnovejsi);
  for (const x of nadchazejiciSDatem) nadchazejici.push(x.radek);
  for (const x of pobytySDatem) pobyty.push(x.radek);

  const kartaPohled = pohledZKarty(karta, base, { ukazka: false, pohled, bookingRezim });
  if (jazykZRez) kartaPohled.jazyk = jazykZRez;
  if (nadchazejici.length || pobyty.length) {
    kartaPohled.nadchazejici = nadchazejici;
    kartaPohled.pobyty = pobyty;
    kartaPohled.praveBydli = nadchazejici.some((r) => r.barva === 'probiha');
  }
  if (karta.kod) {
    const { nactiKartuPodleKodu } = await import('@/lib/doporucitel-karta');
    const dopKarta = await nactiKartuPodleKodu(store, karta.kod);
    if (dopKarta) {
      kartaPohled.kreditCeka = dopKarta.penize.ceka || 0;
      kartaPohled.kreditKVyplate = dopKarta.penize.kVyplate || 0;
      kartaPohled.kreditVyplaceno = dopKarta.penize.vyplacenoCelkem || 0;
      kartaPohled.pratele = dopKarta.doporuceni
        .filter((d) => d.stav !== 'storno' && d.stav !== 'nesplnuje')
        .map((d) => ({
          jmeno: d.krestniJmenoKamarada || 'Host',
          stav:
            d.stav === 'poptavka'
              ? 'čeká na potvrzení'
              : d.stav === 'potvrzeno'
                ? 'čeká na pobyt'
                : d.stav === 'pobyt-probehl' || d.stav === 'pripsano' || d.stav === 'vyplaceno'
                  ? 'přijel a kredit je připraven'
                  : 'čeká',
          odmenaKc: typeof d.odmena === 'number' && d.odmena > 0 ? d.odmena : undefined,
        }));
    }
  }

  return NextResponse.json(
    {
      ok: true,
      karta: kartaPohled,
    },
    { headers: noStore },
  );
}
