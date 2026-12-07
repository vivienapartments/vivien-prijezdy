import type { Metadata } from 'next';
import { nactiOsobuPodleKodu } from '@/lib/doporuceni';
import { ogDescription, ogTitle } from '@/lib/doporuceni-komplet-texty';
import { t } from '@/lib/i18n';
import {
  firmaZKodu,
  jmenoZKarty,
  normalizujKod,
  telefonZKarty,
  type PoptavkaZdroj,
} from '@/lib/poptavka';
import { createProcessStore } from '@/lib/store';
import { parseSignedToken } from '@/lib/token';
import { GUIDE_LANGS, type GuideLang } from '@/lib/types';
import { verejnaAdresa } from '@/lib/verejna-adresa';
import { nactiKlubPoptavkaKontext, PRAZDNY_KLUB_POPTAVKA } from '@/lib/klub-poptavka-kontext';
import { kontaktZKlubTajnehoKlice } from '@/lib/poptavka-klub-klic';
import { PoptavkaForm } from './PoptavkaForm';

type Props = {
  searchParams: Promise<{
    t?: string;
    f?: string;
    od?: string;
    k?: string;
    lang?: string;
    zkouska?: string;
    kredit?: string;
    krok?: string;
  }>;
};

function baseUrl(): string {
  return verejnaAdresa();
}

