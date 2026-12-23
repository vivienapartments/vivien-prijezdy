'use client';

import { useEffect, useState } from 'react';
import { maPiny } from '@/lib/guide-data';
import { t } from '@/lib/i18n';
import {
  casyDrive,
  jeCasDrive,
  optionDrive,
  poznamkaDrive,
  skupinaBezny,
  skupinaDrive,
  skupinaPozdni,
  type TextStavu,
} from '@/lib/okno-pobytu';
import { CAS_PO_23, VYJEZD_CASTKA, priplatekProCas } from '@/lib/priplatek-prijezd';
import * as TX from '@/lib/texts';
import { APT_IDS, type AptId, type GuideLang } from '@/lib/types';
import {
  CAS_PO_20,
  CASY_VYBERU,
  jeCasHosta,
  normalizujSpz,
  pruvodceRozbalen,
  telefonProBranu,
  type ZpusobPrijezdu,
} from '@/lib/vstup-pruvodce';
import { casNeniVolny, skupinaDalsi, skupinaDoporucene } from '@/lib/sluceni-casu-texty';
import * as VT from '@/lib/vstup-texty';
import { zmenaCasuUzavrena } from '@/lib/zmena-casu';

export type VstupHodnoty = {
  cas: string | null;
  zpusob: ZpusobPrijezdu | null;
  telefon: string;
  spz: string;
  pujcene: boolean;
  souhlas: boolean;
};

type Props = {
  lang: GuideLang;
  predano: boolean;
  token: string | null;
  cteni?: boolean;
  hodnoty: VstupHodnoty;
  predvyplneny: string;
  onUlozeno: (next: VstupHodnoty) => void;
  /** Nejdřívější nabízený čas. Výchozí je 11:00. */
  nejdrive?: string;
  stavZadosti?: TextStavu | null;
  /** Pozdější odjezd čeká / potvrzeno. Pod řádkem příjezdu. */
  stavOdjezdu?: TextStavu | null;
  /** V6 bránu nemá. Autem se neptá na telefon ani SPZ. */
  apartman?: string | null;
  /** null = všechny běžné časy. Jinak jen časy, které se ten den nabízejí. */
  casyPrijezdu?: string[] | null;
  /** Od druhého hosta dvě skupiny. null = seznam jako dnes. */
  skupinyCasu?: { doporucene: string[]; dalsi: string[] } | null;
  /** Den příjezdu. Uzávěrka změny času platí jen v tento den. */
  prijezdDen?: string | null;
  /** Uložený čas setkání. Uzávěrka se počítá z něj, ne z čekající žádosti. */
  casUlozeny?: string | null;
};

function sJednotkou(text: string) {
  const casti = text.split(
    /(čtvrt hodiny|až hodinu|\d{1,2}\s*(?:minut\w*|Minuten|minutes|хвилин|分鐘|perc\w*)|\d+\s*Kč|\d{2}:\d{2})/g,
  );
  return casti.map((cast, i) =>
    /\d/.test(cast) || cast === 'čtvrt hodiny' || cast === 'až hodinu' ? (
      <span key={i} className="pv-nedel">
        {cast}
      </span>
    ) : (
      cast
    ),
  );
}

function teloPravidla(text: string) {
  const phone = '+420 604 692 573';
  const at = text.indexOf(phone);
  if (at < 0) return sJednotkou(text);
  const po = text.slice(at + phone.length);
  const tecka = po.startsWith('.') || po.startsWith('。') ? po[0] : '';
  return (
    <>
      {sJednotkou(text.slice(0, at))}
      <a className="pv-phone" href="tel:+420604692573">
        +420&nbsp;604&nbsp;692&nbsp;573
        {tecka}
      </a>
      {sJednotkou(tecka ? po.slice(1) : po)}
    </>
  );
}

function renderPravidlo(raw: string, tucnaPrvni = false) {
  const text = raw.replaceAll('{{VYJEZD}}', String(VYJEZD_CASTKA));
  if (!tucnaPrvni) return teloPravidla(text);
  const konec = text.search(/[.。]/);
  if (konec < 0) return <strong>{teloPravidla(text)}</strong>;
  return (
    <>
      <strong>{teloPravidla(text.slice(0, konec + 1))}</strong>
      {teloPravidla(text.slice(konec + 1))}
    </>
  );
}

