'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

type Meta = {
  cenyNahrano: string | null;
  obsazenostNahrano: string | null;
  cenyZapnuto: boolean;
  zdrojCen: string;
  posledniRezervace: string | null;
};

type IcalInfo = {
  nacteno: string | null;
  noci90: number;
};

type IbeAutoInfo = {
  nacteno: string | null;
  nactenoCeny: number;
  zmeneno: number;
  nove: number;
  chyba: string | null;
};

type DenApt = {
  id: string;
  nazev: string;
  obsazeno: boolean;
  bezPrijezdu: boolean;
  cena: number | null;
  volno: boolean;
  noci: number;
  volnoOd: string | null;
  volnoDo: string | null;
  volnoAspon: boolean;
};

type DenDetail = {
  ymd: string;
  plno: boolean;
  bezApt: number;
  volnych: number;
  apty: DenApt[];
};

type Mesic = {
  mesic: string;
  od: number | null;
  do: number | null;
  plnych: number;
  dni: number;
};

type DenRadku = {
  ymd: string;
  plno: boolean;
  cenaOd: number | null;
};

type IbeNahled = {
  nacteno: number;
  dnu: number;
  bezCeny: number;
  zmeneno: number;
  nove: number;
  stejne: number;
  ukazy: { ymd: string; apt: string; pred: number | null; po: number }[];
};

function formatCas(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('cs-CZ', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'Europe/Prague',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function nazevMesice(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  return new Intl.DateTimeFormat('cs-CZ', { month: 'long', year: 'numeric' }).format(
    new Date(y, m - 1, 1),
  );
}

function weekdayMon0(d: Date): number {
  return (d.getDay() + 6) % 7;
}

function ymdDnesLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function ymdPlusDnu(ymd: string, dnu: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + dnu);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function zdrojCenPopis(zdroj: string | undefined): string {
  if (zdroj === 'bh-api') return 'IBE';
  if (zdroj === 'xlsx') return 'xlsx';
  return zdroj || '';
}

function formatDenCs(ymd: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd;
  try {
    return new Intl.DateTimeFormat('cs-CZ', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/Prague',
    }).format(new Date(`${ymd}T12:00:00`));
  } catch {
    return ymd;
  }
}

/** Krátké datum 5. 12. (bez roku, když je stejný rok jako od). */
function formatDenKratce(ymd: string, rokStejne?: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd;
  const d = Number(ymd.slice(8, 10));
  const m = Number(ymd.slice(5, 7));
  const y = Number(ymd.slice(0, 4));
  const stejne =
    rokStejne && /^\d{4}-\d{2}-\d{2}$/.test(rokStejne) && rokStejne.slice(0, 4) === ymd.slice(0, 4);
  return stejne ? `${d}. ${m}.` : `${d}. ${m}. ${y}`;
}

function textVolnoOdDo(a: DenApt): string {
  if (a.obsazeno || !a.volnoOd || !a.volnoDo || a.noci <= 0) return 'Obsazeno';
  const od = formatDenKratce(a.volnoOd, a.volnoDo);
  const doText = formatDenKratce(a.volnoDo, a.volnoOd);
  const noci =
    a.noci === 1 ? '1 noc' : a.noci >= 2 && a.noci <= 4 ? `${a.noci} noci` : `${a.noci} nocí`;
  if (a.volnoAspon) return `Volno aspoň ${od} – ${doText} (${noci}+)`;
  return `Volno ${od} – ${doText} (${noci})`;
}

const DNY_HLAV = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];