function jazykZParamu(raw: string | undefined): GuideLang | null {
  if (!raw) return null;
  return GUIDE_LANGS.includes(raw as GuideLang) ? (raw as GuideLang) : null;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = await searchParams;
  const od = normalizujKod(q.od);
  const lang = jazykZParamu(q.lang) || 'cs';

  if (!od) {
    return {
      title: 'Poptávka pobytu · VIVIEN',
      robots: { index: false, follow: false, nocache: true },
    };
  }

  const title = t(ogTitle, lang);
  const description = t(ogDescription, lang);
  const image = `${baseUrl()}/og/og-doporuceni.jpg`;

  return {
    title,
    description,
    robots: { index: false, follow: false, nocache: true },
    openGraph: {
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default async function PoptavkaPage({ searchParams }: Props) {
  const q = await searchParams;
  let lang: GuideLang = 'cs';
  let zdroj: PoptavkaZdroj = 'obecna';
  let firmaKod: string | null = null;
  let firmaNazev: string | null = null;
  let doporucitelKod: string | null = null;
  let token: string | null = null;
  let rezervace: string | null = null;
  let jmeno = '';
  let telefon = '';
  let klubKlic: string | null = null;
  const suchyBeh = q.zkouska === '1' || q.zkouska === 'ano';

  const tokenRaw = (q.t || '').trim();
  if (tokenRaw) {
    try {
      const parsed = parseSignedToken(decodeURIComponent(tokenRaw));
      if (parsed.ok) {
        token = tokenRaw;
        zdroj = 'vernost';
        rezervace = parsed.payload.r;
        if (GUIDE_LANGS.includes(parsed.payload.l)) lang = parsed.payload.l;
        const store = createProcessStore();
        const rec = await store.getRezervace(rezervace);
        if (rec?.jazyk && GUIDE_LANGS.includes(rec.jazyk)) lang = rec.jazyk;
        jmeno = jmenoZKarty(rec);
        telefon = telefonZKarty(rec);
      }
    } catch {
      /* obecná stránka */
    }
  }

  /** Z karty klubu: věrný host, kontakt z karty (Rezervovat). */
  const kRaw = (q.k || '').trim();
  if (kRaw && zdroj === 'obecna') {
    try {
      const store = createProcessStore();
      const kontakt = await kontaktZKlubTajnehoKlice(store, kRaw);
      if (kontakt) {
        zdroj = 'vernost';
        klubKlic = kRaw;
        jmeno = kontakt.jmeno;
        telefon = kontakt.telefon;
        rezervace = kontakt.rezervace;
        if (kontakt.jazyk) lang = kontakt.jazyk;
      }
    } catch {
      /* zůstane obecná */
    }
  }

  const firma = firmaZKodu(q.f);
  if (firma && !suchyBeh) {
    zdroj = 'firma';
    firmaKod = firma.kod;
    firmaNazev = firma.nazev;
  } else if (q.f && !suchyBeh && zdroj === 'obecna') {
    try {
      const { najdiFirmuPodleKodu } = await import('@/lib/firmy');
      const zTabulky = await najdiFirmuPodleKodu(createProcessStore(), q.f);
      if (zTabulky) {
        zdroj = 'firma';
        firmaKod = zTabulky.kodDoporuceni || q.f;
        firmaNazev = zTabulky.nazev;
      }
    } catch {
      /* kód firmy zůstane prázdný */
    }
  }

  /** Nejdřív odkaz doporučení, ať ?zkouska=1 nesmaže cestu doporučeného. */
  const od = normalizujKod(q.od);
  if (od && zdroj === 'obecna') {
    zdroj = 'doporucitel';
    doporucitelKod = od;
    try {
      const store = createProcessStore();
      const osoba = await nactiOsobuPodleKodu(store, od);
      const posledni = osoba?.rezervace?.[osoba.rezervace.length - 1];
      if (posledni) {
        const rec = await store.getRezervace(posledni);
        if (rec?.jazyk && GUIDE_LANGS.includes(rec.jazyk)) lang = rec.jazyk;
      }
    } catch {
      /* zůstane cs / výchozí */
    }
  }

  /** Proklik bez tokenu: věrný vzhled, nic se neukládá. Jen když není doporučení. */
  if (suchyBeh && zdroj === 'obecna') {
    zdroj = 'vernost';
    if (!jmeno) jmeno = 'Zkouška';
    if (!telefon) telefon = '+420 604 692 573';
  }

  if (suchyBeh && zdroj === 'doporucitel' && !jmeno) jmeno = 'Zkouška';
  if (suchyBeh && zdroj === 'doporucitel' && !telefon) telefon = '+420 604 692 573';

  /** Z karty klubu bereme jazyk z odkazu (host si ho na kartě zvolil). */
  if (
    q.lang &&
    GUIDE_LANGS.includes(q.lang as GuideLang) &&
    (zdroj !== 'vernost' || suchyBeh || Boolean(klubKlic))
  ) {
    lang = q.lang as GuideLang;
  }

  let klub = PRAZDNY_KLUB_POPTAVKA;
  try {
    const store = createProcessStore();
    let email: string | null = null;
    if (rezervace) {
      const rec = await store.getRezervace(rezervace);
      email = rec?.emailHosta || null;
    }
    klub = await nactiKlubPoptavkaKontext(store, {
      zdroj,
      rezervace,
      email,
      telefon,
    });
  } catch {
    klub = PRAZDNY_KLUB_POPTAVKA;
  }

  /** Náhled věty o kreditu bez ostrých dat. Jen suchý běh, nic se neukládá. */
  if (suchyBeh) {
    const kc = Math.round(Number(q.kredit || ''));
    if (kc > 0) klub = { ...klub, zapnuto: true, kreditKc: kc };
  }

  return (
    <PoptavkaForm
      lang={lang}
      zdroj={zdroj}
      firmaKod={firmaKod}
      firmaNazev={firmaNazev}
      doporucitelKod={doporucitelKod}
      sdileni={q.k === 'e' || q.k === 'w' || q.k === 'c' ? q.k : null}
      token={token}
      klubKlic={klubKlic}
      rezervace={rezervace}
      jmeno={jmeno}
      telefon={telefon}
      suchyBeh={suchyBeh}
      klub={klub}
      nahledKrok={
        suchyBeh && (q.krok === 'apartmany' || q.krok === 'kontakt') ? q.krok : undefined
      }
    />
  );
}