function vopUrl(lang: GuideLang): string {
  const p = '/vop';
  if (lang === 'cs') return `https://vivienapartments.cz${p}`;
  if (lang === 'zh-Hant') return `https://vivienapartments.cz/zh${p}`;
  if (lang === 'sv' || lang === 'hu' || lang === 'pt' || lang === 'da' || lang === 'fi') {
    return `https://vivienapartments.cz/en${p}`;
  }
  return `https://vivienapartments.cz/${lang}${p}`;
}

function odkazVop(lang: GuideLang, text: string) {
  return (
    <a href={vopUrl(lang)} target="_blank" rel="noopener noreferrer">
      {text}
    </a>
  );
}

function DlazdiceCasu({
  nadpis,
  casy,
  vybrany,
  disabled,
  popisek,
  onVybrat,
  doporucene = false,
  siroke = false,
}: {
  nadpis: string;
  casy: string[];
  vybrany: string;
  disabled: boolean;
  popisek: (hodina: string) => string;
  onVybrat: (hodina: string) => void;
  doporucene?: boolean;
  siroke?: boolean;
}) {
  if (!casy.length) return null;
  return (
    <div className="pv-vstup__skupina">
      <p className="pv-vstup__skupina-nazev">{nadpis}</p>
      <div className={`pv-vstup__casy${siroke ? ' pv-vstup__casy--siroke' : ''}`}>
        {casy.map((hodina) => (
          <button
            key={hodina}
            type="button"
            className={`pv-vstup__cas${doporucene ? ' pv-vstup__cas--dop' : ''}${vybrany === hodina ? ' pv-vstup__cas--on' : ''}`}
            disabled={disabled}
            onClick={() => onVybrat(hodina)}
          >
            {popisek(hodina)}
          </button>
        ))}
      </div>
    </div>
  );
}

function moznostiSelect(
  lang: GuideLang,
  drive: string[],
  bezne: string[],
) {
  const pozdni = CASY_VYBERU.filter((h) => priplatekProCas(h));
  return (
    <>
      {drive.length ? (
        <optgroup label={skupinaDrive(lang)}>
          {drive.map((hodina) => (
            <option key={hodina} value={hodina}>
              {optionDrive(hodina)}
            </option>
          ))}
        </optgroup>
      ) : null}
      <optgroup label={skupinaBezny(lang)}>
        {bezne.map((hodina) => (
          <option key={hodina} value={hodina}>
            {hodina}
          </option>
        ))}
      </optgroup>
      {pozdni.length ? (
        <optgroup label={skupinaPozdni(lang)}>
          {pozdni.map((hodina) => {
            const kc = priplatekProCas(hodina);
            return (
              <option key={hodina} value={hodina}>
                {kc ? `${hodina} · +${kc} Kč` : hodina}
              </option>
            );
          })}
        </optgroup>
      ) : null}
    </>
  );
}

function dlazdiceCasu(
  lang: GuideLang,
  drive: string[],
  skupiny: { doporucene: string[]; dalsi: string[] },
  vybrany: string,
  disabled: boolean,
  onVybrat: (hodina: string) => void,
) {
  const pozdni = CASY_VYBERU.filter((h) => priplatekProCas(h));
  const tt = (map: Parameters<typeof t>[0]) => t(map, lang);
  return (
    <div className="pv-vstup__vyber" id="cenik-prijezd">
      <DlazdiceCasu
        nadpis={skupinaDrive(lang)}
        casy={drive}
        vybrany={vybrany}
        disabled={disabled}
        popisek={optionDrive}
        onVybrat={onVybrat}
        siroke
      />
      <DlazdiceCasu
        nadpis={tt(skupinaDoporucene)}
        casy={skupiny.doporucene}
        vybrany={vybrany}
        disabled={disabled}
        popisek={(hodina) => hodina}
        onVybrat={onVybrat}
        doporucene
      />
      <DlazdiceCasu
        nadpis={tt(skupinaDalsi)}
        casy={skupiny.dalsi}
        vybrany={vybrany}
        disabled={disabled}
        popisek={(hodina) => hodina}
        onVybrat={onVybrat}
      />
      <DlazdiceCasu
        nadpis={skupinaPozdni(lang)}
        casy={pozdni}
        vybrany={vybrany}
        disabled={disabled}
        popisek={(hodina) => {
          const kc = priplatekProCas(hodina);
          return kc ? `${hodina} · +${kc} Kč` : hodina;
        }}
        onVybrat={onVybrat}
        siroke
      />
    </div>
  );
}

