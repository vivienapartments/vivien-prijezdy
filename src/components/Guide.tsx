'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import QRCode from 'qrcode';
import {
  HOUSE_ADDRESS,
  NIKOL_PHONE,
  PARKING_ADDRESS,
  PARKING_OWNER_PHONE,
  PARKING_DISTANCE,
  WIFI_GARDEN_SSID,
} from '@/lib/constants';
import {
  aptRecord,
  maPiny,
  nadpisKDomuAVstup,
  visibleKroky,
  visibleSekce,
  sectionNavLabel,
  stepLabel,
} from '@/lib/guide-data';
import {
  apartmentTitle,
  fillPlaceholders,
  phoneParts,
  photoSrc,
  t,
  toTelHref,
  wifiHesloProApt,
  wifiPayload,
} from '@/lib/i18n';
import type { KodRadek } from '@/lib/kody-pruvodce';
import type { GuideSecrets } from '@/lib/secrets';
import * as TX from '@/lib/texts';
import { ukazatPoplatek, ukazatPoplatekVCene, type PoplatekStav } from '@/lib/poplatek';
import { DOTAZ_PREDANI_MS } from '@/lib/pruvodce-majitel';
import { denPraha } from '@/lib/brana';
import { appleProDruh, googleProDruh, jeIosKlient, type NavDruh } from '@/lib/mapy-odkaz';
import navTexty from '@/data/navigace-texty.json';
import appleMapy from '@/data/apple-mapy-texty.json';
import { pravidloProApt } from '@/lib/v6-pravidla';
import type { AptId, GuideLang, Prijezd, StayFacts } from '@/lib/types';
import { APT_IDS } from '@/lib/types';
import { pruvodceRozbalen, urovenPruvodce, type UrovenPruvodce } from '@/lib/vstup-pruvodce';
import * as VT from '@/lib/vstup-texty';
import { stavPrijezduProPruvodce, textStavu, type OknoPohled } from '@/lib/okno-pobytu';
import { jeOdjezdKanal, textCekaOdjezdu } from '@/lib/odjezd-souhlas';
import type { ZadostOkna } from '@/lib/store';
import { ukazatDokladyRamecek } from '@/lib/doklady-texty';
import { DokladyRamecek } from './DokladyRamecek';
import { OdjezdRamecek } from './OdjezdRamecek';
import { FakturaHosta } from './FakturaHosta';
import { PraniAlert, PraniHosta } from './PraniHosta';
import { StavApartmanu } from './StavApartmanu';
import { VstupHosta, type VstupHodnoty } from './VstupHosta';
import { ZpravyOdNas, type ZpravaOdNas } from './ZpravyOdNas';
import { PRANI_NADPIS, PRANI_VETA_SBALENA, textPrani } from '@/lib/prani-texty';
import type { FakturaUdaje } from '@/lib/faktura';
import { FAKTURA_NADPIS, FAKTURA_VETA_SBALENA } from '@/lib/faktura-texty';
import { usePlochaDotaz } from './PlochaDotaz';
import './guide.scss';

const ALIAS_K_DOMU = ['pesky-parkoviste-dum'];

function klicSbaleni(rezervace: string | null | undefined, id: string): string {
  return `vivien-pv-sbal:${rezervace || 'x'}:${id}`;
}

