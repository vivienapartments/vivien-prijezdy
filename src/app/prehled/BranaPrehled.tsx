'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  apartmanPozice,
  denKonce,
  denPraha,
  jeVolna,
  jmenoNaPozici,
  konecZOdjezdu,
  prazdnaBrana,
  stavParkovani,
  textKonce,
  type BranaSlot,
  type NahledBrany,
} from '@/lib/brana';
import { sediHledaniBrany } from '@/lib/brana-hledani';
import { aptRecord } from '@/lib/guide-data';
import type { PrehledRadek } from '@/lib/prehled';
import { textTelefonu } from '@/lib/telefon';
import type { AptId } from '@/lib/types';

function formatSpz(text: string): string {
  const ciste = text.replace(/\s+/g, '').toUpperCase();
  if (ciste.length > 4) return `${ciste.slice(0, -4)} ${ciste.slice(-4)}`;
  return ciste;
}

/** Posun YYYY-MM-DD o dny (kalendářní, bez časové zóny). */
function denPosun(ymd: string, dny: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + dny));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function staniApartmanu(apartman: string | null): number | null {
  if (!apartman || !/^V[1-5]$/.test(apartman)) return null;
  try {
    return aptRecord(apartman as AptId).stani;
  } catch {
    return null;
  }
}

type AktualniSpzRadek = {
  rezervace: string;
  jmeno: string;
  apartman: string;
  stani: number | null;
  /** Text SPZ hosta (nebo „půjčené“ / „bez SPZ“). */
  spz: string;
  telefon: string;
  pozice: number | null;
  konec: string | null;
};

function textSpzHosta(row: PrehledRadek): string {
  if (row.spzPujcene) return 'půjčené';
  const s = (row.spz || '').trim();
  return s || 'bez SPZ';
}

function stejnyTelefon(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return textTelefonu(a) === textTelefonu(b);
}

function radekSpzZHosta(
  row: PrehledRadek,
  slot: BranaSlot | null,
): AktualniSpzRadek {
  return {
    rezervace: row.rezervace,
    jmeno: row.jmeno || row.rezervace,
    apartman: row.apartman || (slot ? apartmanPozice(slot.pozice) : null) || '—',
    stani: staniApartmanu(row.apartman),
    spz: textSpzHosta(row),
    telefon: (slot?.telefon || row.telefonBrana || '').trim(),
    pozice: slot?.pozice ?? null,
    konec: slot?.konec ?? null,
  };
}

function seradSpzRadky(out: AktualniSpzRadek[]): AktualniSpzRadek[] {
  return out.sort((a, b) => {
    if (a.pozice == null && b.pozice == null) return a.jmeno.localeCompare(b.jmeno, 'cs');
    if (a.pozice == null) return 1;
    if (b.pozice == null) return -1;
    return a.pozice - b.pozice;
  });
}

/**
 * Hosté s Brána OK, co teď bydlí nebo mají aktivní pozici.
 * SPZ bere z karty hosta (ne z pozice brány).
 */
function aktualniBranaOk(sloty: BranaSlot[], radky: PrehledRadek[], now: Date): AktualniSpzRadek[] {
  const dnesDen = denPraha(now);
  const out: AktualniSpzRadek[] = [];
  const uz = new Set<string>();

  for (const row of radky) {
    if (!row.branaRegistrovano) continue;
    if (row.stav === 'zruseno') continue;
    const bydli =
      Boolean(row.prijezd && row.odjezd) && row.prijezd! <= dnesDen && dnesDen < row.odjezd!;
    const slotyHosta = sloty.filter(
      (s) =>
        !jeVolna(s, now) &&
        (s.rezervace === row.rezervace || stejnyTelefon(s.telefon, row.telefonBrana)),
    );
    if (!bydli && !slotyHosta.length) continue;

    if (slotyHosta.length) {
      for (const slot of slotyHosta) {
        const klic = `${row.rezervace}:${slot.pozice}`;
        if (uz.has(klic)) continue;
        uz.add(klic);
        out.push(radekSpzZHosta(row, slot));
      }
    } else {
      const klic = `${row.rezervace}:0`;
      if (uz.has(klic)) continue;
      uz.add(klic);
      out.push(radekSpzZHosta(row, null));
    }
  }

  return seradSpzRadky(out);
}

/**
 * Hosté se SPZ na kartě (i bez Brána OK): teď bydlí, přijedou do 7 dnů, nebo mají aktivní pozici.
 * Pro hledání u parkoviště, když auto stojí u brány.
 */