export function KalendarPrehled() {
  const [otevreno, setOtevreno] = useState(false);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [ical, setIcal] = useState<IcalInfo | null>(null);
  const [ibeAuto, setIbeAuto] = useState<IbeAutoInfo | null>(null);
  const [mesice, setMesice] = useState<Mesic[]>([]);
  const [stari, setStari] = useState(false);
  const [hlaska, setHlaska] = useState<string | null>(null);
  const [cekam, setCekam] = useState(false);
  const [vybranyMesic, setVybranyMesic] = useState<string | null>(null);
  const [dnyMesice, setDnyMesice] = useState<DenRadku[]>([]);
  const [cekamMesic, setCekamMesic] = useState(false);
  const [nactenoKdy, setNactenoKdy] = useState<string | null>(null);
  const [ibeOd, setIbeOd] = useState(() => ymdDnesLocal());
  const [ibeDo, setIbeDo] = useState(() => ymdPlusDnu(ymdDnesLocal(), 31));
  const [ibeNahled, setIbeNahled] = useState<IbeNahled | null>(null);
  const [cekamIbe, setCekamIbe] = useState(false);
  const [denDetail, setDenDetail] = useState<DenDetail | null>(null);
  const [cekamDen, setCekamDen] = useState(false);

  const nacti = useCallback(async () => {
    const res = await fetch('/api/prehled/kalendar', { cache: 'no-store' });
    const json = (await res.json()) as {
      ok?: boolean;
      meta?: Meta;
      mesice?: Mesic[];
      stariObsazenost?: boolean;
      ical?: IcalInfo;
      ibeAuto?: IbeAutoInfo;
      error?: string;
    };
    if (!json.ok) {
      setHlaska(json.error || 'Kalendář se nenačetl.');
      return;
    }
    setMeta(json.meta || null);
    setIcal(json.ical || null);
    setIbeAuto(json.ibeAuto || null);
    setMesice(json.mesice || []);
    setStari(Boolean(json.stariObsazenost));
    setNactenoKdy(new Date().toISOString());
  }, []);

  useEffect(() => {
    if (!otevreno) return;
    void nacti();
  }, [otevreno, nacti]);

  async function nacistIcalTed() {
    setCekam(true);
    setHlaska(null);
    try {
      const res = await fetch('/api/prehled/kalendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ icalNacist: true }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        ical?: IcalInfo;
        error?: string;
      };
      if (!json.ok) setHlaska(json.error || 'iCal se nenačetl.');
      else {
        setIcal(json.ical || null);
        setHlaska('iCal načten.');
        await nacti();
      }
    } finally {
      setCekam(false);
    }
  }

  async function prepniCeny(zap: boolean) {
    setCekam(true);
    setHlaska(null);
    try {
      const res = await fetch('/api/prehled/kalendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cenyZapnuto: zap }),
      });
      const json = (await res.json()) as { ok?: boolean; meta?: Meta; error?: string };
      if (!json.ok) setHlaska(json.error || 'Neuloženo.');
      else {
        setMeta(json.meta || null);
        setHlaska(zap ? 'Ceny v poptávce zapnuté.' : 'Ceny v poptávce vypnuté.');
      }
    } finally {
      setCekam(false);
    }
  }

  async function nahraj(file: File) {
    setCekam(true);
    setHlaska(null);
    setIbeNahled(null);
    try {
      const fd = new FormData();
      fd.set('soubor', file);
      const res = await fetch('/api/prehled/kalendar', { method: 'POST', body: fd });
      const json = (await res.json()) as { ok?: boolean; druh?: string; error?: string };
      if (!json.ok) setHlaska(json.error || 'Nahrání selhalo.');
      else {
        setHlaska(json.druh === 'ceny' ? 'Ceny nahrané.' : 'Obsazenost z xlsx nahraná.');
        await nacti();
        if (vybranyMesic) await nactiDny(vybranyMesic);
      }
    } finally {
      setCekam(false);
    }
  }

  function platneIbeDatumy(): string | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ibeOd) || !/^\d{4}-\d{2}-\d{2}$/.test(ibeDo)) {
      return 'Zadejte platné datum Od a Do (rrrr-mm-dd).';
    }
    if (ibeOd < '2000-01-01' || ibeDo < '2000-01-01') {
      return 'Datum Od je špatně. Zvolte znovu Od a Do.';
    }
    if (ibeDo < ibeOd) return 'Datum Do musí být po datu Od.';
    return null;
  }

  async function nactiIbeNahled() {
    const spatne = platneIbeDatumy();
    if (spatne) {
      setHlaska(spatne);
      return;
    }
    setCekamIbe(true);
    setHlaska('Načítám ceny z IBE. U měsíce to může trvat i půl minuty…');
    setIbeNahled(null);
    try {
      const res = await fetch('/api/prehled/kalendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ibeCeny: { od: ibeOd, do: ibeDo, ulozit: false } }),
      });
      const json = (await res.json()) as IbeNahled & { ok?: boolean; error?: string };
      if (!json.ok) {
        setHlaska(
          json.error === 'Nepřihlášen.'
            ? 'Nepřihlášen. Obnovte stránku a zkuste znovu.'
            : json.error || 'Ceny z IBE se nenačetly.',
        );
        return;
      }
      setIbeNahled({
        nacteno: json.nacteno,
        dnu: json.dnu,
        bezCeny: json.bezCeny,
        zmeneno: json.zmeneno,
        nove: json.nove,
        stejne: json.stejne,
        ukazy: json.ukazy || [],
      });
      setHlaska(
        `Hotovo. Náhled: ${json.nacteno} cen za ${json.dnu} dní` +
          (json.zmeneno || json.nove
            ? ` · ${json.nove} nových, ${json.zmeneno} změn. Teprve Uložit je zapíše.`
            : ' · beze změny proti uloženým. Teprve Uložit je zapíše.'),
      );
    } catch {
      setHlaska('Načtení z IBE selhalo (síť nebo timeout). Zkuste kratší rozmezí.');
    } finally {
      setCekamIbe(false);
    }
  }

  async function ulozIbeCeny() {
    const spatne = platneIbeDatumy();
    if (spatne) {
      setHlaska(spatne);
      return;
    }
    setCekamIbe(true);
    setHlaska('Ukládám ceny z IBE…');
    try {
      const res = await fetch('/api/prehled/kalendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ibeCeny: { od: ibeOd, do: ibeDo, ulozit: true } }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        meta?: Meta;
        nacteno?: number;
        nove?: number;
        zmeneno?: number;
        error?: string;
      };
      if (!json.ok) {
        setHlaska(json.error || 'Uložení cen z IBE selhalo.');
        return;
      }
      setMeta(json.meta || null);
      setIbeNahled(null);
      setHlaska(
        `Uloženo. ${json.nacteno ?? 0} cen z IBE je v kalendáři poptávky.` +
          (json.nove || json.zmeneno
            ? ` Nové ${json.nove ?? 0}, změny ${json.zmeneno ?? 0}.`
            : ''),
      );
      await nacti();
      if (vybranyMesic) await nactiDny(vybranyMesic);
    } catch {
      setHlaska('Uložení selhalo (síť nebo timeout). Zkuste kratší rozmezí.');
    } finally {
      setCekamIbe(false);
    }
  }

  async function nactiDny(mesic: string) {
    setCekamMesic(true);
    try {
      const res = await fetch(`/api/prehled/kalendar?mesic=${encodeURIComponent(mesic)}`, {
        cache: 'no-store',
      });
      const json = (await res.json()) as {
        ok?: boolean;
        dny?: DenRadku[];
        error?: string;
      };
      if (!json.ok) {
        setHlaska(json.error || 'Dny se nenačetly.');
        setDnyMesice([]);
        return;
      }
      setDnyMesice(json.dny || []);
    } finally {
      setCekamMesic(false);
    }
  }

  async function otevriMesic(mesic: string) {
    if (vybranyMesic === mesic) {
      setVybranyMesic(null);
      setDnyMesice([]);
      return;
    }
    setVybranyMesic(mesic);
    await nactiDny(mesic);
  }

  async function otevriDen(ymd: string) {
    setCekamDen(true);
    setHlaska(null);
    try {
      const res = await fetch(`/api/prehled/kalendar?den=${encodeURIComponent(ymd)}`, {
        cache: 'no-store',
      });
      const json = (await res.json()) as {
        ok?: boolean;
        den?: DenDetail;
        error?: string;
      };
      if (!json.ok || !json.den) {
        setHlaska(json.error || 'Den se nenačetl.');
        return;
      }
      setDenDetail(json.den);
    } catch {
      setHlaska('Den se nenačetl (síť).');
    } finally {
      setCekamDen(false);
    }
  }

  const bunky = useMemo(() => {
    if (!vybranyMesic) {
      return [] as ({ ymd: string; day: number; plno: boolean; cenaOd: number | null } | null)[];
    }
    const [y, m] = vybranyMesic.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const pad = weekdayMon0(first);
    const daysInMonth = new Date(y, m, 0).getDate();
    const mapa = new Map(dnyMesice.map((d) => [d.ymd, d]));
    const cells: ({ ymd: string; day: number; plno: boolean; cenaOd: number | null } | null)[] = [];
    for (let i = 0; i < pad; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const mm = String(m).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      const ymd = `${y}-${mm}-${dd}`;
      const info = mapa.get(ymd);
      cells.push({
        ymd,
        day,
        plno: Boolean(info?.plno),
        cenaOd: info?.cenaOd ?? null,
      });
    }
    return cells;
  }, [vybranyMesic, dnyMesice]);

  function mrizkaDnu() {
    if (cekamMesic) return <p className="ph-kalendar__meta">Načítám dny…</p>;
    return (
      <div className="ph-kalendar__dny">
        {DNY_HLAV.map((d) => (
          <span key={d} className="ph-kalendar__den-nazev">
            {d}
          </span>
        ))}
        {bunky.map((c, i) =>
          c ? (
            <button
              key={c.ymd}
              type="button"
              className={`ph-kalendar__den${c.plno ? ' is-plno' : ''}${
                denDetail?.ymd === c.ymd ? ' is-vybrany' : ''
              }`}
              title={
                c.plno
                  ? 'Plno · klikněte pro detail'
                  : c.cenaOd != null
                    ? `Od ${c.cenaOd} Kč · klikněte pro volné apartmány`
                    : 'Klikněte pro volné apartmány'
              }
              disabled={cekamDen}
              onClick={() => void otevriDen(c.ymd)}
            >
              <span className={c.plno ? 'is-skrt' : undefined}>{c.day}</span>
              {!c.plno && c.cenaOd != null ? <small>{c.cenaOd}</small> : null}
            </button>
          ) : (
            <span key={`e-${i}`} className="ph-kalendar__den is-empty" />
          ),
        )}
      </div>
    );
  }

  return (
    <section className={`ph-kalendar${otevreno ? ' is-open' : ''}`}>
      <button
        type="button"
        className="ph-kalendar__hlavicka"
        aria-expanded={otevreno}
        onClick={() => setOtevreno((v) => !v)}
      >
        <span>Kalendář</span>
        <span className="ph-kalendar__sipka" aria-hidden="true">
          {otevreno ? '▴' : '▾'}
        </span>
      </button>

      {otevreno ? (
        <div className="ph-kalendar__telo">
          {hlaska ? <p className="ph-kalendar__hlaska">{hlaska}</p> : null}

          {mesice.length ? (
            <div className="ph-kalendar__tabulka">
              <table>
                <thead>
                  <tr>
                    <th align="left">Měsíc</th>
                    <th align="right">Cena od</th>
                    <th align="right">Cena do</th>
                    <th align="right">Plných dnů</th>
                  </tr>
                </thead>
                <tbody>
                  {mesice.map((m) => {
                    const on = vybranyMesic === m.mesic;
                    return (
                      <FragmentMesic
                        key={m.mesic}
                        mesic={m}
                        on={on}
                        onKlep={() => void otevriMesic(m.mesic)}
                        dny={on ? mrizkaDnu() : null}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="ph-kalendar__prazdno">
              Zatím žádná data. Obsazenost z iCal a rezervací běží i bez cen. Ceny načtěte z IBE
              nebo nahrajte xlsx. Kliknutím na den uvidíte volné apartmány.
            </p>
          )}

          <div className="ph-kalendar__pata">
            <p className="ph-kalendar__meta">
              Aktuální k {formatCas(nactenoKdy)} · obsazenost z iCal + rezervací živě
              {meta?.cenyNahrano
                ? ` · ceny z ${formatCas(meta.cenyNahrano)}${
                    meta.zdrojCen ? ` (${zdrojCenPopis(meta.zdrojCen)})` : ''
                  }`
                : ''}
            </p>
            <p className="ph-kalendar__meta">
              iCal Better Hotel: poslední načtení {formatCas(ical?.nacteno || null)},{' '}
              {ical?.noci90 ?? 0} obsazených nocí v příštích 90 dnech
            </p>
            <button
              type="button"
              className="ph-btn"
              disabled={cekam}
              onClick={() => void nacistIcalTed()}
            >
              Načíst teď
            </button>
            {stari ? (
              <p className="ph-kalendar__varovani">
                Stará tabulka obsazenosti z xlsx (nad 3 dny). Platí iCal a rezervace z průvodce.
              </p>
            ) : null}
            {hlaska ? <p className="ph-kalendar__hlaska">{hlaska}</p> : null}

            <div className="ph-kalendar__ibe">
              <p className="ph-kalendar__meta">
                Ceny z veřejné rezervace (IBE). Ukládáme stejnou cenu, jakou vrátí Better Hotel.
                Automat je stahuje 3× denně (7:00, 14:00 a 21:00) na 90 dní dopředu. Ručně nejdřív
                náhled, pak uložení.
              </p>
              <p className="ph-kalendar__meta">
                Poslední automat:{' '}
                {ibeAuto?.nacteno
                  ? `${formatCas(ibeAuto.nacteno)} · ${ibeAuto.nactenoCeny} cen` +
                    (ibeAuto.zmeneno || ibeAuto.nove
                      ? ` · změna ${ibeAuto.zmeneno}, nových ${ibeAuto.nove}`
                      : '')
                  : 'ještě neproběhl'}
                {ibeAuto?.chyba ? ` · chyba: ${ibeAuto.chyba}` : ''}
              </p>
              <div className="ph-kalendar__ibe-radky">
                <label className="ph-kalendar__ibe-pole">
                  Od
                  <input
                    type="date"
                    value={ibeOd}
                    disabled={cekamIbe}
                    onChange={(e) => setIbeOd(e.target.value)}
                  />
                </label>
                <label className="ph-kalendar__ibe-pole">
                  Do
                  <input
                    type="date"
                    value={ibeDo}
                    disabled={cekamIbe}
                    onChange={(e) => setIbeDo(e.target.value)}
                  />
                </label>
              </div>
              <div className="ph-kalendar__ibe-akce">
                <button
                  type="button"
                  className="ph-btn"
                  disabled={cekamIbe || cekam}
                  onClick={() => void nactiIbeNahled()}
                >
                  {cekamIbe ? 'Načítám z IBE…' : 'Načíst ceny z IBE'}
                </button>
                {ibeNahled ? (
                  <button
                    type="button"
                    className="ph-btn"
                    disabled={cekamIbe || cekam || ibeNahled.nacteno === 0}
                    onClick={() => void ulozIbeCeny()}
                  >
                    Uložit do kalendáře
                  </button>
                ) : null}
              </div>
              {ibeNahled ? (
                <div className="ph-kalendar__ibe-nahled">
                  <p className="ph-kalendar__meta">
                    Náhled: {ibeNahled.nacteno} cen · {ibeNahled.nove} nových ·{' '}
                    {ibeNahled.zmeneno} změn · {ibeNahled.stejne} stejných
                    {ibeNahled.bezCeny ? ` · ${ibeNahled.bezCeny} bez nabídky IBE` : ''}
                  </p>
                  {ibeNahled.ukazy.length ? (
                    <ul className="ph-kalendar__ibe-ukazy">
                      {ibeNahled.ukazy.slice(0, 16).map((u) => (
                        <li key={`${u.ymd}-${u.apt}`}>
                          {u.ymd} {u.apt}:{' '}
                          {u.pred == null
                            ? `nově ${u.po}`
                            : u.pred === u.po
                              ? `${u.po} (stejné)`
                              : `${u.pred} → ${u.po}`}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="ph-kalendar__meta">V rozmezí žádná změna proti uloženým cenám.</p>
                  )}
                </div>
              ) : null}
            </div>

            <label className="ph-btn ph-kalendar__nahrat">
              Nahrát xlsx
              <input
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                hidden
                disabled={cekam || cekamIbe}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void nahraj(f);
                  e.target.value = '';
                }}
              />
            </label>
            <label className="ph-kalendar__check">
              <input
                type="checkbox"
                checked={meta?.cenyZapnuto !== false}
                disabled={cekam || !meta}
                onChange={(e) => void prepniCeny(e.target.checked)}
              />
              Zobrazovat ceny v poptávce
            </label>
          </div>
        </div>
      ) : null}

      {denDetail ? (
        <div
          className="ph-karta-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Volné apartmány ${denDetail.ymd}`}
          onClick={() => setDenDetail(null)}
        >
          <div
            className="ph-okno ph-okno--karta ph-okno--karta-overlay ph-kalendar__den-okno"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="ph-kalendar__den-okno-nadpis">{formatDenCs(denDetail.ymd)}</p>
            <p className="ph-okno__stav">
              {denDetail.plno
                ? 'Plno (všechny apartmány obsazené).'
                : `Volných ${denDetail.volnych} z ${denDetail.apty.length}`}
              {denDetail.bezApt > 0
                ? ` · ještě ${denDetail.bezApt} rezervace bez přiřazeného apartmánu`
                : ''}
            </p>
            <ul className="ph-kalendar__den-apty">
              {denDetail.apty.map((a) => (
                <li
                  key={a.id}
                  className={`ph-kalendar__den-apt${a.volno ? ' is-volno' : ' is-obsazeno'}`}
                >
                  <span className="ph-kalendar__den-apt-kod">{a.id}</span>
                  <span className="ph-kalendar__den-apt-nazev">{a.nazev}</span>
                  <span className="ph-kalendar__den-apt-stav">
                    {a.obsazeno
                      ? 'Obsazeno'
                      : a.bezPrijezdu
                        ? `${textVolnoOdDo(a)} · bez příjezdu`
                        : textVolnoOdDo(a)}
                  </span>
                  <span className="ph-kalendar__den-apt-cena">
                    {a.cena != null ? `${a.cena} Kč` : '—'}
                  </span>
                </li>
              ))}
            </ul>
            <div className="ph-okno__akce">
              <button type="button" className="ph-btn" onClick={() => setDenDetail(null)}>
                Zavřít
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function FragmentMesic({
  mesic,
  on,
  onKlep,
  dny,
}: {
  mesic: Mesic;
  on: boolean;
  onKlep: () => void;
  dny: ReactNode;
}) {
  return (
    <>
      <tr className={on ? 'is-on' : undefined}>
        <td>
          <button
            type="button"
            className="ph-kalendar__mesic-btn"
            aria-expanded={on}
            onClick={onKlep}
          >
            {nazevMesice(mesic.mesic)}
            <span aria-hidden="true">{on ? ' ▴' : ' ▾'}</span>
          </button>
        </td>
        <td align="right">{mesic.od ?? '—'}</td>
        <td align="right">{mesic.do ?? '—'}</td>
        <td align="right">
          {mesic.plnych} / {mesic.dni}
        </td>
      </tr>
      {dny ? (
        <tr className="ph-kalendar__dny-radek">
          <td colSpan={4}>
            <div className="ph-kalendar__dny-box">{dny}</div>
          </td>
        </tr>
      ) : null}
    </>
  );
}