function SbalenaSekce({
  id,
  rezervace,
  vychoziOtevreno,
  nadpis,
  veta = '',
  vetaJenSbalena = false,
  aliasIds = [],
  expandLabel,
  collapseLabel,
  children,
}: {
  id: string;
  rezervace?: string | null;
  vychoziOtevreno: boolean;
  nadpis: string;
  veta?: string;
  /** Věta je ve sbaleném nadpisu. Po otevření zůstane jen v těle sekce. */
  vetaJenSbalena?: boolean;
  /** Staré kotvy (#pv-…) otevřou tutéž dlaždici. */
  aliasIds?: string[];
  expandLabel: string;
  collapseLabel: string;
  children: ReactNode;
}) {
  const [otevreno, setOtevreno] = useState(vychoziOtevreno);

  useEffect(() => {
    const klic = klicSbaleni(rezervace, id);
    try {
      const u = localStorage.getItem(klic);
      if (u === '1') setOtevreno(true);
      else if (u === '0') setOtevreno(false);
      else setOtevreno(vychoziOtevreno);
    } catch {
      setOtevreno(vychoziOtevreno);
    }
  }, [id, rezervace, vychoziOtevreno]);

  useEffect(() => {
    function sediHash(raw: string): boolean {
      if (raw === `pv-${id}` || raw === id) return true;
      return aliasIds.some((a) => raw === `pv-${a}` || raw === a);
    }
    function otevriZHash() {
      const raw = window.location.hash.replace(/^#/, '').trim();
      if (!raw || !sediHash(raw)) return;
      setOtevreno(true);
      try {
        localStorage.setItem(klicSbaleni(rezervace, id), '1');
      } catch {
        /* paměť */
      }
      requestAnimationFrame(() => {
        try {
          document.getElementById(`pv-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch {
          /* scroll */
        }
      });
    }
    otevriZHash();
    window.addEventListener('hashchange', otevriZHash);
    return () => window.removeEventListener('hashchange', otevriZHash);
  }, [id, rezervace, aliasIds]);

  return (
    <details
      className={vetaJenSbalena ? 'pv-sbal pv-sbal--veta-jen' : 'pv-sbal'}
      open={otevreno}
      onToggle={(e) => {
        const next = e.currentTarget.open;
        setOtevreno(next);
        try {
          localStorage.setItem(klicSbaleni(rezervace, id), next ? '1' : '0');
        } catch {
          /* paměť */
        }
      }}
    >
      <summary>
        <span className="pv-sbal__text">
          <span className="pv-sbal__nadpis">{nadpis}</span>
          {veta ? <span className="pv-sbal__veta">{veta}</span> : null}
        </span>
        <span className="pv-sbal__btn" aria-hidden="true">
          <span className="pv-sbal__btn-open">{expandLabel} ▾</span>
          <span className="pv-sbal__btn-close">{collapseLabel} ▴</span>
        </span>
      </summary>
      {children}
    </details>
  );
}

function renderPhoneText(raw: string, zari = false) {
  return phoneParts(raw).map((part, i) =>
    part.href ? (
      <a key={i} className={zari ? 'pv-phone pv-phone--zari' : 'pv-phone'} href={part.href}>
        {part.text.replace(/ /g, '\u00a0')}
      </a>
    ) : (
      <span key={i}>{part.text}</span>
    ),
  );
}

function NavSipka() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M5 12.8 14.2 12 5 11.2 5 6.5 20 12 5 17.5z"
      />
    </svg>
  );
}

function rozdelNavigaci(text: string) {
  const m = text.match(/^(.*?\bnavigaci\b)\s*(.*)$/i);
  if (!m) return { akce: text, misto: '' };
  return { akce: m[1], misto: m[2] };
}

const ZASTAVKA = 'Koh-i-noor – Vodárna';

function sZastavkou(text: string): ReactNode {
  if (!text.includes(ZASTAVKA)) return text;
  const pevne = 'Koh\u2011i\u2011noor\u00a0–\u00a0Vodárna';
  return text.split(ZASTAVKA).flatMap((cast, i) =>
    i === 0
      ? [cast]
      : [
          <span className="pv-zastavka" key={i}>
            {pevne}
          </span>,
          cast,
        ],
  );
}

function NavTlacitko({
  druh,
  lang,
  nadpis,
  veta,
  pod,
  cil,
}: {
  druh: NavDruh;
  lang: GuideLang;
  nadpis: string;
  veta: string;
  pod: string;
  /** Druhý řádek tlačítka. Když chybí, vezme se zbytek nadpisu za slovem navigaci. */
  cil?: string;
}) {
  const [ios, setIos] = useState(false);
  useEffect(() => {
    setIos(jeIosKlient(navigator.userAgent, navigator.maxTouchPoints || 0));
  }, []);
  const google = googleProDruh(druh);
  const href = ios ? appleProDruh(druh) : google;
  const rozdelene = cil ? { akce: nadpis, misto: cil } : rozdelNavigaci(nadpis);
  return (
    <div className="pv-navbalik">
      <a className="pv-navcta" href={href} target="_blank" rel="noopener noreferrer">
        <span className="pv-navcta__text">
          <span className="pv-navcta__nazev">{sZastavkou(rozdelene.akce)}</span>
          {rozdelene.misto ? <span className="pv-navcta__cil">{sZastavkou(rozdelene.misto)}</span> : null}
          {veta ? <span className="pv-navcta__veta">{sZastavkou(veta)}</span> : null}
        </span>
        <span className="pv-navcta__ikona">
          <NavSipka />
        </span>
      </a>
      {ios ? (
        <a className="pv-link pv-navcta__google" href={google} target="_blank" rel="noopener noreferrer">
          {t(appleMapy.nav_otevrit_google, lang)}
        </a>
      ) : null}
      {pod ? <p className="pv-navcta__pod">{sZastavkou(pod)}</p> : null}
    </div>
  );
}

function V6KrokyTrasy({
  kroky,
  lang,
  onFoto,
}: {
  kroky: { id: string; foto?: string | null; text?: Record<string, string> }[];
  lang: GuideLang;
  onFoto: (src: string, alt: string) => void;
}) {
  const ukaz = kroky.filter((k) => k.id !== 'uvod' && k.id !== 'navigace');
  return (
    <>
      {ukaz.map((k, i) => {
        const veta = k.text ? t(k.text, lang) : '';
        const src = photoSrc(k.foto);
        if (src) {
          return (
            <article key={k.id} className="pv-step pv-step--foto">
              <p className="pv-kicker">{stepLabel(i)}</p>
              <button type="button" className="pv-step__foto" onClick={() => onFoto(src, veta)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={veta} />
              </button>
              {veta ? <p>{sZastavkou(veta)}</p> : null}
            </article>
          );
        }
        if (!veta) return null;
        return (
          <article key={k.id} className="pv-step">
            <p className="pv-kicker">{stepLabel(i)}</p>
            <p>{sZastavkou(veta)}</p>
          </article>
        );
      })}
    </>
  );
}

/** Adresa parkoviště + navigace. Jen pro příjezd autem. */
function V6Cesta({
  kroky,
  lang,
  nadpis,
  druh,
  popisekTlacitka,
  vetaTlacitka,
  podTlacitkem,
  nejdrivTlacitko = false,
  onFoto,
}: {
  kroky: { id: string; foto?: string | null; text?: Record<string, string> }[];
  lang: GuideLang;
  nadpis: string;
  druh: NavDruh | null;
  popisekTlacitka: string;
  vetaTlacitka: string;
  podTlacitkem: string;
  nejdrivTlacitko?: boolean;
  onFoto: (src: string, alt: string) => void;
}) {
  const uvod = kroky.find((k) => k.id === 'uvod');
  const tlacitko = druh ? (
    <NavTlacitko
      druh={druh}
      lang={lang}
      nadpis={popisekTlacitka}
      veta={vetaTlacitka}
      pod={nejdrivTlacitko ? '' : podTlacitkem}
    />
  ) : null;
  return (
    <>
      <div className="pv-flow__card-head">
        <h2 className="pv-flow__title">{nadpis}</h2>
      </div>
      {nejdrivTlacitko ? tlacitko : null}
      {uvod?.text ? <p className="pv-hub__lead">{sZastavkou(t(uvod.text, lang))}</p> : null}
      {nejdrivTlacitko && podTlacitkem ? <p className="pv-navcta__pod">{sZastavkou(podTlacitkem)}</p> : null}
      {nejdrivTlacitko ? null : tlacitko}
      <V6KrokyTrasy kroky={kroky} lang={lang} onFoto={onFoto} />
    </>
  );
}

function V6Pesky({
  kroky,
  lang,
  onFoto,
}: {
  kroky: { id: string; foto?: string | null; text?: Record<string, string> }[];
  lang: GuideLang;
  onFoto: (src: string, alt: string) => void;
}) {
  return (
    <>
      <h3 className="pv-podnadpis">{t(navTexty.v6_pesky_bus_nadpis, lang)}</h3>
      <p className="pv-hub__lead">{sZastavkou(t(navTexty.v6_pesky_bus_text, lang))}</p>
      <NavTlacitko
        druh="v6-mhd"
        lang={lang}
        nadpis={t(navTexty.nav_zastavka_kratke, lang)}
        cil={t(navTexty.nav_zastavka_druhy_radek, lang)}
        veta=""
        pod=""
      />
      <h3 className="pv-podnadpis">{t(navTexty.v6_pesky_dum_nadpis, lang)}</h3>
      <p className="pv-hub__lead">{sZastavkou(t(navTexty.v6_pesky_dum_text, lang))}</p>
      <NavTlacitko
        druh="v6-pesky"
        lang={lang}
        nadpis={t(navTexty.nav_pesky_k_domu, lang)}
        veta={t(navTexty.nav_pod_tlacitkem, lang)}
        pod={t(navTexty.tip_v6_pesky, lang)}
      />
      <p className="pv-predel">{t(navTexty.v6_pesky_fotky, lang)}</p>
      <V6KrokyTrasy kroky={kroky} lang={lang} onFoto={onFoto} />
    </>
  );
}

function NavParkovani({
  lang,
  nadpis,
  veta,
  pod,
}: {
  lang: GuideLang;
  nadpis: string;
  veta: string;
  pod: string;
}) {
  return <NavTlacitko druh="park-auto" lang={lang} nadpis={nadpis} veta={veta} pod={pod} />;
}

function Klic() {
  return (
    <svg className="pv-klic" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="currentColor"
        d="M14.5 2a6.5 6.5 0 0 0-6.3 8.1L2 16.3V20h3.7l1.2-1.2h2.2v-2.2l1.5-1.5A6.5 6.5 0 1 0 14.5 2zm1.2 6.4a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8z"
      />
    </svg>
  );
}

function ZamekPinu() {
  return (
    <svg className="pv-ikona pv-ikona--zamek" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path
        fill="currentColor"
        d="M7 10V7a5 5 0 0 1 10 0v3h1.2A1.8 1.8 0 0 1 20 11.8v8.4A1.8 1.8 0 0 1 18.2 22H5.8A1.8 1.8 0 0 1 4 20.2v-8.4A1.8 1.8 0 0 1 5.8 10H7zm2 0h6V7a3 3 0 0 0-6 0v3z"
      />
    </svg>
  );
}

function Fajfka() {
  return (
    <svg className="pv-ikona pv-ikona--fajfka" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.5-4.5 1.4 1.4-5.9 5.9z"
      />
    </svg>
  );
}

function SipkaDolu() {
  return (
    <svg className="pv-piny__sipka-ikona" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <path fill="currentColor" d="M12 16.5 5.5 10l1.4-1.4L12 13.7l5.1-5.1L18.5 10z" />
    </svg>
  );
}

function PinyNahore({
  lang,
  kody,
  hotovo,
  skrytVyzvu = false,
}: {
  lang: GuideLang;
  kody: KodRadek[] | null;
  hotovo: boolean;
  skrytVyzvu?: boolean;
}) {
  const tt = (map: Parameters<typeof t>[0]) => t(map, lang);
  if (kody && kody.length) {
    return (
      <section className="pv-piny pv-piny--predano" id="vase-piny" lang={lang}>
        <h2>
          <Fajfka />
          <span>{tt(VT.pinyNadpis)}</span>
        </h2>
        <dl className="pv-codes">
          {kody.map((radek) => {
            const missing = radek.value === 'DOPLNIT';
            return (
              <div className="pv-codes__row" key={radek.kind}>
                <dt>{radek.label}</dt>
                <dd className={missing ? 'pv-doplnit' : undefined}>
                  <strong className="pv-phone pv-kod-hodnota pv-piny__hodnota">
                    {!missing && radek.kind === 'dum' ? <Klic /> : null}
                    {radek.value}
                    {!missing && radek.kind === 'dum' ? <Klic /> : null}
                  </strong>
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="pv-piny__navod">{tt(VT.pinyMrizka)}</p>
      </section>
    );
  }
  if (skrytVyzvu) return null;
  return (
    <>
      <section className={`pv-piny${hotovo ? ' pv-piny--hotovo' : ''}`} lang={lang}>
        <h2>
          {hotovo ? <Fajfka /> : <ZamekPinu />}
          <span>{tt(VT.pinyNadpis)}</span>
        </h2>
        <p>{hotovo ? tt(VT.pinyHotovo) : tt(VT.pinyCekaji)}</p>
      </section>
      {hotovo ? null : (
        <a className="pv-piny__sipka" href="#pv-vstup">
          <SipkaDolu />
        </a>
      )}
    </>
  );
}

export type GuideProps = {
  apt: AptId;
  lang: GuideLang;
  secrets: GuideSecrets;
  stay: StayFacts;
  /**
   * Řádky kódů složené na serveru. null = ještě nepředáno, čísla na stránce nejsou.
   * Po předání je u domu klíček a u apartmánu mřížka na konci kódu.
   * Tvar plny přidá navíc obrázek klávesnice, jen v náhledu.
   */
  kody?: KodRadek[] | null;
  tvar?: 'dnes' | 'plny';
  /**
   * ano = výzva k platbě. ne = případně text „v ceně“ podle zdroje a data.
   * neznamo = hostovi nic (ověření v administraci).
   */
  poplatek?: PoplatekStav;
  /** Zdroj rezervace (Booking, Airbnb…). Pro text „v ceně“. */
  zdroj?: string | null;
  /** Datum vzniku rezervace YYYY-MM-DD. Pro text „v ceně“. */
  vytvoreno?: string | null;
  vikend?: boolean;
  /** Výchozí příjezd, jen když stránka údaje hosta nepředá. */
  initialPrijezd?: Prijezd | null;
  /** Den příjezdu YYYY-MM-DD (z karty nebo tokenu). */
  prijezdDen?: string | null;
  /** Číslo rezervace pro paměť sbalení. */
  rezervace?: string | null;
  /** Národnost z BH (CZE → verze dokladů bez cizinecké policie). */
  narodnost?: string | null;
  /** Údaje z rezervace. Když jsou, klik v průvodci další kroky sám neotevře. */
  vstup?: {
    token: string | null;
    /** Náhled majitele. Políčka jen ke čtení, nic se neukládá. */
    cteni?: boolean;
    uroven: UrovenPruvodce;
    hodnoty: VstupHodnoty;
    predvyplneny: string;
    /** Apartmán už je předaný. Červený box s časem se neukáže. */
    ubytovan?: boolean;
    /** Uložený čas setkání pro uzávěrku změny. */
    casUlozeny?: string | null;
  };
  /** Den odjezdu a uložený čas. Rámeček se sám schová mimo okno. */
  odjezd?: { den: string | null; cas: string | null; rucni?: boolean } | null;
  okno?: OknoPohled | null;
  /** Dvě skupiny časů po první volbě. Když chybí, bere se z okna pobytu. */
  skupinyCasu?: { doporucene: string[]; dalsi: string[] } | null;
  onVstup?: (next: VstupHodnoty) => void;
  showDevBar?: boolean;
  onDevChange?: (next: { apt: AptId; lang: GuideLang; vikend: boolean; prijezd: Prijezd | null }) => void;
  /** Potvrzení času / brány od nás. Nové se ukážou přes celou obrazovku. */
  zpravyOdNas?: ZpravaOdNas[];
  onZpravaPrectena?: (id: ZpravaOdNas['id']) => void;
  /** Uložené údaje na firemní fakturu. */
  faktura?: FakturaUdaje | null;
  /**
   * true = jazyk známe (Booking/Airbnb / uložený v kartě).
   * false = nejdřív výběr jazyka, pak nabídka plochy.
   */
  jazykZnamy?: boolean;
};

export function Guide({
  apt,
  lang: langPocatecni,
  secrets,
  stay,
  kody = null,
  poplatek = 'neznamo',
  zdroj = null,
  vytvoreno = null,
  vikend = false,
  initialPrijezd = null,
  prijezdDen = null,
  rezervace = null,
  narodnost = null,
  vstup,
  odjezd = null,
  okno = null,
  skupinyCasu = null,
  onVstup,
  showDevBar = false,
  onDevChange,
  zpravyOdNas = [],
  onZpravaPrectena,
  faktura = null,
  jazykZnamy = true,
}: GuideProps) {
  const [lang, setLang] = useState(langPocatecni);
  useEffect(() => {
    setLang(langPocatecni);
  }, [langPocatecni]);
  const [prijezd, setPrijezd] = useState<Prijezd | null>(initialPrijezd);
  const [lokalne, setLokalne] = useState<VstupHodnoty | null>(null);
  const [wifiQr, setWifiQr] = useState<string | null>(null);
  const [gardenQr, setGardenQr] = useState<string | null>(null);
  const [ziveKody, setZiveKody] = useState<KodRadek[] | null>(kody ?? null);
  const [dnesDen, setDnesDen] = useState(() => denPraha(new Date()));
  const [praniOtevrit, setPraniOtevrit] = useState(false);
  const [praniVlakno, setPraniVlakno] = useState<string | null>(null);
  const [zpravyLokal, setZpravyLokal] = useState<ZpravaOdNas[]>(zpravyOdNas);
  /** Náhled bez API: žádost o odjezd z OdjezdRamecek, ať je i nahoře u příjezdu. */
  const [odjezdZadostLokal, setOdjezdZadostLokal] = useState<ZadostOkna | null>(null);
  const hodnoty = vstup?.hodnoty ?? lokalne ?? { cas: null, zpusob: null, telefon: '', spz: '', pujcene: false, souhlas: false };
  const plocha = usePlochaDotaz({
    lang,
    rezervace,
    token: vstup?.token ?? null,
    /** Zprávy od nás (předání…) mají přednost. */
    blokovano: zpravyLokal.length > 0,
    jazykZnamy,
    onJazyk: setLang,
  });
  const ubytovan = Boolean(vstup?.ubytovan);
  const odDnePrijezdu = Boolean(prijezdDen && /^\d{4}-\d{2}-\d{2}$/.test(prijezdDen) && dnesDen >= prijezdDen);
  /** Přání vidí od dne příjezdu i bez kliknutí Předáno. PINy zůstávají jen po předání. */
  const ukazPrani = ubytovan || Boolean(ziveKody) || odDnePrijezdu;
  const praniToken = vstup?.token ?? null;
  const praniCteni = Boolean(vstup?.cteni) || showDevBar;
  /** Po předání / od dne příjezdu jsou všechny části výchozí sbalené. */
  const vseSbalene = ubytovan || Boolean(ziveKody) || odDnePrijezdu;
  const zadostOdjezduEfektivni = okno?.zadostOdjezd || odjezdZadostLokal;
  const stavOdjezduZaklad = textStavu(lang, 'odjezd', zadostOdjezduEfektivni);
  const stavOdjezdu =
    stavOdjezduZaklad &&
    zadostOdjezduEfektivni?.stav === 'ceka' &&
    zadostOdjezduEfektivni.kanal &&
    jeOdjezdKanal(zadostOdjezduEfektivni.kanal)
      ? {
          ...stavOdjezduZaklad,
          veta: textCekaOdjezdu(
            zadostOdjezduEfektivni.cas,
            zadostOdjezduEfektivni.kc,
            zadostOdjezduEfektivni.kanal,
            lang,
          ),
        }
      : stavOdjezduZaklad;
  const krokyHotove = pruvodceRozbalen({
    cas: hodnoty.cas,
    zpusob: hodnoty.zpusob,
    telefonBrana: hodnoty.telefon || null,
    spz: hodnoty.spz || null,
    spzPujcene: hodnoty.pujcene,
    souhlas: hodnoty.souhlas,
    apartman: apt,
  });
  const uroven: UrovenPruvodce = vstup
    ? vstup.uroven
    : urovenPruvodce({
        cas: hodnoty.cas,
        zpusob: hodnoty.zpusob,
        telefonBrana: hodnoty.telefon || null,
        spz: hodnoty.spz || null,
        spzPujcene: hodnoty.pujcene,
        souhlas: hodnoty.souhlas,
        odemceno: false,
        apartman: apt,
      });
  // V6 nemá kódy ani tlačítko Předáno. Čas odjezdu vyskočí, jakmile je průvodce otevřený.
  const odjezdNahore = ubytovan || Boolean(ziveKody) || (!maPiny(apt) && uroven !== 'nic');
  const zUrovne: Prijezd | null =
    uroven === 'pesky' ? 'pesky' : uroven === 'auto' || uroven === 'cele' ? 'auto' : null;
  const prijezdSekci = vstup ? zUrovne : zUrovne ?? prijezd;
  const aptRec = useMemo(() => aptRecord(apt), [apt]);
  const [velkeFoto, setVelkeFoto] = useState<{ src: string; alt: string } | null>(null);
  const sections = useMemo(
    () => visibleSekce(apt, prijezdSekci).filter((s) => s.id !== 'zadost-o-parkovani'),
    [apt, prijezdSekci],
  );
  const kreslene = useMemo(() => (prijezdSekci ? sections : []), [prijezdSekci, sections]);
  const ukazWifi = kreslene.some((s) => s.id === 'wifi');

  const gardenCode = ziveKody?.find((radek) => radek.kind === 'zahrada')?.value ?? '';

  const fill = (raw: string) =>
    fillPlaceholders(raw, {
      stani: aptRec.stani,
      kodZahrada: gardenCode,
      branaTelefon: secrets.BRANA_TELEFON,
      stay,
    });

  const tt = (map: Parameters<typeof t>[0]) => fill(t(map, lang));

  const odhadLabel =
    stay.noci == null || stay.osob == null
      ? 'XXX'
      : String(stay.noci * stay.osob * 50);

  useEffect(() => {
    setPrijezd(initialPrijezd);
  }, [initialPrijezd]);

  useEffect(() => {
    setDnesDen(denPraha(new Date()));
  }, []);

  useEffect(() => {
    if (!ukazWifi) {
      setWifiQr(null);
      setGardenQr(null);
      return;
    }
    let cancelled = false;
    const run = async () => {
      try {
        const opts = {
          width: 280,
          margin: 2,
          errorCorrectionLevel: 'M' as const,
          color: { dark: '#1c1712', light: '#ffffff' },
        };
        const aptUrl = await QRCode.toDataURL(
          wifiPayload(aptRec.wifi.ssid, wifiHesloProApt(secrets, apt)),
          opts,
        );
        const gardenUrl = await QRCode.toDataURL(
          wifiPayload(WIFI_GARDEN_SSID, secrets.WIFI_HESLO_ZAHRADA),
          opts,
        );
        if (!cancelled) {
          setWifiQr(aptUrl);
          setGardenQr(gardenUrl);
        }
      } catch {
        if (!cancelled) {
          setWifiQr(null);
          setGardenQr(null);
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [ukazWifi, apt, aptRec.wifi.ssid, secrets]);

  useEffect(() => {
    setZiveKody(kody ?? null);
  }, [kody]);

  useEffect(() => {
    setZpravyLokal(zpravyOdNas);
  }, [zpravyOdNas]);

  function prectiZpravuOdNas(id: ZpravaOdNas['id']) {
    setZpravyLokal((prev) => prev.map((z) => (z.id === id ? { ...z, nova: false } : z)));
    onZpravaPrectena?.(id);
    const token = vstup?.token;
    if (!token || vstup?.cteni) return;
    void fetch('/api/pruvodce/zprava', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, id }),
    }).catch(() => undefined);
  }

  useEffect(() => {
    const token = vstup?.token;
    if (!token || vstup?.cteni || ziveKody) return;
    let zruseno = false;
    const dotaz = () => {
      fetch('/api/pruvodce/stav', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { predano?: boolean; kody?: KodRadek[] | null } | null) => {
          if (zruseno || !data?.predano || !Array.isArray(data.kody) || data.kody.length === 0) return;
          setZiveKody(data.kody);
        })
        .catch(() => undefined);
    };
    window.addEventListener('online', dotaz);
    const id = window.setInterval(dotaz, DOTAZ_PREDANI_MS);
    return () => {
      zruseno = true;
      window.clearInterval(id);
      window.removeEventListener('online', dotaz);
    };
  }, [vstup?.token, vstup?.cteni, ziveKody]);

  const wifiSekce = kreslene.find((s) => s.id === 'wifi');
  const popisky = wifiSekce?.popisky_wifi ?? {};

  const sitePath = (path: string) => {
    const p = path.startsWith('/') ? path : `/${path}`;
    if (lang === 'cs') return `https://vivienapartments.cz${p}`;
    if (lang === 'zh-Hant') return `https://vivienapartments.cz/zh${p}`;
    if (lang === 'sv' || lang === 'hu' || lang === 'pt' || lang === 'da' || lang === 'fi') {
      return `https://vivienapartments.cz/en${p}`;
    }
    return `https://vivienapartments.cz/${lang}${p}`;
  };
  const quizUrl = sitePath(TX.psApartmany.quizPath);
  const osa = useMemo(() => {
    const out: ({ kind: 'sekce'; s: (typeof kreslene)[number] } | { kind: 'prani' } | { kind: 'faktura' })[] = [];
    for (const s of kreslene) {
      out.push({ kind: 'sekce', s });
      if (s.id === 'wifi') {
        if (ukazPrani) out.push({ kind: 'prani' });
        out.push({ kind: 'faktura' });
      }
    }
    return out;
  }, [kreslene, ukazPrani]);
  const kontaktIndex = osa.findIndex((p) => p.kind === 'sekce' && p.s.id === 'kontakt');
  /** Bez vyplněných kroků není Faktura v ose. Ukázat ji pod vstupem, ať funguje #faktura. */
  const fakturaPredKroky = kreslene.length === 0;

  const renderFakturaDlazdice = () => (
    <SbalenaSekce
      id="faktura-hosta"
      rezervace={rezervace}
      vychoziOtevreno={false}
      aliasIds={['faktura']}
      nadpis={textPrani(FAKTURA_NADPIS, lang)}
      veta={textPrani(FAKTURA_VETA_SBALENA, lang)}
      expandLabel={tt(TX.ui.expandSection)}
      collapseLabel={tt(TX.ui.collapseSection)}
    >
      <FakturaHosta token={praniToken} lang={lang} cteni={praniCteni} initial={faktura} />
    </SbalenaSekce>
  );

  const renderTipsSection = (num: number) => (
    <li
      key="tipy-na-webu"
      id="pv-tipy-na-webu"
      className={`pv-flow__step pv-flow__step--${((num - 1) % 4) + 1} pv-web-tip`}
    >
      <div className="pv-flow__marker" aria-hidden="true">
        <span className="pv-flow__num">{num}</span>
      </div>
      <div className="pv-flow__card">
        <details className="pv-sbal">
          <summary>
            <span className="pv-sbal__text">
              <span className="pv-sbal__nadpis">
                {tt(TX.tipyNaWebu.title)}
              </span>
              <span className="pv-sbal__veta">{tt(TX.tipyNaWebu.lead)}</span>
            </span>
            <span className="pv-sbal__btn" aria-hidden="true">
              <span className="pv-sbal__btn-open">{tt(TX.ui.expandSection)} ▾</span>
              <span className="pv-sbal__btn-close">{tt(TX.ui.collapseSection)} ▴</span>
            </span>
          </summary>
        <div className="pv-flow__card-head">
          <h2 className="pv-flow__title">
            {tt(TX.tipyNaWebu.title)}
          </h2>
        </div>
        <p className="pv-hub__lead">{tt(TX.tipyNaWebu.lead)}</p>
        <ul className="pv-web-tip__list pv-web-tip__list--safe">
          {TX.tipyNaWebu.items.map((it) => (
            <li key={it.path}>
              <span className="pv-web-tip__item-label">{tt(it.label)}</span>
              <a
                className="pv-web-tip__item-open"
                href={sitePath(it.path)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {tt(TX.tipyNaWebu.open)}
              </a>
            </li>
          ))}
        </ul>
        </details>
      </div>
    </li>
  );

  const renderPsSection = (num: number) => (
    <li
      key="ps-apartmany"
      id="pv-ps-apartmany"
      className={`pv-flow__step pv-flow__step--${((num - 1) % 4) + 1} pv-ps`}
    >
      <div className="pv-flow__marker" aria-hidden="true">
        <span className="pv-flow__num">{num}</span>
      </div>
      <div className="pv-flow__card">
        <details className="pv-sbal">
          <summary>
            <span className="pv-sbal__text">
              <span className="pv-sbal__nadpis">{tt(TX.psApartmany.title)}</span>
              <span className="pv-sbal__veta">{tt(TX.psApartmany.text)}</span>
            </span>
            <span className="pv-sbal__btn" aria-hidden="true">
              <span className="pv-sbal__btn-open">{tt(TX.ui.expandSection)} ▾</span>
              <span className="pv-sbal__btn-close">{tt(TX.ui.collapseSection)} ▴</span>
            </span>
          </summary>
        <div className="pv-ps__box">
          <p className="pv-kicker">{tt(TX.psApartmany.kicker)}</p>
          <h2 className="pv-flow__title">{tt(TX.psApartmany.title)}</h2>
          <p>{tt(TX.psApartmany.text)}</p>
          <p className="pv-ps__cta">
            <a className="pv-link" href={quizUrl} target="_blank" rel="noopener noreferrer">
              {tt(TX.psApartmany.cta)}
            </a>
          </p>
          {apt === 'V6' ? null : (
            <>
              <p>{tt(TX.psApartmany.river)}</p>
              <p className="pv-ps__cta">
                <a className="pv-link" href={TX.RIVER_DREAM_BOOKING} target="_blank" rel="noopener noreferrer">
                  {tt(TX.psApartmany.riverCta)}
                </a>
              </p>
            </>
          )}
        </div>
        </details>
      </div>
    </li>
  );

  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prev;
    };
  }, [lang]);

  return (
    <div className="pv-root" lang={lang}>
      {showDevBar ? (
        <details className="pv-dev">
          <summary className="pv-dev__summary">Nastavení náhledu (host neuvidí)</summary>
          <div className="pv-dev__inner" role="region" aria-label="Kontrola náhledu">
            <label className="pv-dev__field">
              <span>Apartmán</span>
              <select
                value={apt}
                onChange={(e) =>
                  onDevChange?.({
                    apt: e.target.value as AptId,
                    lang,
                    vikend,
                    prijezd,
                  })
                }
              >
                {APT_IDS.map((id) => (
                  <option key={id} value={id}>
                    {apartmentTitle(aptRecord(id).nazev, lang)}
                  </option>
                ))}
              </select>
            </label>
            <label className="pv-dev__field">
              <span>Jazyk</span>
              <select
                value={lang}
                onChange={(e) =>
                  onDevChange?.({
                    apt,
                    lang: e.target.value as GuideLang,
                    vikend,
                    prijezd,
                  })
                }
              >
                <option value="cs">Čeština</option>
                <option value="en">English</option>
                <option value="de">Deutsch</option>
                <option value="pl">Polski</option>
                <option value="uk">Українська</option>
                <option value="zh-Hant">繁體中文</option>
                <option value="sv">Svenska</option>
                <option value="da">Dansk</option>
                <option value="hu">Magyar</option>
                <option value="es">Español</option>
                <option value="pt">Português</option>
              </select>
            </label>
            <label className="pv-dev__check">
              <input
                type="checkbox"
                checked={vikend}
                onChange={(e) =>
                  onDevChange?.({ apt, lang, vikend: e.target.checked, prijezd })
                }
              />
              <span>Příjezd o víkendu</span>
            </label>
          </div>
        </details>
      ) : null}

      <main className="pv">
        {plocha.overlay}
        {plocha.overlay ? null : (
          <>
        {plocha.krok}
        {maPiny(apt) ? (
          <PinyNahore lang={lang} kody={ziveKody} hotovo={krokyHotove} skrytVyzvu={ubytovan} />
        ) : (
          <p className="pv-vstup__vitej" lang={lang}>
            <strong>{tt(TX.predaniV6Nadpis)}</strong>
          </p>
        )}
        {ukazatDokladyRamecek({
          cas: hodnoty.cas,
          zpusob: hodnoty.zpusob,
          predano: ubytovan || Boolean(ziveKody),
        }) ? (
          <DokladyRamecek lang={lang} narodnost={narodnost} />
        ) : null}
        {odjezdNahore ? (
          <>
            {!ubytovan && !ziveKody ? (
              <>
                <StavApartmanu lang={lang} stav={okno?.stavApartmanu} />
                <VstupHosta
                  lang={lang}
                  predano={false}
                  token={vstup?.cteni ? null : (vstup?.token ?? null)}
                  cteni={Boolean(vstup?.cteni)}
                  hodnoty={hodnoty}
                  predvyplneny={vstup?.predvyplneny ?? ''}
                  nejdrive={okno?.slotyPrijezd[0]}
                  stavZadosti={stavPrijezduProPruvodce(lang, okno)}
                  stavOdjezdu={stavOdjezdu}
                  apartman={apt}
                  casyPrijezdu={okno?.casyPrijezdu ?? null}
                  skupinyCasu={skupinyCasu ?? okno?.skupinyCasu ?? null}
                  prijezdDen={prijezdDen}
                  casUlozeny={vstup && 'casUlozeny' in vstup ? vstup.casUlozeny ?? null : hodnoty.cas}
                  onUlozeno={(next) => {
                    if (vstup) onVstup?.(next);
                    else setLokalne(next);
                  }}
                />
              </>
            ) : null}
            <OdjezdRamecek
              lang={lang}
              den={odjezd?.den ?? null}
              cas={odjezd?.cas ?? null}
              rucni={Boolean(odjezd?.rucni)}
              token={vstup?.cteni ? null : (vstup?.token ?? null)}
              cteni={Boolean(vstup?.cteni) || !vstup?.token}
              ubytovan={ubytovan || Boolean(ziveKody)}
              odemceno
              nejpozdeji={okno?.nejpozdeji}
              zadostOdjezd={zadostOdjezduEfektivni}
              onZadostOdjezdu={setOdjezdZadostLokal}
              onZpravaOdjezdu={(zprava) => {
                setZpravyLokal((prev) => {
                  const bez = prev.filter(
                    (z) => z.id !== 'odjezd-prijati' && z.id !== 'odjezd' && z.id !== 'odjezd-ceka',
                  );
                  if (!zprava.text) return bez;
                  return [...bez, zprava];
                });
              }}
            />
            {ukazPrani ? (
              <PraniAlert
                token={praniToken}
                lang={lang}
                cteni={praniCteni}
                onOtevritVlakno={(id) => {
                  setPraniVlakno(id);
                  setPraniOtevrit(true);
                }}
              />
            ) : null}
          </>
        ) : krokyHotove ? (
          <>
            <StavApartmanu lang={lang} stav={okno?.stavApartmanu} />
            <VstupHosta
              lang={lang}
              predano={Boolean(ziveKody)}
              token={vstup?.cteni ? null : (vstup?.token ?? null)}
              cteni={Boolean(vstup?.cteni)}
              hodnoty={hodnoty}
              predvyplneny={vstup?.predvyplneny ?? ''}
              nejdrive={okno?.slotyPrijezd[0]}
              stavZadosti={stavPrijezduProPruvodce(lang, okno)}
              stavOdjezdu={stavOdjezdu}
              apartman={apt}
              casyPrijezdu={okno?.casyPrijezdu ?? null}
              skupinyCasu={skupinyCasu ?? okno?.skupinyCasu ?? null}
              prijezdDen={prijezdDen}
              casUlozeny={vstup && 'casUlozeny' in vstup ? vstup.casUlozeny ?? null : hodnoty.cas}
              onUlozeno={(next) => {
                if (vstup) onVstup?.(next);
                else setLokalne(next);
              }}
            />
            {ukazPrani ? (
              <PraniAlert
                token={praniToken}
                lang={lang}
                cteni={praniCteni}
                onOtevritVlakno={(id) => {
                  setPraniVlakno(id);
                  setPraniOtevrit(true);
                }}
              />
            ) : null}
          </>
        ) : (
          <>
            <VstupHosta
              lang={lang}
              predano={Boolean(ziveKody)}
              token={vstup?.cteni ? null : (vstup?.token ?? null)}
              cteni={Boolean(vstup?.cteni)}
              hodnoty={hodnoty}
              predvyplneny={vstup?.predvyplneny ?? ''}
              nejdrive={okno?.slotyPrijezd[0]}
              stavZadosti={stavPrijezduProPruvodce(lang, okno)}
              stavOdjezdu={stavOdjezdu}
              apartman={apt}
              casyPrijezdu={okno?.casyPrijezdu ?? null}
              skupinyCasu={skupinyCasu ?? okno?.skupinyCasu ?? null}
              prijezdDen={prijezdDen}
              casUlozeny={vstup && 'casUlozeny' in vstup ? vstup.casUlozeny ?? null : hodnoty.cas}
              onUlozeno={(next) => {
                if (vstup) onVstup?.(next);
                else setLokalne(next);
              }}
            />
            <StavApartmanu lang={lang} stav={okno?.stavApartmanu} />
            {ukazPrani ? (
              <PraniAlert
                token={praniToken}
                lang={lang}
                cteni={praniCteni}
                onOtevritVlakno={(id) => {
                  setPraniVlakno(id);
                  setPraniOtevrit(true);
                }}
              />
            ) : null}
          </>
        )}

        {fakturaPredKroky ? (
          <div id="pv-faktura-hosta" className="pv-faktura-pred" lang={lang}>
            {renderFakturaDlazdice()}
          </div>
        ) : null}

        {zpravyLokal.some((z) => z.nova) ? (
          <ZpravyOdNas zpravy={zpravyLokal} onPrecteno={prectiZpravuOdNas} lang={lang} jen="nove" />
        ) : null}

        {osa.length ? (
          <ol className="pv-flow pv-flow--axis" aria-label="Kroky průvodce">
            {osa.flatMap((pol, oi) => {
              const displayNum =
                kontaktIndex >= 0 && oi >= kontaktIndex ? oi + 2 : oi + 1;
              const tone = ((displayNum - 1) % 4) + 1;

              if (pol.kind === 'prani') {
                return [
                  <li
                    key="prani-hosta"
                    id="pv-prani-hosta"
                    className={`pv-flow__step pv-flow__step--prani pv-flow__step--${tone}`}
                  >
                    <div className="pv-flow__marker" aria-hidden="true">
                      <span className="pv-flow__num">✦</span>
                    </div>
                    <div className="pv-flow__card pv-flow__card--prani">
                      <SbalenaSekce
                        id="prani-hosta"
                        rezervace={rezervace}
                        vychoziOtevreno={praniOtevrit}
                        nadpis={textPrani(PRANI_NADPIS, lang)}
                        veta={textPrani(PRANI_VETA_SBALENA, lang)}
                        expandLabel={tt(TX.ui.expandSection)}
                        collapseLabel={tt(TX.ui.collapseSection)}
                      >
                        <PraniHosta
                          token={praniToken}
                          lang={lang}
                          cteni={praniCteni}
                          onChceOtevrit={setPraniOtevrit}
                          zvyradnitVlakno={praniVlakno}
                          onOtevriFakturu={() => {
                            try {
                              window.location.hash = 'faktura';
                            } catch {
                              /* hash */
                            }
                          }}
                        />
                      </SbalenaSekce>
                    </div>
                  </li>,
                ];
              }

              if (pol.kind === 'faktura') {
                return [
                  <li
                    key="faktura-hosta"
                    id="pv-faktura-hosta"
                    className={`pv-flow__step pv-flow__step--${tone}`}
                  >
                    <div className="pv-flow__marker" aria-hidden="true">
                      <span className="pv-flow__num">{displayNum}</span>
                    </div>
                    <div className="pv-flow__card">{renderFakturaDlazdice()}</div>
                  </li>,
                ];
              }

              const s = pol.s;
              const insertBefore =
                kontaktIndex >= 0 && s.id === 'kontakt'
                  ? [renderTipsSection(kontaktIndex + 1)]
                  : [];
              const insertAfter =
                kontaktIndex >= 0 && s.id === 'kontakt'
                  ? [renderPsSection(displayNum + 1)]
                  : [];
              const kroky = visibleKroky(s, apt);
              const vychoziOtevreno = !vseSbalene && oi === 0;
              const nadpisSekce =
                s.id === 'prijezd-k-domu'
                  ? nadpisKDomuAVstup(lang, prijezdSekci)
                  : s.id === 'pesky-v6'
                    ? t(navTexty.v6_nadpis_pesky, lang)
                    : sectionNavLabel(s, lang);
              const nadpisSCislem = nadpisSekce;
              const sectionLi = (
                <li
                  key={s.id}
                  id={`pv-${s.id}`}
                  className={`pv-flow__step pv-flow__step--${tone}`}
                >
                  <div className="pv-flow__marker" aria-hidden="true">
                    <span className="pv-flow__num">{displayNum}</span>
                  </div>
                  <div className="pv-flow__card">
                    <SbalenaSekce
                      id={s.id}
                      rezervace={rezervace}
                      vychoziOtevreno={vychoziOtevreno}
                      nadpis={nadpisSCislem}
                      veta={
                        s.id === 'cesta-do-bytu-v6' && kroky[0]?.text
                          ? t(kroky[0].text, lang)
                          : ''
                      }
                      vetaJenSbalena={s.id === 'cesta-do-bytu-v6'}
                      aliasIds={s.id === 'prijezd-k-domu' ? ALIAS_K_DOMU : undefined}
                      expandLabel={tt(TX.ui.expandSection)}
                      collapseLabel={tt(TX.ui.collapseSection)}
                    >
                    {s.id === 'pesky-v6' ? (
                      <V6Pesky
                        kroky={kroky}
                        lang={lang}
                        onFoto={(src, alt) => setVelkeFoto({ src, alt })}
                      />
                    ) : s.id === 'parkovani-v6' || s.id === 'z-parkovani-v6' ? (
                      <V6Cesta
                        kroky={kroky}
                        lang={lang}
                        nadpis={nadpisSekce}
                        druh={s.id === 'parkovani-v6' ? 'v6-auto' : null}
                        popisekTlacitka={t(navTexty.nav_stani_151, lang)}
                        vetaTlacitka={t(navTexty.nav_pod_tlacitkem, lang)}
                        podTlacitkem={s.id === 'parkovani-v6' ? t(navTexty.tip_v6_autem, lang) : ''}
                        nejdrivTlacitko={s.id === 'parkovani-v6'}
                        onFoto={(src, alt) => setVelkeFoto({ src, alt })}
                      />
                    ) : s.id === 'cesta-do-bytu-v6' ? (
                      <p className="pv-hub__lead">
                        {sZastavkou(t(kroky[0]?.text, lang))}
                      </p>
                    ) : s.id === 'zadost-o-parkovani' ? (
                      <>
                        {kroky.map((k) => (
                          <article key={k.id} className="pv-step">
                            <p className="pv-kicker">{tt(TX.SECTION_NAV['zadost-o-parkovani'])}</p>
                            <h2>{tt(s.nadpis)}</h2>
                            <p>{renderPhoneText(tt(k.text))}</p>
                            {k.body?.length ? (
                              <ul className="pv-sms-list">
                                {k.body.map((b, i) => (
                                  <li key={i}>{tt(b)}</li>
                                ))}
                              </ul>
                            ) : null}
                            {k.zaver ? <p>{tt(k.zaver)}</p> : null}
                          </article>
                        ))}
                        <NavParkovani
                          lang={lang}
                          nadpis={t(navTexty.nav_parkoviste, lang)}
                          veta={t(navTexty.nav_pod_tlacitkem, lang)}
                          pod={`${PARKING_ADDRESS}, České Budějovice`}
                        />
                      </>
                    ) : s.id === 'prijezd-k-domu' ? (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">
                            {nadpisSekce}
                          </h2>
                        </div>
                        {prijezdSekci === 'auto' ? (
                          <NavTlacitko
                            druh="z-parkoviste"
                            lang={lang}
                            nadpis={t(navTexty.nav_pesky_k_domu, lang)}
                            veta={t(navTexty.nav_pod_tlacitkem, lang)}
                            pod={`${PARKING_DISTANCE.meters} m · ${PARKING_DISTANCE.minutes} ${tt(TX.ui.minWalk)}. ${HOUSE_ADDRESS}`}
                          />
                        ) : null}
                        {prijezdSekci === 'pesky' ? (
                          <NavTlacitko
                            druh="k-domu"
                            lang={lang}
                            nadpis={t(navTexty.nav_k_domu, lang)}
                            veta={t(navTexty.nav_pod_tlacitkem, lang)}
                            pod={HOUSE_ADDRESS}
                          />
                        ) : null}
                        <article className="pv-step">
                          <p className="pv-kicker">{tt(TX.ui.house)}</p>
                          <h3>{tt(TX.fasadaNadpis)}</h3>
                          <div className="pv-step__row">
                            <figure>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src="/pruvodce/fasada.jpg"
                                width={1024}
                                height={768}
                                alt={tt(TX.fasadaNadpis)}
                              />
                            </figure>
                            <p>{tt(TX.fasadaText)}</p>
                          </div>
                        </article>
                        <p className="pv-hub__lead">{tt(TX.predDomemText)}</p>
                        {ukazatPoplatek(poplatek) ? (
                        <article className="pv-step pv-step--note">
                          <p className="pv-kicker">{tt(TX.ui.note)}</p>
                          <h3>{tt(TX.poplatekNadpis)}</h3>
                          <p>{tt(TX.poplatekZaklad)}</p>
                          <p className="pv-poplatek__formula">
                            <span className="pv-poplatek__formula-label">
                              {tt(TX.poplatekFormulaStitek)}
                            </span>
                            <span className="pv-poplatek__formula-detail">
                              {fill(t(TX.poplatekFormulaDetail, lang))}
                            </span>
                            <span className="pv-poplatek__formula-sum">
                              <strong className="pv-phone">
                                {odhadLabel} {lang === 'cs' ? 'Kč' : 'CZK'}
                              </strong>
                            </span>
                          </p>
                        </article>
                        ) : ukazatPoplatekVCene(poplatek, { zdroj, rezervace, vytvoreno }) ? (
                        <article className="pv-step pv-step--note">
                          <p className="pv-kicker">{tt(TX.ui.note)}</p>
                          <h3>{tt(TX.poplatekNadpis)}</h3>
                          <p>{tt(TX.poplatekVCene)}</p>
                        </article>
                        ) : null}
                      </>
                    ) : s.id === 'brana-parkoviste' ? (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">
                            {sectionNavLabel(s, lang)}
                          </h2>
                        </div>
                        <NavParkovani
                          lang={lang}
                          nadpis={t(navTexty.nav_parkoviste, lang)}
                          veta={t(navTexty.nav_pod_tlacitkem, lang)}
                          pod={`${PARKING_ADDRESS}, České Budějovice`}
                        />
                        <div className={vikend ? 'pv-sec--weekend' : undefined}>
                          {kroky.map((k, i) => {
                            const clanek = (
                              <article
                                key={k.id}
                                className={`pv-step${k.typ === 'upozorneni' ? ' pv-step--hi' : ''}`}
                              >
                                <p className="pv-kicker">{tt(TX.ui.step)} {stepLabel(i)}</p>
                                <h3>{tt(k.nadpis)}</h3>
                                {tt(k.text) ? <p>{renderPhoneText(tt(k.text), k.id === 'brana-otevreno')}</p> : null}
                                {k.body?.length ? (
                                  <ul>
                                    {k.body.map((b, bi) => (
                                      <li key={bi}>{tt(b)}</li>
                                    ))}
                                  </ul>
                                ) : null}
                              </article>
                            );
                            if (k.id !== 'brana-problem') return clanek;
                            return (
                              <details key={k.id} className="pv-sbal">
                                <summary>
                                  <span className="pv-sbal__nadpis">{tt(k.nadpis)}</span>
                                </summary>
                                {clanek}
                              </details>
                            );
                          })}
                        </div>
                      </>
                    ) : s.id === 'parkovani' ? (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">
                            {sectionNavLabel(s, lang)}
                          </h2>
                        </div>
                        {kroky.map((k, i) => {
                          const src = photoSrc(k.foto);
                          return (
                            <article
                              key={k.id}
                              className={`pv-step${k.typ === 'upozorneni' ? ' pv-step--note' : ''}`}
                            >
                              <p className="pv-kicker">{tt(TX.ui.step)} {stepLabel(i)}</p>
                              <h3>{tt(k.nadpis)}</h3>
                              <div className="pv-step__row">
                                {src ? (
                                  <figure>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={src} width={800} height={600} alt={tt(k.nadpis)} />
                                  </figure>
                                ) : null}
                                <div>
                                  {tt(k.text) ? <p>{renderPhoneText(tt(k.text))}</p> : null}
                                  {k.body?.length ? (
                                    <ul>
                                      {k.body.map((b, bi) => (
                                        <li key={bi}>{tt(b)}</li>
                                      ))}
                                    </ul>
                                  ) : null}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </>
                    ) : s.id === 'wifi' ? (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">
                            {sectionNavLabel(s, lang)}
                          </h2>
                        </div>
                        <p className="pv-hub__lead">{tt(popisky['nad_nadpisem'])}</p>
                        <div className="pv-wifis pv-wifis--side pv-wifis--hi4">
                          <article className="pv-wifi pv-wifi--apt">
                            <h3 className="pv-wifi__place">{tt(TX.wifiLabelApt)}</h3>
                            <div className="pv-wifi__body">
                              <div className="pv-wifi__qrbox">
                                {wifiQr ? (
                                  <>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      className="pv-wifi__qrimg"
                                      src={wifiQr}
                                      width={280}
                                      height={280}
                                      alt={tt(TX.ui.qrApt)}
                                    />
                                    <p className="pv-wifi__qrhint">{tt(popisky['qr'])}</p>
                                  </>
                                ) : (
                                  <p className="pv-wifi__qrmiss">{tt(TX.ui.qrMissApt)}</p>
                                )}
                              </div>
                              <dl className="pv-wifi__creds">
                                <dt>{tt(popisky['ssid'])}</dt>
                                <dd>{aptRec.wifi.ssid}</dd>
                                <dt>{tt(popisky['heslo'])}</dt>
                                <dd
                                  className={
                                    wifiHesloProApt(secrets, apt).trim() === 'DOPLNIT'
                                      ? 'pv-doplnit'
                                      : undefined
                                  }
                                >
                                  {wifiHesloProApt(secrets, apt)}
                                </dd>
                              </dl>
                            </div>
                          </article>
                          {apt === 'V6' ? null : (
                          <article className="pv-wifi pv-wifi--garden">
                            <h3 className="pv-wifi__place">{tt(TX.wifiLabelGarden)}</h3>
                            <div className="pv-wifi__body">
                              <div className="pv-wifi__qrbox">
                                {gardenQr ? (
                                  <>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      className="pv-wifi__qrimg"
                                      src={gardenQr}
                                      width={280}
                                      height={280}
                                      alt={tt(TX.ui.qrGarden)}
                                    />
                                    <p className="pv-wifi__qrhint">{tt(popisky['qr'])}</p>
                                  </>
                                ) : (
                                  <p className="pv-wifi__qrmiss">
                                    {tt(TX.ui.qrMissGarden)}
                                  </p>
                                )}
                              </div>
                              <dl className="pv-wifi__creds">
                                <dt>{tt(popisky['ssid'])}</dt>
                                <dd>{WIFI_GARDEN_SSID}</dd>
                                <dt>{tt(popisky['heslo'])}</dt>
                                <dd
                                  className={
                                    secrets.WIFI_HESLO_ZAHRADA.trim() === 'DOPLNIT'
                                      ? 'pv-doplnit'
                                      : undefined
                                  }
                                >
                                  {secrets.WIFI_HESLO_ZAHRADA}
                                </dd>
                              </dl>
                            </div>
                          </article>
                          )}
                        </div>
                      </>
                    ) : s.id === 'televize-v6' ? (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">{tt(TX.SECTION_NAV.televize)}</h2>
                        </div>
                        <p>{tt(TX.tvV6.lead)}</p>
                        <p>
                          {tt(TX.tvV6.help)}{' '}
                          <a className="pv-phone" href={toTelHref(PARKING_OWNER_PHONE)}>
                            {PARKING_OWNER_PHONE.replace(/ /g, '\u00a0')}
                          </a>
                        </p>
                      </>
                    ) : s.id === 'televize' ? (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">{tt(TX.tvTexts.heading)}</h2>
                        </div>
                        <p className="pv-kicker">{tt(TX.tvTexts.eyebrow)}</p>
                        <p>{tt(TX.tvTexts.lead)}</p>
                        <ol>
                          <li>{tt(TX.tvTexts.step1)}</li>
                          <li>{tt(TX.tvTexts.step2)}</li>
                          <li>{tt(TX.tvTexts.step3)}</li>
                        </ol>
                        <p>{tt(TX.tvTexts.langs)}</p>
                        <p>
                          {tt(TX.tvTexts.help)}{' '}
                          <a className="pv-phone" href={toTelHref(NIKOL_PHONE)}>
                            {NIKOL_PHONE.replace(/ /g, '\u00a0')}
                          </a>
                        </p>
                      </>
                    ) : s.id === 'pravidla' ? (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">{tt(TX.ui.rulesHeading)}</h2>
                        </div>
                        {TX.stayRules.map((rule) => {
                          const r = pravidloProApt(rule, apt);
                          return (
                          <article key={r.title.cs} className="pv-rule">
                            <h3>{tt(r.title)}</h3>
                            {r.odkaz ? (
                              <p>
                                {tt(r.odkaz.pred)}{' '}
                                <a
                                  href={sitePath(r.odkaz.cesta)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {tt(r.odkaz.text)}
                                </a>
                                {tt(r.odkaz.po)}
                              </p>
                            ) : r.text ? (
                              <p>{tt(r.text)}</p>
                            ) : null}
                            {r.vic ? (
                              <details className="pv-rule__vic">
                                <summary>
                                  <span>{tt(r.vic.nadpis)}</span>
                                  <span className="pv-rule__sipka" aria-hidden="true">
                                    ▾
                                  </span>
                                </summary>
                                <p>{tt(r.vic.text)}</p>
                              </details>
                            ) : null}
                          </article>
                          );
                        })}
                      </>
                    ) : s.id === 'odjezd' ? (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">
                            {sectionNavLabel(s, lang)}
                          </h2>
                        </div>
                        <p>{tt(TX.odjezdTextL)}</p>
                        {krokyHotove && !odjezdNahore ? (
                          <OdjezdRamecek
                            lang={lang}
                            den={odjezd?.den ?? null}
                            cas={odjezd?.cas ?? null}
                            rucni={Boolean(odjezd?.rucni)}
                            token={vstup?.cteni ? null : (vstup?.token ?? null)}
                            /** Náhled bez tokenu: výběr musí jít vyzkoušet (uložení jen lokálně). */
                            cteni={Boolean(vstup?.cteni)}
                            odemceno
                            nejpozdeji={okno?.nejpozdeji}
                            zadostOdjezd={zadostOdjezduEfektivni}
                            onZadostOdjezdu={setOdjezdZadostLokal}
                            onZpravaOdjezdu={(zprava) => {
                              setZpravyLokal((prev) => {
                                const bez = prev.filter(
                                  (z) =>
                                    z.id !== 'odjezd-prijati' &&
                                    z.id !== 'odjezd' &&
                                    z.id !== 'odjezd-ceka',
                                );
                                if (!zprava.text) return bez;
                                return [...bez, zprava];
                              });
                            }}
                          />
                        ) : null}
                      </>
                    ) : (
                      <>
                        <div className="pv-flow__card-head">
                          <h2 className="pv-flow__title">
                            {sectionNavLabel(s, lang)}
                          </h2>
                        </div>
                        {kroky.map((k, i) => {
                          if (k.id === 'z4') {
                            const info = kroky.find(
                              (x) => x.id === 'z-info' || x.typ === 'zahrada_info',
                            );
                            const foto = photoSrc(k.foto);
                            const infoFoto = photoSrc(info?.foto);
                            return (
                              <div key={k.id} className="pv-zcmp" id="pv-zahrada-cmp">
                                <section className="pv-zcmp__blok">
                                  <h3>{tt(k.nadpis)}</h3>
                                  <div className="pv-zrow">
                                    {foto ? (
                                      <figure className="pv-zrow__foto">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                          src={foto}
                                          width={1000}
                                          height={1200}
                                          alt={tt(k.nadpis)}
                                        />
                                      </figure>
                                    ) : null}
                                    <div className="pv-zrow__side">
                                      {TX.zahradaUzitek.map((box, bi) => (
                                        <article key={bi} className="pv-zrow__card">
                                          <p className="pv-kicker">{tt(box.stitek)}</p>
                                          <h4>{tt(box.nadpis)}</h4>
                                          <p>{tt(box.text)}</p>
                                        </article>
                                      ))}
                                    </div>
                                  </div>
                                </section>
                                {info ? (
                                  <section className="pv-zcmp__blok">
                                    <h3>{tt(TX.zahradaPravidlaNadpis)}</h3>
                                    <div className="pv-zrow">
                                      {infoFoto ? (
                                        <figure className="pv-zrow__foto">
                                          {/* eslint-disable-next-line @next/next/no-img-element */}
                                          <img
                                            src={infoFoto}
                                            width={1000}
                                            height={1200}
                                            alt={tt(TX.zahradaPravidlaNadpis)}
                                          />
                                        </figure>
                                      ) : null}
                                      <div className="pv-zrow__side">
                                        {TX.zahradaPravidla.map((box, bi) => (
                                          <article
                                            key={bi}
                                            className={`pv-zrow__card${box.highlight ? ' pv-zrow__card--hi' : ''}`}
                                          >
                                            <p className="pv-kicker">{tt(box.stitek)}</p>
                                            <h4>{tt(box.nadpis)}</h4>
                                            <p>{tt(box.text)}</p>
                                          </article>
                                        ))}
                                      </div>
                                    </div>
                                  </section>
                                ) : null}
                              </div>
                            );
                          }
                          if (k.id === 'z-info' || k.typ === 'zahrada_info') return null;
                          const src = photoSrc(k.foto);
                          return (
                            <article
                              key={k.id}
                              className={`pv-step${k.typ === 'upozorneni' ? ' pv-step--note' : ''}`}
                            >
                              <p className="pv-kicker">{tt(TX.ui.step)} {stepLabel(i)}</p>
                              <h3>{tt(k.nadpis)}</h3>
                              <div className="pv-step__row">
                                {src ? (
                                  <figure>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={src} width={800} height={600} alt={tt(k.nadpis)} />
                                  </figure>
                                ) : null}
                                <div>
                                  {tt(k.text) ? (
                                    k.id === 'casy' ? (
                                      <p className="pv-casy">
                                        {tt(k.text)
                                          .split('\n')
                                          .filter(Boolean)
                                          .map((radek) => (
                                            <span key={radek}>{radek}</span>
                                          ))}
                                      </p>
                                    ) : k.id === 'kontakt' ? (
                                      <p className="pv-kontakt">
                                        {renderPhoneText(tt(k.text).split(' · ')[0] || '')}
                                        {tt(k.text).includes(' · ') ? (
                                          <span className="pv-kontakt__mail">{tt(k.text).split(' · ')[1]}</span>
                                        ) : null}
                                      </p>
                                    ) : (
                                      <p>{renderPhoneText(tt(k.text))}</p>
                                    )
                                  ) : null}
                                  {k.id === 'z3' && gardenCode ? (
                                    <p
                                      className={`pv-step--note${gardenCode.trim() === 'DOPLNIT' ? ' pv-doplnit' : ''}`}
                                    >
                                      {gardenCode}
                                    </p>
                                  ) : null}
                                  {k.body?.length ? (
                                    <ul>
                                      {k.body.map((b, bi) => (
                                        <li key={bi}>{tt(b)}</li>
                                      ))}
                                    </ul>
                                  ) : null}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </>
                    )}
                    </SbalenaSekce>
                  </div>
                  {s.id === 'prijezd-k-domu' ? (
                    <span id="pv-pesky-parkoviste-dum" className="pv-kotva-alias" aria-hidden="true" />
                  ) : null}
                </li>
              );
              return [...insertBefore, sectionLi, ...insertAfter];
            })}
          </ol>
        ) : null}
        {zpravyLokal.some((z) => !z.nova) ? (
          <div className="pv-zpravy-dole">
            <ZpravyOdNas zpravy={zpravyLokal} onPrecteno={prectiZpravuOdNas} lang={lang} jen="prectene" />
          </div>
        ) : null}
          </>
        )}
      </main>
      {velkeFoto ? (
        <button
          type="button"
          className="pv-foto-zvetseni"
          onClick={() => setVelkeFoto(null)}
          aria-label={velkeFoto.alt}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={velkeFoto.src} alt={velkeFoto.alt} />
        </button>
      ) : null}
    </div>
  );
}