function hosteSeSpzProHledani(sloty: BranaSlot[], radky: PrehledRadek[], now: Date): AktualniSpzRadek[] {
  const dnesDen = denPraha(now);
  const hranice = denPosun(dnesDen, 7);
  const out: AktualniSpzRadek[] = [];
  const uz = new Set<string>();

  for (const row of radky) {
    if (row.stav === 'zruseno') continue;
    const maSpz = Boolean((row.spz || '').trim()) || row.spzPujcene;
    if (!maSpz) continue;
    const bydli =
      Boolean(row.prijezd && row.odjezd) && row.prijezd! <= dnesDen && dnesDen < row.odjezd!;
    const brzy =
      Boolean(row.prijezd) &&
      row.prijezd! >= dnesDen &&
      row.prijezd! <= hranice &&
      (!row.odjezd || dnesDen < row.odjezd);
    const slotyHosta = sloty.filter(
      (s) =>
        !jeVolna(s, now) &&
        (s.rezervace === row.rezervace || stejnyTelefon(s.telefon, row.telefonBrana)),
    );
    if (!bydli && !brzy && !slotyHosta.length) continue;

    if (slotyHosta.length) {
      for (const slot of slotyHosta) {
        const klic = `${row.rezervace}:${slot.pozice}`;
        if (uz.has(klic)) continue;
        uz.add(klic);
        out.push(radekSpzZHosta(row, slot));
      }
    } else {
      const klic = `${row.rezervace}:0`;
      if (uz.has(klic)) continue;
      uz.add(klic);
      out.push(radekSpzZHosta(row, null));
    }
  }

  return seradSpzRadky(out);
}

type RadkaProps = {
  row: PrehledRadek;
  sloty: BranaSlot[];
  pripravena: boolean;
  potvrzena: boolean;
  ukazka: boolean;
  cekam: boolean;
  /** Zvýšení z dlaždice Autem spustí náhled SMS do brány. */
  vyzvaRegistrace?: number;
  onSloty: (sloty: BranaSlot[]) => void;
  onHlaska: (text: string) => void;
  /** Po potvrzení brány (i v ukázce) ať dlaždice přepne na Brána OK. */
  onBranaHotovo?: () => void;
  onTelefonBrana?: (telefon: string) => void;
  deti: (dil: ParkovaniDil) => ReactNode;
};

export type ParkovaniDil = {
  radek: ReactNode;
  registrace: ReactNode | null;
  odpoved: ReactNode | null;
  /** Panel hned pod dlaždicí Autem: potvrzení zápisu + SMS + odpověď brány. */
  panelBrany: ReactNode | null;
  detail: ReactNode;
};

function hostZ(row: PrehledRadek) {
  return {
    rezervace: row.rezervace,
    apartman: row.apartman,
    prijezd: row.prijezd,
    odjezd: row.odjezd,
    zpusob: row.zpusobPrijezdu,
    telefonBrana: row.telefonBrana,
    branaRegistrovano: row.branaRegistrovano,
    zruseno: row.stav === 'zruseno',
  };
}

