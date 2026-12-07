'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FirmaZaznam } from '@/lib/firmy';
import { textProClauda, stavTextuFirmy, cekaNaTextOdClauda } from '@/lib/firmy-email-navrh';
import { DOHODY_MAILU } from '@/lib/firmy-vyhody';

type Nahled = {
  pocet: number;
  hovoru: number;
  nove: number;
  doplnene: number;
  bezeZmeny: number;
  polozky: { ref: string; nazev: string; stav: string; doplni: string[]; ponecha: string[] }[];
};

type EmailNahled = { predmet: string; text: string; html: string };

const VYSLEDKY = [
  { id: '', label: 'Zatím nevoláno' },
  { id: 'nedovolano', label: 'Nedovoláno' },
  { id: 'mozna', label: 'Možná' },
  { id: 'zajem', label: 'Zájem' },
  { id: 'rezervace', label: 'Rezervace' },
  { id: 'ne', label: 'Ne' },
];

function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function stitky(f: FirmaZaznam): string[] {
  const out: string[] = [];
  const v = f.hovor?.vysledek || '';
  const nazev = VYSLEDKY.find((x) => x.id === v)?.label || 'Zatím nevoláno';
  out.push(v ? nazev : 'Zatím nevoláno');
  if (f.hovor?.souhlas) out.push('✓ souhlas');
  if (f.cekaSchvaleni) out.push('čeká na schválení');
  if (f.karta?.odkaz && f.karta.tajnyKlic && !f.karta.smazano) {
    out.push(f.karta.pozastaveno ? 'Karta pozastavena' : 'Karta založena');
  }
  if (f.karta?.odeslano?.kdy) {
    const den = f.karta.odeslano.kdy.slice(0, 10).split('-').reverse().join('.');
    out.push(`E-mail odeslán (${den})`);
  }
  const text = stavTextuFirmy(f);
  if (text === 'navrh') out.push('od Clauda připraven');
  else if (text === 'chybi') out.push('text chybí');
  else out.push(`odesláno ${f.karta?.odeslano?.kdy?.slice(0, 10).split('-').reverse().join('.') || ''}`);
  return out;
}

function popisekTextu(f: FirmaZaznam): string {
  const text = stavTextuFirmy(f);
  if (text === 'odeslano') {
    const den = f.karta?.odeslano?.kdy?.slice(0, 10).split('-').reverse().join('.') || '';
    return `odesláno ${den}`.trim();
  }
  if (text === 'navrh') return 'od Clauda připraven';
  return 'chybí';
}

function maKartu(f: FirmaZaznam): boolean {
  return Boolean(f.karta?.odkaz && f.karta.tajnyKlic && !f.karta.smazano);
}

function procNe(f: FirmaZaznam): string | null {
  if (!f.hovor?.souhlas) return 'chybí souhlas z hovoru';
  if (!f.email.trim()) return 'Chybí e-mail.';
  if (!f.hovorRekli.trim() || !f.hovorSlibujeme.trim()) return 'doplňte text z hovoru';
  return null;
}

function ukazkova(cast: Partial<FirmaZaznam>): FirmaZaznam {
  return {
    ref: 'U-1',
    vlna: 1,
    poradi: 1,
    typ: 'obj',
    nazev: 'Ukázka',
    kontaktOsoba: 'Jan Novák',
    telefon: '+420 777 000 111',
    telefon2: '',
    email: 'ukazka@firma.cz',
    misto: 'České Budějovice',
    ico: '',
    potencial: '',
    kdoByJezdil: '',
    segment: '',
    kodDoporuceni: '',
    email_sablona: 'B',
    email_osloveni: 'pane Nováku',
    email_firma: '',
    email_nabidka: '',
    coONichVime: '',
    hovorRekli: '',
    hovorSlibujeme: '',
    cekaSchvaleni: false,
    pozvankaKlic: '',
    zdroje: [],
    hovor: { datum: '', vysledek: 'zajem', souhlas: false, krok: '', termin: '', skym: '', poznamky: '' },
    karta: null,
    rucni: {},
    ...cast,
  };
}