function renderPhoneText(raw: string) {
  const phone = '+420 604 692 573';
  const at = raw.indexOf(phone);
  if (at < 0) return raw;
  const rest = raw.slice(at + phone.length);
  const tecka = rest.startsWith('.') || rest.startsWith('。') ? rest[0] : '';
  return (
    <>
      {raw.slice(0, at)}
      <a className="pv-phone" href="tel:+420604692573">
        +420&nbsp;604&nbsp;692&nbsp;573
        {tecka}
      </a>
      {tecka ? rest.slice(1) : rest}
    </>
  );
}

function Zamek() {
  return (
    <svg className="pv-ikona" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M7 10V7a5 5 0 0 1 10 0v3h1.2A1.8 1.8 0 0 1 20 11.8v8.4A1.8 1.8 0 0 1 18.2 22H5.8A1.8 1.8 0 0 1 4 20.2v-8.4A1.8 1.8 0 0 1 5.8 10H7zm2 0h6V7a3 3 0 0 0-6 0v3z"
      />
    </svg>
  );
}

export function VstupHosta({
  lang,
  predano,
  token,
  cteni = false,
  hodnoty,
  predvyplneny,
  onUlozeno,
  nejdrive = '11:00',
  stavZadosti = null,
  stavOdjezdu = null,
  apartman = null,
  casyPrijezdu = null,
  skupinyCasu = null,
  prijezdDen = null,
  casUlozeny = null,
}: Props) {
  const tt = (map: Parameters<typeof t>[0]) => t(map, lang);
  const ukazPiny = apartman && (APT_IDS as string[]).includes(apartman) ? maPiny(apartman as AptId) : true;
  const [uprava, setUprava] = useState(false);
  const driveSloty = casyDrive(nejdrive);
  const [nabidka, setNabidka] = useState<string[] | null>(casyPrijezdu);
  const [skupiny, setSkupiny] = useState(skupinyCasu);
  const bezne = nabidka ?? CASY_VYBERU.filter((h) => !priplatekProCas(h));
  const vychoziCas =
    hodnoty.cas ||
    (skupiny?.doporucene[0] || (bezne.includes('14:00') ? '14:00' : bezne[0] || '14:00'));
  const [cas, setCas] = useState(vychoziCas);
  const [casObsazeny, setCasObsazeny] = useState(false);
  const [zpusob, setZpusob] = useState<ZpusobPrijezdu | null>(hodnoty.zpusob);
  const [telefon, setTelefon] = useState(hodnoty.telefon || predvyplneny || '');
  const [spz, setSpz] = useState(hodnoty.spz || '');
  const [pujcene, setPujcene] = useState(hodnoty.pujcene);
  const [souhlas, setSouhlas] = useState(hodnoty.souhlas);
  const [pokus, setPokus] = useState(false);
  const [chybaTelefonu, setChybaTelefonu] = useState('');
  const [chybaSpz, setChybaSpz] = useState('');
  const [selhani, setSelhani] = useState(false);
  const [cekam, setCekam] = useState(false);
  const [ted, setTed] = useState(() => new Date());
  const [pozdeZmena, setPozdeZmena] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setTed(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setCas(hodnoty.cas || vychoziCas);
    setZpusob(hodnoty.zpusob);
    setTelefon(hodnoty.telefon || predvyplneny || '');
    setSpz(hodnoty.spz || '');
    setPujcene(hodnoty.pujcene);
    setSouhlas(hodnoty.souhlas);
    setUprava(false);
    setPokus(false);
  }, [hodnoty.cas, hodnoty.zpusob, hodnoty.telefon, hodnoty.spz, hodnoty.pujcene, hodnoty.souhlas, predvyplneny, vychoziCas]);

  const zmenaZavrena =
    pozdeZmena ||
    zmenaCasuUzavrena({ prijezd: prijezdDen, casPrijezdu: casUlozeny, predano }, ted);

  const hotovo =
    pruvodceRozbalen({
      cas: hodnoty.cas,
      zpusob: hodnoty.zpusob,
      telefonBrana: hodnoty.telefon || null,
      spz: hodnoty.spz || null,
      spzPujcene: hodnoty.pujcene,
      souhlas: hodnoty.souhlas,
      apartman,
    }) && (!uprava || zmenaZavrena);

  async function uloz(next: VstupHodnoty) {
    if (cteni) return;
    setSelhani(false);
    if (!token) {
      onUlozeno(next);
      return;
    }
    setCekam(true);
    try {
      const res = await fetch('/api/pruvodce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          akce: 'dokoncit',
          cas: next.cas,
          zpusob: next.zpusob,
          telefon: next.telefon,
          spz: next.spz,
          pujcene: next.pujcene,
          souhlas: next.souhlas,
          jazyk: lang,
        }),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as {
          duvod?: string;
          casyPrijezdu?: string[] | null;
          skupinyCasu?: { doporucene: string[]; dalsi: string[] } | null;
        } | null;
        if (json?.duvod === 'pozde-zmena') {
          setPozdeZmena(true);
          setUprava(false);
          return;
        }
        if (json?.duvod === 'cas-neni-volny') {
          setCasObsazeny(true);
          if (json.casyPrijezdu) {
            setNabidka(json.casyPrijezdu);
            if (!json.casyPrijezdu.includes(cas)) setCas(json.casyPrijezdu[0] || cas);
          }
          if (json.skupinyCasu) {
            setSkupiny(json.skupinyCasu);
            const volna = [...json.skupinyCasu.doporucene, ...json.skupinyCasu.dalsi];
            if (!volna.includes(cas)) setCas(json.skupinyCasu.doporucene[0] || volna[0] || cas);
          }
          return;
        }
        setSelhani(true);
        return;
      }
      setCasObsazeny(false);
      onUlozeno(next);
      window.location.reload();
    } catch {
      setSelhani(true);
    } finally {
      setCekam(false);
    }
  }

  function ulozVse() {
    setPokus(true);
    const chybiCas = !jeCasHosta(cas);
    let telefonUlozeny = '';
    let spzUlozena = '';
    let chybiZpusob = !zpusob;
    setChybaTelefonu('');
    setChybaSpz('');
    if (zpusob === 'auto' && apartman !== 'V6') {
      const tel = telefonProBranu(telefon);
      if (!tel.ok) {
        chybiZpusob = true;
        setChybaTelefonu(tt(VT.vstupChybaTelefon));
      } else {
        telefonUlozeny = tel.ulozeny;
      }
      if (!pujcene) {
        const v = normalizujSpz(spz);
        if (!v.ok) {
          chybiZpusob = true;
          setChybaSpz(tt(VT.vstupChybaSpz));
        } else {
          spzUlozena = v.spz;
        }
      }
    }
    if (chybiCas || chybiZpusob || !souhlas) return;
    void uloz({
      cas,
      zpusob,
      telefon: zpusob === 'auto' ? telefonUlozeny : '',
      spz: zpusob === 'auto' ? spzUlozena : '',
      pujcene: zpusob === 'auto' ? pujcene : false,
      souhlas: true,
    });
  }

  const casText = !hodnoty.cas
    ? ''
    : hodnoty.cas === CAS_PO_20
      ? tt(VT.vstupPo20)
      : hodnoty.cas === CAS_PO_23
        ? tt(VT.vstupPo23)
        : priplatekProCas(hodnoty.cas)
          ? `${hodnoty.cas} · ${tt(VT.vstupPriplatek)} ${priplatekProCas(hodnoty.cas)} Kč`
          : hodnoty.cas;

  const zpusobAPravidla = `${hodnoty.zpusob === 'pesky' ? tt(VT.vstupPeskyKratce) : tt(VT.vstupAutemKratce)} · ${tt(VT.vstupPravidlaOk)}`;
  // Stav žádosti (čas + čeká / potvrzeno) nahradí běžný „Příjezd HH:MM“.
  const radek = sJednotkou(
    stavZadosti?.kratce
      ? `${stavZadosti.kratce} · ${zpusobAPravidla}`
      : `${tt(VT.vstupRadek)} ${casText} · ${zpusobAPravidla}`,
  );

  return (
    <>
      {predano && hodnoty.pujcene ? (
        <p className="pv-vstup__pripominka" lang={lang}>
          {tt(VT.vstupPripominkaSpz)}
        </p>
      ) : null}
      {hotovo ? (
        <div className="pv-vstup pv-vstup--radek" lang={lang}>
          <p>
            {radek}
            {cteni || zmenaZavrena ? null : (
              <>
                {' · '}
                <button type="button" className="pv-vstup__zmenit" onClick={() => setUprava(true)}>
                  {tt(VT.vstupZmenit)}
                </button>
              </>
            )}
          </p>
          {zmenaZavrena && !cteni ? <p className="pv-vstup__stav">{renderPhoneText(tt(VT.vstupZmenaZavrena))}</p> : null}
          {stavZadosti?.veta ? <p className="pv-vstup__stav">{stavZadosti.veta}</p> : null}
          {stavOdjezdu?.kratce ? <p className="pv-vstup__stav">{stavOdjezdu.kratce}</p> : null}
          {stavOdjezdu?.veta ? <p className="pv-vstup__stav">{stavOdjezdu.veta}</p> : null}
        </div>
      ) : (
        <section className="pv-vstup" id="pv-vstup" lang={lang}>
          <h2>{tt(VT.vstupNadpis)}</h2>
          {!predano && hodnoty.pujcene ? <p className="pv-vstup__pripominka">{tt(VT.vstupPripominkaSpz)}</p> : null}
          <p>{tt(VT.vstupUvod)}</p>
          <ol className="pv-vstup__pravidla">
            {VT.vstupPravidla.filter((veta) => ukazPiny || !veta.cs.includes('PIN')).map((veta, i) => (
              <li key={veta.cs}>{renderPravidlo(tt(veta), i === 1 || i === 2)}</li>
            ))}
            <li key="vop">
              {tt(VT.vstupPravidloVop.pred)}{' '}
              {odkazVop(lang, tt(VT.vstupPravidloVop.odkaz))}
              {tt(VT.vstupPravidloVop.po)}
            </li>
          </ol>
          <div className="pv-vstup__pole" id="cas-prijezdu">
            {skupiny ? (
              <>
                <p className="pv-vstup__cas-popisek">{tt(VT.vstupCasPopisek)}</p>
                {dlazdiceCasu(lang, driveSloty, skupiny, cas || vychoziCas, cteni, setCas)}
              </>
            ) : (
              <label>
                {tt(VT.vstupCasPopisek)}
                <select id="cenik-prijezd" value={cas || vychoziCas} onChange={(e) => setCas(e.target.value)} disabled={cteni}>
                  {moznostiSelect(lang, driveSloty, bezne.includes(cas) || !cas ? bezne : [...bezne, cas])}
                </select>
              </label>
            )}
            {jeCasDrive(cas) ? <p className="pv-vstup__stav">{poznamkaDrive(lang)}</p> : null}
            {stavZadosti?.kratce ? <p className="pv-vstup__stav">{stavZadosti.kratce}</p> : null}
            {stavZadosti?.veta ? <p className="pv-vstup__stav">{stavZadosti.veta}</p> : null}
            {pokus && !jeCasHosta(cas) ? <p className="pv-vstup__chyba">{tt(VT.vstupChybiCas)}</p> : null}
            {casObsazeny ? <p className="pv-vstup__chyba">{tt(casNeniVolny)}</p> : null}
          </div>
          <h3>{tt(VT.vstupJak)}</h3>
          {!zpusob ? <p className="pv-vstup__stav">{tt(VT.vstupChybiZpusob)}</p> : null}
          <div className="pv-hub__choices">
            <button
              type="button"
              className={`pv-hub__choice${zpusob === 'pesky' ? ' pv-hub__choice--on' : ''}`}
              onClick={() => {
                const y = typeof window !== 'undefined' ? window.scrollY : 0;
                setZpusob('pesky');
                setChybaTelefonu('');
                setChybaSpz('');
                requestAnimationFrame(() => {
                  requestAnimationFrame(() => {
                    try {
                      window.scrollTo(0, y);
                    } catch {
                      /* scroll */
                    }
                  });
                });
              }}
              disabled={cteni}
            >
              <span className="pv-hub__choice-title">{tt(VT.vstupPesky)}</span>
            </button>
            <button
              type="button"
              className={`pv-hub__choice${zpusob === 'auto' ? ' pv-hub__choice--on' : ''}`}
              onClick={() => {
                const y = typeof window !== 'undefined' ? window.scrollY : 0;
                setZpusob('auto');
                requestAnimationFrame(() => {
                  requestAnimationFrame(() => {
                    try {
                      window.scrollTo(0, y);
                    } catch {
                      /* scroll */
                    }
                  });
                });
              }}
              disabled={cteni}
            >
              <span className="pv-hub__choice-title">{tt(VT.vstupAutem)}</span>
            </button>
          </div>
          {zpusob === 'auto' && apartman !== 'V6' ? (
            <div className="pv-vstup__auto">
              <div className="pv-vstup__varovani">
                <h3>{tt(VT.vstupBranaNadpis)}</h3>
                <p>{tt(VT.vstupBranaText)}</p>
              </div>
              <label>
                {tt(VT.vstupTelefon)}
                <input type="tel" autoComplete="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} disabled={cteni} />
              </label>
              {chybaTelefonu ? (
                <p className="pv-vstup__chyba">
                  {chybaTelefonu} <span className="pv-phone">+420&nbsp;777&nbsp;123&nbsp;456</span>. {tt(VT.vstupChybaTelefonKonec)}
                </p>
              ) : null}
              <label>
                {tt(VT.vstupSpz)}
                <input value={spz} onChange={(e) => setSpz(e.target.value)} disabled={cteni || pujcene} />
              </label>
              {chybaSpz ? <p className="pv-vstup__chyba">{chybaSpz}</p> : null}
              <label className="pv-vstup__check">
                <input type="checkbox" checked={pujcene} onChange={(e) => setPujcene(e.target.checked)} disabled={cteni} />
                <span>{tt(VT.vstupPujcene)}</span>
              </label>
            </div>
          ) : null}
          {pokus && !zpusob ? <p className="pv-vstup__chyba">{tt(VT.vstupChybiZpusob)}</p> : null}
          <label className="pv-vstup__souhlas">
            <input type="checkbox" checked={souhlas} onChange={(e) => setSouhlas(e.target.checked)} disabled={cteni} />
            <span>
              {tt(VT.vstupSouhlasCasti.pred)}{' '}
              {odkazVop(lang, tt(VT.vstupSouhlasCasti.odkaz))}{' '}
              {tt(VT.vstupSouhlasCasti.po)}
            </span>
          </label>
          {pokus && !souhlas ? <p className="pv-vstup__chyba">{tt(VT.vstupChybiPravidla)}</p> : null}
          {cteni ? null : (
            <button type="button" className="pv-vstup__ulozit" disabled={cekam} onClick={ulozVse}>
              {tt(ukazPiny ? VT.vstupUlozitPiny : VT.vstupUlozit)}
            </button>
          )}
          <ul className="pv-vstup__zamky">
            {[
              VT.vstupZamekCesta,
              ukazPiny ? VT.vstupZamekParkovani : VT.vstupZamekParkovaniBezBrany,
              VT.vstupZamekWifi,
            ].map((veta) => (
              <li key={veta.cs}>
                <Zamek />
                <span>{tt(veta)}</span>
              </li>
            ))}
          </ul>
          <p className="pv-vstup__vitej">
            <strong>{tt(VT.vstupViteji)}</strong>
          </p>
        </section>
      )}
      {selhani ? (
        <div className="pv-vstup__selhani" lang={lang}>
          <p>{renderPhoneText(tt(VT.vstupChybaUlozeni))}</p>
          <div className="pv-vstup__akce">
            <a className="pv-vstup__ulozit" href="sms:+420604692573">
              {tt(TX.casPrijezduSms)}
            </a>
            <a className="pv-vstup__ulozit" href="https://wa.me/420604692573" target="_blank" rel="noopener noreferrer">
              {tt(TX.casPrijezduWhatsapp)}
            </a>
          </div>
        </div>
      ) : null}
    </>
  );
}