export function ParkovaniRadek({
  row,
  sloty,
  pripravena,
  potvrzena,
  ukazka,
  cekam,
  vyzvaRegistrace = 0,
  onSloty,
  onHlaska,
  onBranaHotovo,
  onTelefonBrana,
  deti,
}: RadkaProps) {
  const [sms, setSms] = useState('');
  const [druhe, setDruhe] = useState('');
  const [cisloBrany, setCisloBrany] = useState(row.telefonBrana || '');
  const [chybaCisla, setChybaCisla] = useState('');
  const [dotaz, setDotaz] = useState(false);
  const [nahled, setNahled] = useState<NahledBrany | null>(null);
  const [nahledDruhe, setNahledDruhe] = useState<string | undefined>(undefined);
  const [nahledZParkovani, setNahledZParkovani] = useState(false);
  const [odpoved, setOdpoved] = useState('');
  const [chybaOdpovedi, setChybaOdpovedi] = useState('');
  const [chybaDruhe, setChybaDruhe] = useState('');
  const [ukazkaCeka, setUkazkaCeka] = useState(false);
  const [ukazkaHotovo, setUkazkaHotovo] = useState(false);
  const [porovnavam, setPorovnavam] = useState(false);
  const stav = stavParkovani(hostZ(row), sloty, new Date());
  const minulaVyzva = useRef(0);

  async function zavolej(akce: string, extra?: { druhe?: string; odpoved?: string }) {
    if (ukazka) {
      onHlaska('V ukázce se SMS do brány neotevře.');
      return null;
    }
    onHlaska('');
    const res = await fetch('/api/prehled/brana', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        akce,
        rezervace: row.rezervace,
        pozice: nahled?.pozice ?? stav.pozice ?? undefined,
        druhe: extra?.druhe,
        odpoved: extra?.odpoved,
      }),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      odkaz?: string;
      text?: string;
      sloty?: BranaSlot[];
      nahled?: NahledBrany;
    } | null;
    if (!res.ok || !json?.ok) {
      const hlaska = json?.error || 'Bránu se nepodařilo připravit.';
      if (akce === 'odpoved') setChybaOdpovedi(hlaska);
      else if (extra?.druhe) setChybaDruhe(hlaska);
      else onHlaska(hlaska);
      return null;
    }
    if (json.sloty) onSloty(json.sloty);
    return json;
  }

  async function ukazNahled(druh: 'zapis' | 'zneplatnit', extra?: { druhe?: string; telefon?: string }) {
    setChybaOdpovedi('');
    setChybaDruhe('');
    setUkazkaCeka(false);
    if (ukazka) {
      const pozice = stav.pozice ?? (row.apartman === 'V1' ? 150 : row.apartman === 'V2' ? 154 : row.apartman === 'V3' ? 158 : row.apartman === 'V4' ? 162 : 166);
      setNahled({
        druh: druh === 'zneplatnit' ? 'zneplatnit' : 'zapis',
        pozice,
        telefon: textTelefonu(extra?.druhe || extra?.telefon || cisloBrany || row.telefonBrana || '') || 'telefon hosta',
        konec: textKonce(konecZOdjezdu(row.odjezd)),
        staryTelefon: null,
        staryKonec: null,
      });
      setNahledDruhe(extra?.druhe);
      setNahledZParkovani(Boolean(extra?.druhe || extra?.telefon));
      return;
    }
    const json = await zavolej(druh === 'zneplatnit' ? 'nahled-zneplatnit' : 'nahled', extra);
    if (json?.nahled) {
      setNahled(json.nahled);
      setNahledDruhe(extra?.druhe);
      setNahledZParkovani(Boolean(extra?.druhe || extra?.telefon));
      if (extra?.druhe) {
        requestAnimationFrame(() => {
          document.getElementById(`druhe-nahled-${row.rezervace}`)?.scrollIntoView({ block: 'nearest' });
        });
      }
    }
  }

  useEffect(() => {
    if (!vyzvaRegistrace || vyzvaRegistrace === minulaVyzva.current) return;
    minulaVyzva.current = vyzvaRegistrace;
    if (
      ukazka ||
      stav.akce === 'registrovat' ||
      stav.akce === 'upravit' ||
      stav.akce === 'brzy' ||
      stav.akce === 'potvrdit'
    ) {
      void ukazNahled('zapis');
    } else {
      onHlaska('Teď bránu zapsat nejde. Zkontrolujte telefon, SPZ a volné stání.');
    }
    // Jen při nové výzvě z dlaždice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vyzvaRegistrace]);

  async function otevriSms(extra?: { druhe?: string }) {
    if (ukazka) {
      setNahled(null);
      setUkazkaCeka(true);
      onHlaska('V ukázce se SMS neotevře. Po odeslání sem vložte odpověď brány.');
      return;
    }
    const json = await zavolej(nahled?.druh === 'zneplatnit' ? 'zneplatnit' : 'sms', extra);
    if (json?.odkaz) {
      setSms(json.text || '');
      setNahled(null);
      setNahledDruhe(undefined);
      window.location.href = json.odkaz;
      if (extra?.druhe) onHlaska('SMS se otevřela. Pošlete ji. Sama neodejde.');
    }
  }

  async function kopirovat() {
    if (!sms) return;
    try {
      await navigator.clipboard.writeText(sms);
      onHlaska('SMS je ve schránce. Heslo je jen v ní.');
    } catch {
      onHlaska('SMS se nepodařilo zkopírovat.');
    }
  }

  const smsAkce = stav.akce === 'registrovat' || stav.akce === 'upravit' || stav.akce === 'brzy';
  const muzeZneplatnit = stav.ton === 'zelena' && stav.pozice != null && stav.akce === 'nic';
  const nahledZapis = nahled && nahled.druh !== 'zneplatnit' ? nahled : null;
  const nahledPryc = nahled && nahled.druh === 'zneplatnit' ? nahled : null;

  function nahledBox(ukaz: NahledBrany) {
    return (
      <div className="ph-parkovani__dotaz">
        {ukaz.druh === 'zneplatnit' ? (
          <p>
            Pozice {ukaz.pozice}: v bráně nastavíme konec na teď, {ukaz.konec}.
          </p>
        ) : (
          <p>
            Pozice {ukaz.pozice}: zapíšeme <span className="ph-tel">{ukaz.telefon}</span> do {ukaz.konec}.
            {ukaz.staryTelefon ? (
              <>
                {' '}
                Teď tam je <span className="ph-tel">{ukaz.staryTelefon}</span> do {ukaz.staryKonec}.
              </>
            ) : null}
          </p>
        )}
        <div className="ph-nova-rada">
          <button
            type="button"
            onClick={() => {
              setNahled(null);
              setNahledZParkovani(false);
            }}
          >
            Zrušit
          </button>
          <button
            type="button"
            className="ph-nova-zprava"
            disabled={cekam}
            onClick={() => void otevriSms(nahledDruhe ? { druhe: nahledDruhe } : undefined)}
          >
            Otevřít SMS do brány
          </button>
        </div>
      </div>
    );
  }

  const registrace = stav.tlacitko && stav.akce !== 'potvrdit' && !ukazkaHotovo ? (
    <div className="ph-parkovani-akce">
      <button
        type="button"
        disabled={cekam || stav.neaktivni || (smsAkce && !ukazka && (!potvrzena || !pripravena))}
        onClick={() => void ukazNahled('zapis')}
      >
        {stav.tlacitko}
      </button>
      {smsAkce && !potvrzena && !ukazka ? (
        <div className="ph-parkovani__poznamka">Nejdřív dole potvrďte, že stav brány souhlasí.</div>
      ) : null}
      {smsAkce && potvrzena && !pripravena && !ukazka ? (
        <div className="ph-parkovani__poznamka">Chybí heslo nebo číslo brány.</div>
      ) : null}
    </div>
  ) : null;

  const cekaOdpoved = stav.akce === 'potvrdit' || ukazkaCeka;
  const odpovedPole = cekaOdpoved && !ukazkaHotovo ? (
    <div className="ph-parkovani__dotaz">
      <p>Po odeslání SMS vložte odpověď z brány. Když sedí, stání zezelená.</p>
      <label className="ph-parkovani__druhe">
        Odpověď brány
        <span>
          <input
            value={odpoved}
            onChange={(e) => setOdpoved(e.target.value)}
            autoComplete="off"
            placeholder="vložit kopii odpovědi"
          />
          <button
            type="button"
            disabled={cekam || porovnavam || !odpoved.trim()}
            onClick={() => {
              if (ukazka) {
                setUkazkaCeka(false);
                setUkazkaHotovo(true);
                setOdpoved('');
                onHlaska('V ukázce je brána potvrzená.');
                onBranaHotovo?.();
                return;
              }
              setPorovnavam(true);
              setChybaOdpovedi('');
              void zavolej('odpoved', { odpoved })
                .then((json) => {
                  if (json) {
                    setOdpoved('');
                    onBranaHotovo?.();
                  }
                })
                .finally(() => setPorovnavam(false));
            }}
          >
            {porovnavam ? 'Potvrzuji…' : 'Porovnat'}
          </button>
        </span>
        {chybaOdpovedi ? <span className="ph-parkovani__chyba">{chybaOdpovedi}</span> : null}
      </label>
      <button type="button" disabled={cekam || porovnavam} onClick={() => void ukazNahled('zapis')}>
        Poslat zprávu znovu
      </button>
      <button
        type="button"
        className="ph-predano"
        disabled={cekam}
        onClick={() => {
          if (ukazka) {
            setUkazkaCeka(false);
            setUkazkaHotovo(true);
            onHlaska('V ukázce je brána potvrzená.');
            onBranaHotovo?.();
            return;
          }
          void zavolej('potvrdit').then((json) => {
            if (json) onBranaHotovo?.();
          });
        }}
      >
        Brána potvrdila (bez kontroly)
      </button>
    </div>
  ) : null;

  const panelBrany = ukazkaHotovo ? (
    <div className="ph-nova-panel ph-nova-panel--brana">
      <h3>Brána</h3>
      <p className="ph-nova-panel__stupen">Zapsáno · stání je připravené</p>
    </div>
  ) : (nahledZapis && !nahledDruhe) || cekaOdpoved || (stav.tlacitko && stav.akce !== 'potvrdit') ? (
    <div className="ph-nova-panel ph-nova-panel--brana" id={`brana-${row.rezervace}`}>
      <h3>Registrace do brány</h3>
      {nahledZapis && !nahledDruhe && !nahledZParkovani ? (
        <>
          <p className="ph-nova-panel__stupen">Nejdřív zkontrolujte pozici a číslo, pak otevřete SMS.</p>
          {nahledBox(nahledZapis)}
        </>
      ) : null}
      {odpovedPole}
      {!nahledZapis && !cekaOdpoved && stav.tlacitko ? (
        <>
          <button
            type="button"
            disabled={cekam || stav.neaktivni || (smsAkce && !ukazka && (!potvrzena || !pripravena))}
            onClick={() => void ukazNahled('zapis')}
          >
            {stav.tlacitko}
          </button>
          {smsAkce && !potvrzena && !ukazka ? (
            <p className="ph-parkovani__poznamka">Nejdřív dole potvrďte, že stav brány souhlasí.</p>
          ) : null}
          {smsAkce && potvrzena && !pripravena && !ukazka ? (
            <p className="ph-parkovani__poznamka">Chybí heslo nebo číslo brány.</p>
          ) : null}
        </>
      ) : null}
    </div>
  ) : null;

  const dalsiCislo = row.apartman !== 'V6' && row.zpusobPrijezdu === 'auto' && row.stav !== 'zruseno';
  async function opravCislo() {
    setChybaCisla('');
    const raw = cisloBrany.trim();
    if (!raw.startsWith('+') && !raw.startsWith('00')) {
      setChybaCisla('Číslo napište i s předvolbou, třeba +420.');
      return;
    }
    if (ukazka) {
      onTelefonBrana?.(raw);
      await ukazNahled('zapis', { telefon: raw });
      return;
    }
    const res = await fetch('/api/prehled/akce', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ akce: 'telefon-brana', rezervace: row.rezervace, cislo: raw }),
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; hodnota?: string } | null;
    if (!res.ok || !json?.ok || !json.hodnota) {
      setChybaCisla(json?.error || 'Číslo se nepodařilo uložit.');
      return;
    }
    setCisloBrany(json.hodnota);
    onTelefonBrana?.(json.hodnota);
    await ukazNahled('zapis', { telefon: json.hodnota });
  }

  const detail = (
    <div className="ph-parkovani-detail">
      {dalsiCislo ? (
        <>
          <div className="ph-parkovani__druhe">
            <label htmlFor={`brana-cislo-${row.rezervace}`}>Číslo pro bránu</label>
            {row.branaRegistrovano && stav.pozice == null ? (
              <span className="ph-parkovani__poznamka">V bráně k uloženému číslu pozice není.</span>
            ) : null}
            <span>
              <input
                id={`brana-cislo-${row.rezervace}`}
                value={cisloBrany}
                onChange={(e) => {
                  setCisloBrany(e.target.value);
                  setChybaCisla('');
                }}
                inputMode="tel"
                autoComplete="off"
                placeholder="+420…"
              />
              <button type="button" disabled={cekam || !cisloBrany.trim()} onClick={() => void opravCislo()}>
                Opravit a poslat znovu
              </button>
            </span>
            <span className="ph-parkovani__poznamka">Když je číslo špatně, opravte ho. SMS půjde na stejnou pozici.</span>
            {chybaCisla ? <span className="ph-parkovani__chyba">{chybaCisla}</span> : null}
          </div>
          <div className="ph-parkovani__druhe">
            <label htmlFor={`druhe-${row.rezervace}`}>Jiné číslo</label>
            <span>
              <input
                id={`druhe-${row.rezervace}`}
                value={druhe}
                onChange={(e) => {
                  setDruhe(e.target.value);
                  setChybaDruhe('');
                }}
                inputMode="tel"
                autoComplete="off"
                placeholder="+420…"
              />
              <button
                type="button"
                disabled={cekam || !druhe.trim()}
                onClick={() => void ukazNahled('zapis', { druhe })}
              >
                Nová pozice a SMS
              </button>
            </span>
            <span className="ph-parkovani__poznamka">Když první číslo bránu neotevře. Nové číslo dostane další pozici.</span>
            {chybaDruhe ? <span className="ph-parkovani__chyba">{chybaDruhe}</span> : null}
          </div>
          {nahledZapis && nahledZParkovani ? (
            <div id={`druhe-nahled-${row.rezervace}`}>{nahledBox(nahledZapis)}</div>
          ) : null}
        </>
      ) : null}
      {stav.zrusit ? (
        dotaz ? (
          <div className="ph-parkovani__dotaz">
            Brána o tom neví, číslo v ní platí dál do {textKonce(sloty.find((s) => s.pozice === stav.pozice)?.konec || null)}.
            <button type="button" disabled={cekam} onClick={() => void zavolej('zrusit').then(() => setDotaz(false))}>
              Zrušit parkování
            </button>
            <button type="button" onClick={() => setDotaz(false)}>
              Nechat
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setDotaz(true)}>
            Zrušit parkování
          </button>
        )
      ) : null}
      {muzeZneplatnit ? (
        <button type="button" disabled={cekam} onClick={() => void ukazNahled('zneplatnit')}>
          Zneplatnit v bráně
        </button>
      ) : null}
      {nahledPryc ? nahledBox(nahledPryc) : null}
      {sms ? (
        <button type="button" onClick={() => void kopirovat()}>
          Zkopírovat SMS
        </button>
      ) : null}
      {stav.akce === 'potvrdit' ? (
        <button type="button" disabled={cekam} onClick={() => void zavolej('potvrdit')}>
          Brána potvrdila
        </button>
      ) : null}
    </div>
  );

  return deti({
    radek: (
      <div className={`ph-parkovani ph-parkovani--${stav.ton}`}>
        <div>{stav.text}</div>
      </div>
    ),
    registrace,
    odpoved: odpovedPole,
    panelBrany,
    detail,
  });
}