export function FirmyClient({ ukazka = '' }: { ukazka?: string }) {
  const [firmy, setFirmy] = useState<FirmaZaznam[]>([]);
  const [hlaska, setHlaska] = useState<string | null>(null);
  const [cekam, setCekam] = useState(false);
  const [q, setQ] = useState('');
  const [vlna, setVlna] = useState('');
  const [typ, setTyp] = useState('');
  const [stav, setStav] = useState('');
  const [jenSouhlas, setJenSouhlas] = useState(false);
  const [jenKarta, setJenKarta] = useState(false);
  const [jenText, setJenText] = useState(false);
  const [verze, setVerze] = useState<'7' | '6'>('7');
  const [blok, setBlok] = useState('');
  const [detail, setDetail] = useState<FirmaZaznam | null>(null);
  const [nahled, setNahled] = useState<Nahled | null>(null);
  const [cekajici, setCekajici] = useState<unknown[] | 'soubor' | null>(null);
  const [email, setEmail] = useState<EmailNahled | null>(null);
  const [emailPro, setEmailPro] = useState<FirmaZaznam | null>(null);

  const nacti = useCallback(async () => {
    const res = await fetch('/api/prehled/firmy', { cache: 'no-store' });
    const json = (await res.json()) as { ok?: boolean; firmy?: FirmaZaznam[]; chyba?: string };
    if (!json.ok) {
      setHlaska(json.chyba || 'Tabulku se nepodařilo načíst.');
      return;
    }
    setFirmy(json.firmy || []);
  }, []);

  useEffect(() => {
    if (ukazka === 'detail') {
      setDetail(
        ukazkova({
          ref: 'N-01',
          nazev: 'NORTH MED',
          email_osloveni: 'pane Leszko',
          hovor: { datum: '', vysledek: 'zajem', souhlas: true, krok: '', termin: '', skym: '', poznamky: '' },
          hovorRekli:
            'Říkal jste, že vás čeká cesta do Budějovic a ještě nevíte, jestli s přespáním.',
          hovorSlibujeme: 'Kdyby vaši technici jezdili častěji, rádi jim budeme držet stejný apartmán.',
        }),
      );
      return;
    }
    if (ukazka === 'radky') {
      setFirmy([
        ukazkova({ ref: 'U-1', nazev: 'Bez souhlasu', hovor: { datum: '', vysledek: 'zajem', souhlas: false, krok: '', termin: '', skym: '', poznamky: '' } }),
        ukazkova({
          ref: 'U-2',
          nazev: 'Souhlas, bez textu',
          hovor: { datum: '', vysledek: 'zajem', souhlas: true, krok: '', termin: '', skym: '', poznamky: '' },
        }),
        ukazkova({
          ref: 'U-3',
          nazev: 'Připraveno k odeslání',
          hovor: { datum: '', vysledek: 'zajem', souhlas: true, krok: '', termin: '', skym: '', poznamky: '' },
          hovorRekli: 'Říkal jste, že přijedete.',
          hovorSlibujeme: 'Držíme vám apartmán, když bude volný.',
        }),
      ]);
      return;
    }
    void nacti();
  }, [nacti, ukazka]);

  const vlny = useMemo(() => {
    const s = new Set<string>();
    for (const f of firmy) if (f.vlna != null) s.add(String(f.vlna));
    return [...s];
  }, [firmy]);

  const viditelne = useMemo(() => {
    const h = fold(q.trim());
    return firmy.filter((f) => {
      if (vlna && String(f.vlna ?? '') !== vlna) return false;
      if (typ && f.typ !== typ) return false;
      const v = f.hovor?.vysledek || '';
      if (stav === 'nevolano' && v) return false;
      if (stav && stav !== 'nevolano' && v !== stav) return false;
      if (jenSouhlas && !f.hovor?.souhlas) return false;
      if (jenKarta && !maKartu(f)) return false;
      if (jenText && !cekaNaTextOdClauda(f)) return false;
      if (!h) return true;
      return fold(`${f.nazev} ${f.kontaktOsoba} ${f.email}`).includes(h);
    });
  }, [firmy, q, vlna, typ, stav, jenSouhlas, jenKarta, jenText]);

  async function posli(body: Record<string, unknown>) {
    setCekam(true);
    setHlaska(null);
    try {
      const res = await fetch('/api/prehled/firmy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        chyba?: string;
        firma?: FirmaZaznam;
        hlaska?: string;
        pozastaveno?: boolean;
      };
      if (!json.ok) {
        setHlaska(json.chyba || 'Nepovedlo se.');
        return json;
      }
      if (json.firma) {
        setFirmy((list) => list.map((f) => (f.ref === json.firma!.ref ? json.firma! : f)));
        setDetail((d) => (d && d.ref === json.firma!.ref ? json.firma! : d));
      }
      if (json.hlaska) setHlaska(json.hlaska);
      return json;
    } finally {
      setCekam(false);
    }
  }

  async function otevriImport(firmyRaw: unknown[] | 'soubor') {
    setCekam(true);
    setHlaska(null);
    try {
      const body =
        firmyRaw === 'soubor'
          ? { akce: 'import-nahled', zeSouboru: true }
          : { akce: 'import-nahled', firmy: firmyRaw };
      const res = await fetch('/api/prehled/firmy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as Nahled & { ok?: boolean; chyba?: string };
      if (!json.ok) {
        setHlaska(json.chyba || 'Import se nepodařilo přečíst.');
        return;
      }
      setCekajici(firmyRaw);
      setNahled(json);
    } finally {
      setCekam(false);
    }
  }

  async function potvrdImport() {
    if (!cekajici) return;
    setCekam(true);
    try {
      const body =
        cekajici === 'soubor'
          ? { akce: 'import-zapsat', zeSouboru: true }
          : { akce: 'import-zapsat', firmy: cekajici };
      const res = await fetch('/api/prehled/firmy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        chyba?: string;
        nove?: number;
        doplnene?: number;
        bezeZmeny?: number;
        pocet?: number;
      };
      if (!json.ok) {
        setHlaska(json.chyba || 'Zápis se nepovedl.');
        return;
      }
      setNahled(null);
      setCekajici(null);
      setHlaska(
        `Zapsáno. Nové ${json.nove ?? 0}, doplněné ${json.doplnene ?? 0}, beze změny ${json.bezeZmeny ?? 0}. V tabulce je ${json.pocet ?? 0} firem.`,
      );
      await nacti();
    } finally {
      setCekam(false);
    }
  }

  function zmen(klic: keyof FirmaZaznam | 'vysledek' | 'souhlas' | 'datum' | 'krok' | 'termin' | 'skym' | 'poznamky', hodnota: string | boolean) {
    setDetail((d) => {
      if (!d) return d;
      if (klic === 'vysledek' || klic === 'datum' || klic === 'krok' || klic === 'termin' || klic === 'skym' || klic === 'poznamky' || klic === 'souhlas') {
        const hovor = d.hovor || {
          datum: '',
          vysledek: '',
          souhlas: false,
          krok: '',
          termin: '',
          skym: '',
          poznamky: '',
        };
        return { ...d, hovor: { ...hovor, [klic]: hodnota } };
      }
      return { ...d, [klic]: hodnota };
    });
  }

  async function ulozDetail() {
    if (!detail) return;
    const json = await posli({
      akce: 'ulozit',
      ref: detail.ref,
      pole: {
        nazev: detail.nazev,
        kontaktOsoba: detail.kontaktOsoba,
        telefon: detail.telefon,
        telefon2: detail.telefon2,
        email: detail.email,
        misto: detail.misto,
        ico: detail.ico,
        potencial: detail.potencial,
        kdoByJezdil: detail.kdoByJezdil,
        segment: detail.segment,
        kodDoporuceni: detail.kodDoporuceni,
        email_osloveni: detail.email_osloveni,
        hovorRekli: detail.hovorRekli,
        hovorSlibujeme: detail.hovorSlibujeme,
        email_firma: detail.email_firma,
        email_nabidka: detail.email_nabidka,
        coONichVime: detail.coONichVime,
        typ: detail.typ,
        vysledek: detail.hovor?.vysledek || '',
        souhlas: Boolean(detail.hovor?.souhlas),
        datum: detail.hovor?.datum || '',
        krok: detail.hovor?.krok || '',
        termin: detail.hovor?.termin || '',
        skym: detail.hovor?.skym || '',
        poznamky: detail.hovor?.poznamky || '',
        dohody: detail.dohody || [],
        emailNavrh: detail.emailNavrh || null,
      },
    });
    if (json?.ok) setHlaska('Uloženo do tabulky.');
  }

  async function otevriEmail(f: FirmaZaznam) {
    setEmailPro(f);
    setCekam(true);
    setHlaska(null);
    try {
      const res = await fetch('/api/prehled/firmy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ akce: 'email-nahled', ref: f.ref, verze }),
      });
      const json = (await res.json()) as EmailNahled & { ok?: boolean; chyba?: string };
      if (!json.ok) {
        setHlaska(json.chyba || 'E-mail nejde připravit.');
        return;
      }
      setEmail({ predmet: json.predmet, text: json.text, html: json.html });
    } finally {
      setCekam(false);
    }
  }

  return (
    <main className="ph" lang="cs" style={{ padding: '1rem', maxWidth: 720, margin: '0 auto' }}>
      <p>
        <Link href="/prehled" style={{ color: '#c9a84c' }}>
          ← Zpět do přehledu
        </Link>
      </p>
      <h1 style={{ color: '#c9a84c', fontFamily: 'Georgia, serif', fontWeight: 500 }}>Firmy</h1>
      <p style={{ color: '#b7aa98', textAlign: 'justify', hyphens: 'auto' }}>
        Společná tabulka. Z řádku založíte kartu VIVIEN Club a odkaz se zapíše sem. E-mail jde až po souhlasu z hovoru.
      </p>
      {hlaska ? <p style={{ color: '#c9a84c' }}>{hlaska}</p> : null}

      <div className="ph-firma-akce">
        <button type="button" className="ph-btn" disabled={cekam} onClick={() => void otevriImport('soubor')}>
          Import firem (JSON)
        </button>
        <label className="ph-btn" style={{ display: 'inline-flex', alignItems: 'center' }}>
          Jiný soubor
          <input
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                try {
                  const raw = JSON.parse(String(reader.result || '')) as { firmy?: unknown[] } | unknown[];
                  const list = Array.isArray(raw) ? raw : raw.firmy;
                  if (!Array.isArray(list)) {
                    setHlaska('V souboru chybí seznam firem.');
                    return;
                  }
                  void otevriImport(list);
                } catch {
                  setHlaska('Soubor není platný JSON.');
                }
              };
              reader.readAsText(file);
            }}
          />
        </label>
        <button
          type="button"
          className="ph-btn"
          onClick={() => {
            window.location.href = '/api/prehled/firmy?export=1';
          }}
        >
          Export firem (JSON)
        </button>
      </div>

      {nahled ? (
        <section className="ph-firma-karta">
          <p>
            V souboru je {nahled.pocet} firem, z toho {nahled.hovoru} s hovorem. Nové {nahled.nove}, k doplnění{' '}
            {nahled.doplnene}, beze změny {nahled.bezeZmeny}.
          </p>
          <ul>
            {nahled.polozky
              .filter((p) => p.stav !== 'beze-zmeny' || p.ponecha.length)
              .slice(0, 12)
              .map((p) => (
                <li key={p.ref}>
                  {p.nazev}: {p.stav === 'nova' ? 'nová' : p.doplni.join(', ') || 'beze změny'}
                  {p.ponecha.length ? ` (ruční ponecháno: ${p.ponecha.join(', ')})` : ''}
                </li>
              ))}
          </ul>
          <div className="ph-firma-akce">
            <button type="button" className="ph-btn" disabled={cekam} onClick={() => void potvrdImport()}>
              Zapsat do tabulky
            </button>
            <button
              type="button"
              className="ph-btn"
              onClick={() => {
                setNahled(null);
                setCekajici(null);
              }}
            >
              Zrušit
            </button>
          </div>
        </section>
      ) : null}

      {!detail ? (
      <>
      <div className="ph-firma-pole">
        <span>Hledat název, osobu nebo e-mail</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="ph-firma-akce">
        <select value={vlna} onChange={(e) => setVlna(e.target.value)} aria-label="Vlna">
          <option value="">Všechny vlny</option>
          {vlny.map((v) => (
            <option key={v} value={v}>
              Vlna {v}
            </option>
          ))}
        </select>
        <select value={typ} onChange={(e) => setTyp(e.target.value)} aria-label="Typ">
          <option value="">Všechny typy</option>
          <option value="obj">Objednatel</option>
          <option value="dop">Doporučitel</option>
          <option value="host">Přímý host</option>
        </select>
        <select value={stav} onChange={(e) => setStav(e.target.value)} aria-label="Stav hovoru">
          <option value="">Stav hovoru</option>
          <option value="nevolano">Zatím nevoláno</option>
          {VYSLEDKY.filter((x) => x.id).map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
            </option>
          ))}
        </select>
      </div>
      <p className="ph-firma-check">
        <input id="firmy-souhlas" type="checkbox" checked={jenSouhlas} onChange={(e) => setJenSouhlas(e.target.checked)} />
        <label htmlFor="firmy-souhlas">se souhlasem</label>
      </p>
      <p className="ph-firma-check">
        <input id="firmy-karta" type="checkbox" checked={jenKarta} onChange={(e) => setJenKarta(e.target.checked)} />
        <label htmlFor="firmy-karta">má kartu</label>
      </p>
      <p className="ph-firma-check">
        <input id="firmy-text" type="checkbox" checked={jenText} onChange={(e) => setJenText(e.target.checked)} />
        <label htmlFor="firmy-text">čeká na text od Clauda</label>
      </p>
      <p className="ph-firma-check">
        <button type="button" className="ph-btn" onClick={() => setVerze(verze === '7' ? '6' : '7')}>
          Mail {verze === '7' ? 'v7' : 'v6'}
        </button>
        <button
          type="button"
          className="ph-btn"
          disabled={cekam}
          onClick={() => void posli({ akce: 'konektor-odhlasit' })}
        >
          Odhlásit konektor
        </button>
      </p>
      <p style={{ color: '#b7aa98' }}>
        Vidíte {viditelne.length} z {firmy.length}.
      </p>

      {viditelne.map((f) => (
        <article key={f.ref} className="ph-firma-karta">
          <strong>{f.nazev}</strong>
          <div>Text: {popisekTextu(f)}</div>
          <div style={{ color: '#b7aa98' }}>
            {f.kontaktOsoba} · <span className="ph-firma-tel">{f.telefon || 'bez telefonu'}</span>
          </div>
          <div className="ph-firma-stitky">
            {stitky(f).map((s) => (
              <span key={s} className="ph-firma-stitek">
                {s}
              </span>
            ))}
          </div>
          <div className="ph-firma-akce">
            <button type="button" className="ph-btn" onClick={() => setDetail(f)}>
              Detail
            </button>
            {maKartu(f) ? (
              <a className="ph-btn" href={`/klub?k=${encodeURIComponent(f.karta!.tajnyKlic)}`} target="_blank" rel="noreferrer">
                Prohlédnout
              </a>
            ) : (
              <button type="button" className="ph-btn" disabled={cekam} onClick={() => void posli({ akce: 'zalozit', ref: f.ref })}>
                Založit kartu
              </button>
            )}
            <button
              type="button"
              className="ph-btn"
              disabled={cekam || Boolean(procNe(f))}
              title={procNe(f) || 'Otevře e-mail'}
              onClick={() => void otevriEmail(f)}
            >
              Odeslat e-mail
            </button>
          </div>
          {procNe(f) ? <p style={{ color: '#c4554c', margin: '0.35rem 0 0' }}>{procNe(f)}</p> : null}
        </article>
      ))}
      </>
      ) : null}

      {detail ? (
        <section className="ph-firma-karta" style={{ marginTop: '1rem' }}>
          <h2 style={{ color: '#c9a84c', fontFamily: 'Georgia, serif', fontWeight: 500 }}>{detail.nazev}</h2>
          <Pole label="Název" value={detail.nazev} onChange={(v) => zmen('nazev', v)} />
          <Pole label="Kontaktní osoba" value={detail.kontaktOsoba} onChange={(v) => zmen('kontaktOsoba', v)} />
          <Pole label="Telefon" value={detail.telefon} onChange={(v) => zmen('telefon', v)} />
          <Pole label="Druhý telefon" value={detail.telefon2} onChange={(v) => zmen('telefon2', v)} />
          <Pole label="E-mail" value={detail.email} onChange={(v) => zmen('email', v)} />
          <Pole label="Místo" value={detail.misto} onChange={(v) => zmen('misto', v)} />
          <Pole label="IČO" value={detail.ico} onChange={(v) => zmen('ico', v)} />
          <Pole label="Oslovení" value={detail.email_osloveni} onChange={(v) => zmen('email_osloveni', v)} />
          <label className="ph-firma-pole">
            Co o nich víme
            <textarea rows={3} value={detail.coONichVime} onChange={(e) => zmen('coONichVime', e.target.value)} />
          </label>
          <Pole label="Kód doporučení" value={detail.kodDoporuceni} onChange={(v) => zmen('kodDoporuceni', v)} />
          <label className="ph-firma-pole">
            Výsledek hovoru
            <select value={detail.hovor?.vysledek || ''} onChange={(e) => zmen('vysledek', e.target.value)}>
              {VYSLEDKY.map((x) => (
                <option key={x.id || 'prazdne'} value={x.id}>
                  {x.label}
                </option>
              ))}
            </select>
          </label>
          <p className="ph-firma-check">
            <input
              id="firma-souhlas-detail"
              type="checkbox"
              checked={Boolean(detail.hovor?.souhlas)}
              onChange={(e) => zmen('souhlas', e.target.checked)}
            />
            <label htmlFor="firma-souhlas-detail">Souhlas z hovoru</label>
          </p>
          <label className="ph-firma-pole">
            Poznámky z hovoru
            <textarea rows={3} value={detail.hovor?.poznamky || ''} onChange={(e) => zmen('poznamky', e.target.value)} />
          </label>
          <label className="ph-firma-pole">
            Co řekli oni
            <textarea rows={4} value={detail.hovorRekli} onChange={(e) => zmen('hovorRekli', e.target.value)} />
          </label>
          <label className="ph-firma-pole">
            Co jim slibujeme
            <textarea rows={4} value={detail.hovorSlibujeme} onChange={(e) => zmen('hovorSlibujeme', e.target.value)} />
          </label>
          {detail.typ !== 'dop' ? (
            <fieldset className="ph-firma-pole">
              <legend>Dohody v mailu</legend>
              {DOHODY_MAILU.map((d) => (
                <label key={d.id} className="ph-firma-check">
                  <input
                    type="checkbox"
                    checked={(detail.dohody || []).includes(d.id)}
                    onChange={(e) => {
                      const ted = new Set(detail.dohody || []);
                      if (e.target.checked) ted.add(d.id);
                      else ted.delete(d.id);
                      setDetail({ ...detail, dohody: [...ted] });
                    }}
                  />
                  {d.nazev}
                </label>
              ))}
            </fieldset>
          ) : null}
          <div className="ph-firma-akce">
            <button
              type="button"
              className="ph-btn"
              onClick={() => void navigator.clipboard.writeText(textProClauda(detail))}
            >
              Kopírovat pro Clauda
            </button>
          </div>
          <label className="ph-firma-pole">
            Vložit text od Clauda
            <textarea rows={8} value={blok} onChange={(e) => setBlok(e.target.value)} />
          </label>
          <button
            type="button"
            className="ph-btn"
            disabled={cekam || !blok.trim()}
            onClick={() =>
              void posli({ akce: 'email-vlozit', ref: detail.ref, blok }).then((json) => {
                if (json?.ok && json.firma) {
                  setDetail(json.firma as FirmaZaznam);
                  setBlok('');
                  setHlaska('Text od Clauda je uložený.');
                }
              })
            }
          >
            Uložit text od Clauda
          </button>
          {detail.karta?.odkaz ? (
            <p>
              Odkaz karty: <span style={{ wordBreak: 'break-all' }}>{detail.karta.odkaz}</span>
            </p>
          ) : null}
          <div className="ph-firma-akce">
            <button type="button" className="ph-btn" disabled={cekam} onClick={() => void ulozDetail()}>
              Uložit
            </button>
            {maKartu(detail) ? (
              <a className="ph-btn" href={`/klub?k=${encodeURIComponent(detail.karta!.tajnyKlic)}`} target="_blank" rel="noreferrer">
                Prohlédnout
              </a>
            ) : (
              <button type="button" className="ph-btn" disabled={cekam} onClick={() => void posli({ akce: 'zalozit', ref: detail.ref })}>
                Založit kartu
              </button>
            )}
            <button
              type="button"
              className="ph-btn"
              disabled={cekam || Boolean(procNe(detail))}
              title={procNe(detail) || 'Otevře e-mail'}
              onClick={() => void otevriEmail(detail)}
            >
              Odeslat e-mail
            </button>
            {maKartu(detail) ? (
              <button
                type="button"
                className="ph-btn"
                disabled={cekam}
                onClick={() => {
                  if (window.confirm('Smazat kartu této firmy? Firma v tabulce zůstane.')) {
                    void posli({ akce: 'smazat', ref: detail.ref });
                  }
                }}
              >
                Smazat kartu
              </button>
            ) : null}
            <button type="button" className="ph-btn" onClick={() => setDetail(null)}>
              Zavřít
            </button>
          </div>
        </section>
      ) : null}

      {email && emailPro ? (
        <div style={{ position: 'fixed', inset: 0, zIndex: 30, overflow: 'auto', background: 'rgba(0,0,0,0.72)', padding: '0.8rem' }}>
        <section className="ph-firma-karta" style={{ maxWidth: 720, margin: '0 auto' }}>
          <h2 style={{ color: '#c9a84c', fontFamily: 'Georgia, serif', fontWeight: 500 }}>{email.predmet}</h2>
          <label className="ph-firma-pole">
            Text e-mailu
            <textarea rows={12} value={email.text} onChange={(e) => setEmail({ ...email, text: e.target.value })} />
          </label>
          <iframe title="Náhled e-mailu" srcDoc={email.html} style={{ width: '100%', height: 420, border: 0, background: '#0d0b0a' }} />
          <div className="ph-firma-akce">
            <button
              type="button"
              className="ph-btn"
              disabled={cekam}
              onClick={() =>
                void posli({ akce: 'odeslat', ref: emailPro.ref, text: email.text, verze }).then((json) => {
                  if (json?.ok) {
                    setEmail(null);
                    setEmailPro(null);
                  }
                })
              }
            >
              Odeslat
            </button>
            <button
              type="button"
              className="ph-btn"
              onClick={() => {
                setEmail(null);
                setEmailPro(null);
              }}
            >
              Zavřít
            </button>
          </div>
        </section>
        </div>
      ) : null}
    </main>
  );
}

function Pole({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="ph-firma-pole">
      {label}
      <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