type TabulkaProps = {
  sloty: BranaSlot[];
  radky: PrehledRadek[];
  ukazka: boolean;
  potvrzena: boolean;
  onPotvrzeno: () => void;
  onSloty: (sloty: BranaSlot[]) => void;
  onHost: (id: string) => void;
  onHlaska: (text: string) => void;
};

type RadekUlozeni = { pozice: number; telefon: string; konec: string; rezervace: string; uvolnit: boolean };

export function BranaTabulka({ sloty, radky, ukazka, potvrzena, onPotvrzeno, onSloty, onHost, onHlaska }: TabulkaProps) {
  const [uprava, setUprava] = useState<number | null>(null);
  const [telefon, setTelefon] = useState('');
  const [konec, setKonec] = useState('');
  const [host, setHost] = useState('');
  const [dotaz, setDotaz] = useState('');
  const [otevreno, setOtevreno] = useState(!potvrzena);
  const [hledaniSpz, setHledaniSpz] = useState('');
  const [ukazAktualniSpz, setUkazAktualniSpz] = useState(true);
  const [ukazPrazdnePozice, setUkazPrazdnePozice] = useState(false);
  const ref = useRef<HTMLDetailsElement>(null);
  const prazdne = sloty.every((s) => !s.telefon && s.stav === 'prazdna');
  const now = new Date();
  const obsazeno = sloty.filter((s) => !jeVolna(s, now) && s.stav !== 'ceka').length;
  const cekaReg = sloty.filter((s) => s.stav === 'ceka').length;
  const aktualni = useMemo(() => aktualniBranaOk(sloty, radky, new Date()), [sloty, radky]);
  const kandidatiHledani = useMemo(
    () => hosteSeSpzProHledani(sloty, radky, new Date()),
    [sloty, radky],
  );
  const hledaSe = Boolean(hledaniSpz.trim());
  const aktualniFiltrovane = !hledaSe
    ? aktualni
    : (() => {
        const zAktualni = aktualni.filter((a) => sediHledaniBrany(hledaniSpz, a));
        const uz = new Set(zAktualni.map((a) => `${a.rezervace}:${a.pozice ?? 0}`));
        const doplnek = kandidatiHledani.filter((a) => {
          const klic = `${a.rezervace}:${a.pozice ?? 0}`;
          if (uz.has(klic)) return false;
          return sediHledaniBrany(hledaniSpz, a);
        });
        return seradSpzRadky([...zAktualni, ...doplnek]);
      })();
  const slotyFiltrovane = (() => {
    const zaklad = sloty.filter((slot) => {
      if (ukazPrazdnePozice) return true;
      if (slot.telefon || slot.rezervace) return true;
      return !jeVolna(slot, now);
    });
    if (!hledaSe) return zaklad;
    return zaklad.filter((slot) => {
      const row = slot.rezervace ? radky.find((r) => r.rezervace === slot.rezervace) : null;
      return sediHledaniBrany(hledaniSpz, {
        spz: row ? textSpzHosta(row) : '',
        jmeno: row?.jmeno || jmenoNaPozici(slot, radky),
        apartman: row?.apartman || apartmanPozice(slot.pozice) || '',
        pozice: slot.pozice,
        stani: staniApartmanu(row?.apartman || null),
        telefon: slot.telefon || row?.telefonBrana || '',
      });
    });
  })();
  const souhrn = !potvrzena
    ? '🅿 Brána parkoviště · čeká na potvrzení stavu'
    : `🅿 Brána parkoviště · obsazeno ${obsazeno} / ${sloty.length}${
        cekaReg ? ` · registrace ${cekaReg} čeká` : ''
      }`;

  useEffect(() => {
    if (!potvrzena) setOtevreno(true);
  }, [potvrzena]);

  useEffect(() => {
    function otevriZHashe() {
      const raw = window.location.hash.replace(/^#/, '').trim();
      if (raw !== 'brana') return;
      setOtevreno(true);
      requestAnimationFrame(() => {
        ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    otevriZHashe();
    window.addEventListener('hashchange', otevriZHashe);
    return () => window.removeEventListener('hashchange', otevriZHashe);
  }, []);

  function stavRadku(slot: BranaSlot): { text: string; ton: string } {
    if (jeVolna(slot, now) && (slot.telefon || slot.konec)) return { text: 'vypršelo', ton: 'seda' };
    if (jeVolna(slot, now)) return { text: 'prázdné', ton: 'seda' };
    if (slot.stav === 'ceka') return { text: 'čeká na potvrzení', ton: 'oranzova' };
    return { text: 'platí', ton: 'zelena' };
  }

  async function uloz(kUlozeni: RadekUlozeni[]) {
    if (ukazka) {
      onHlaska('V náhledu se stav brány neukládá.');
      return;
    }
    const res = await fetch('/api/prehled/brana', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ akce: 'ulozit', radky: kUlozeni }),
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; sloty?: BranaSlot[] } | null;
    if (!res.ok || !json?.ok || !json.sloty) {
      onHlaska(json?.error || 'Stav brány se neuložil.');
      return;
    }
    onSloty(json.sloty);
    onHlaska('Stav brány je uložený. Bráně se nic neposlalo.');
    setUprava(null);
    setDotaz('');
  }

  return (
    <details
      ref={ref}
      className="ph-brana-sekce"
      id="brana"
      open={otevreno}
      onToggle={(e) => setOtevreno(e.currentTarget.open)}
    >
      <summary className={`ph-brana-sekce__souhrn${!potvrzena ? ' is-varovani' : ''}`}>{souhrn}</summary>
      {potvrzena ? null : (
        <div className="ph-brana-souhlas">
          <p>Registrace je zavřená, dokud tenhle stav nepotvrdíte.</p>
          <button
            type="button"
            onClick={() => {
              if (ukazka) {
                onHlaska('V náhledu se stav brány neukládá.');
                return;
              }
              void fetch('/api/prehled/brana', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ akce: 'souhlas' }),
              })
                .then(async (res) => {
                  const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
                  if (!res.ok || !json?.ok) {
                    onHlaska(json?.error || 'Stav brány se nepotvrdil.');
                    return;
                  }
                  onPotvrzeno();
                  onHlaska('Stav brány je potvrzený. Teď jde registrace.');
                })
                .catch(() => onHlaska('Stav brány se nepotvrdil.'));
            }}
          >
            Stav brány souhlasí
          </button>
        </div>
      )}

      <div className="ph-brana-aktualni">
        <div className="ph-brana-aktualni__hlava">
          <label className="ph-brana-aktualni__hledat">
            Hledat SPZ nebo číslo stání
            <input
              value={hledaniSpz}
              onChange={(e) => {
                const v = e.target.value;
                setHledaniSpz(v);
                if (v.trim()) {
                  setUkazAktualniSpz(true);
                  setUkazPrazdnePozice(false);
                }
              }}
              placeholder="1C2 3456 · stání 4"
              autoComplete="off"
              inputMode="text"
              enterKeyHint="search"
            />
          </label>
          {hledaSe ? (
            <button type="button" onClick={() => setHledaniSpz('')}>
              Vymazat
            </button>
          ) : null}
          <button
            type="button"
            className={ukazAktualniSpz ? 'is-on' : undefined}
            onClick={() => setUkazAktualniSpz((v) => !v)}
          >
            {hledaSe
              ? `Nalezené${aktualniFiltrovane.length ? ` (${aktualniFiltrovane.length})` : ''}`
              : `Aktuální SPZ${aktualni.length ? ` (${aktualni.length})` : ''}`}
          </button>
        </div>
        {ukazAktualniSpz ? (
          aktualniFiltrovane.length ? (
            <ul className="ph-brana-aktualni__seznam">
              {aktualniFiltrovane.map((a) => (
                <li key={`${a.rezervace}-${a.pozice ?? 'x'}`}>
                  <button type="button" className="ph-brana-aktualni__radek" onClick={() => onHost(a.rezervace)}>
                    <span className="ph-brana-aktualni__spz">
                      {a.spz === 'bez SPZ' || a.spz === 'půjčené' ? a.spz : formatSpz(a.spz)}
                    </span>
                    <span className="ph-brana-aktualni__jmeno">{a.jmeno}</span>
                    <span className="ph-brana-aktualni__meta">
                      {a.apartman}
                      {a.stani != null ? ` · stání ${a.stani}` : ''}
                      {a.pozice != null ? ` · pozice ${a.pozice}` : ''}
                      {a.telefon ? ` · ${textTelefonu(a.telefon)}` : ''}
                      {a.konec ? ` · do ${textKonce(a.konec)}` : ''}
                    </span>
                    <span className="ph-brana-aktualni__hint">karta ▸</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ph-brana-aktualni__prazdne">
              {hledaSe
                ? 'Nic se nenašlo. Zkus SPZ, jméno, apartmán, stání, pozici nebo telefon.'
                : 'Teď nikdo s Brána OK (a SPZ na kartě) v aktivním pobytu není.'}
            </p>
          )
        ) : null}
      </div>

      <div className="ph-brana-tabulka">
        <button
          type="button"
          className="ph-brana-tabulka__prepni"
          onClick={() => setUkazPrazdnePozice((v) => !v)}
        >
          {ukazPrazdnePozice
            ? 'Skrýt prázdné pozice'
            : hledaSe
              ? `Pozice podle hledání (${slotyFiltrovane.length})`
              : 'Ukázat všechny pozice brány'}
        </button>
        {hledaSe && !slotyFiltrovane.length ? (
          <p className="ph-brana-aktualni__prazdne">Žádná pozice brány k tomuhle hledání.</p>
        ) : null}
        {slotyFiltrovane.map((slot) => {
          const stav = stavRadku(slot);
          const apt = radky.find((r) => r.rezervace === slot.rezervace)?.apartman || apartmanPozice(slot.pozice);
          const rowSpz = slot.rezervace
            ? radky.find((r) => r.rezervace === slot.rezervace)
            : null;
          const konecText = textKonce(slot.konec);
          return (
            <div key={slot.pozice} className="ph-brana-radek">
              <div className="ph-brana-radek__hlava">
                <span>{slot.pozice}</span>
                <span>{apt || ''}</span>
                <span className={`ph-brana-stav ph-brana-stav--${stav.ton}`}>{stav.text}</span>
              </div>
              {rowSpz ? (
                <div className="ph-brana-radek__spz">
                  SPZ{' '}
                  {rowSpz.spzPujcene
                    ? 'půjčené'
                    : rowSpz.spz
                      ? formatSpz(rowSpz.spz)
                      : 'neuvedena'}
                </div>
              ) : null}
              {slot.rezervace ? (
                <button type="button" className="ph-brana-host" onClick={() => onHost(slot.rezervace || '')}>
                  {jmenoNaPozici(slot, radky)}
                </button>
              ) : null}
              {slot.telefon ? <div className="ph-tel">{textTelefonu(slot.telefon)}</div> : null}
              {konecText ? <div>do {konecText}</div> : null}
              <button
                type="button"
                onClick={() => {
                  setUprava(slot.pozice);
                  setTelefon(slot.telefon || '');
                  setKonec(denKonce(slot.konec));
                  setHost(slot.rezervace || '');
                  setDotaz('');
                }}
              >
                Upravit
              </button>
              {uprava === slot.pozice ? (
                <div className="ph-brana-uprava">
                  <label>
                    Telefon
                    <input value={telefon} onChange={(e) => setTelefon(e.target.value)} inputMode="tel" />
                  </label>
                  <label>
                    Konec
                    <input value={konec} onChange={(e) => setKonec(e.target.value)} placeholder="2026-10-18" />
                  </label>
                  <label>
                    Rezervace
                    <input value={host} onChange={(e) => setHost(e.target.value)} />
                  </label>
                  {dotaz === `rucne-${slot.pozice}` ? (
                    <p>
                      Uložit opravu pozice {slot.pozice}? Bráně se nic nepošle.
                      <button type="button" onClick={() => void uloz([{ pozice: slot.pozice, telefon, konec, rezervace: host, uvolnit: false }])}>
                        Uložit
                      </button>
                      <button type="button" onClick={() => setDotaz('')}>
                        Nechat
                      </button>
                    </p>
                  ) : (
                    <button type="button" onClick={() => setDotaz(`rucne-${slot.pozice}`)}>
                      Uložit opravu
                    </button>
                  )}
                  {dotaz === `volno-${slot.pozice}` ? (
                    <p>
                      Uvolnit pozici {slot.pozice} v přehledu? V bráně číslo zůstane až do konce. Mazací příkaz se neposílá.
                      <button type="button" onClick={() => void uloz([{ pozice: slot.pozice, telefon: '', konec: '', rezervace: '', uvolnit: true }])}>
                        Uvolnit
                      </button>
                      <button type="button" onClick={() => setDotaz('')}>
                        Nechat
                      </button>
                    </p>
                  ) : (
                    <button type="button" onClick={() => setDotaz(`volno-${slot.pozice}`)}>
                      Uvolnit v přehledu
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {prazdne ? <NastaveniBrany onUloz={uloz} /> : null}
    </details>
  );
}

function NastaveniBrany({ onUloz }: { onUloz: (radky: RadekUlozeni[]) => Promise<void> }) {
  const [radky, setRadky] = useState(() => prazdnaBrana().map((s) => ({ pozice: s.pozice, telefon: '', konec: '', rezervace: '' })));
  const [dotaz, setDotaz] = useState(false);
  return (
    <form
      className="ph-brana-nastaveni"
      onSubmit={(e) => {
        e.preventDefault();
        setDotaz(true);
      }}
    >
      <h3>Nastavit stav brány</h3>
      <p>Jednou přepište dnešních 20 pozic. Bráně se nic nepošle.</p>
      {radky.map((r, i) => (
        <div key={r.pozice} className="ph-brana-nastaveni__radek">
          <span>{r.pozice}</span>
          <input
            aria-label={`Telefon ${r.pozice}`}
            value={r.telefon}
            onChange={(e) => setRadky((prev) => prev.map((x, n) => (n === i ? { ...x, telefon: e.target.value } : x)))}
          />
          <input
            aria-label={`Konec ${r.pozice}`}
            placeholder="2026-10-18"
            value={r.konec}
            onChange={(e) => setRadky((prev) => prev.map((x, n) => (n === i ? { ...x, konec: e.target.value } : x)))}
          />
          <input
            aria-label={`Host ${r.pozice}`}
            placeholder="rezervace"
            value={r.rezervace}
            onChange={(e) => setRadky((prev) => prev.map((x, n) => (n === i ? { ...x, rezervace: e.target.value } : x)))}
          />
        </div>
      ))}
      {dotaz ? (
        <p>
          Uložit těchto 20 pozic do přehledu? Bráně se nic nepošle.
          <button type="button" onClick={() => void onUloz(radky.map((r) => ({ ...r, uvolnit: !r.telefon.trim() })))}>
            Uložit
          </button>
          <button type="button" onClick={() => setDotaz(false)}>
            Nechat
          </button>
        </p>
      ) : (
        <button type="submit">Uložit stav brány</button>
      )}
    </form>
  );
}
