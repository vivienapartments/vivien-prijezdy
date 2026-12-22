import { CAS_SLOT_MIN, PRIPLATEK_DO } from './constants';
import { jeCasDrive } from './okno-pobytu';
import { CAS_PO_23, jeCasSPriplatkem } from './priplatek-prijezd';
import { normalizujTelefon } from './telefon';
import type { RezervaceRecord } from './store';

function casyOdDo(odMin: number, doMin: number, krok: number): string[] {
  const out: string[] = [];
  for (let m = odMin; m <= doMin; m += krok) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    out.push(`${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
  }
  return out;
}

/** Čtvrt hodiny od 14:00 do 21:00. Po 20:00 je u času příplatek a žádost o potvrzení. */
export const CASY_VYBERU = casyOdDo(14 * 60, PRIPLATEK_DO, CAS_SLOT_MIN);

/** Interní / individuální časy hostitele až do 23:00. Host je ve výběru nevidí. */
export const CASY_INDIVIDUALNI = casyOdDo(PRIPLATEK_DO + CAS_SLOT_MIN, 23 * 60, CAS_SLOT_MIN);

/** Volba „Po 20:00“. V přehledu se ukáže jako pozdní příjezd. */
export const CAS_PO_20 = 'po20';

export type ZpusobPrijezdu = 'auto' | 'pesky';

/** nic = další kroky se nevykreslí. cele = majitel odemkl, kódy pořád jen po předání. */
export type UrovenPruvodce = 'nic' | 'pesky' | 'auto' | 'cele';

export type VstupHosta = {
  cas: string | null;
  zpusob: ZpusobPrijezdu | null;
  telefonBrana: string | null;
  spz: string | null;
  spzPujcene: boolean;
  souhlas: boolean;
  odemceno: boolean;
  /** V6 bránu nemá. Autem je hotové bez telefonu a SPZ. */
  apartman?: string | null;
};

export type ChybejiciKrok = 'cas' | 'zpusob' | 'pravidla';

export function jeCasHosta(cas: string | null | undefined): boolean {
  if (!cas) return false;
  return (
    cas === CAS_PO_20 ||
    cas === CAS_PO_23 ||
    (CASY_VYBERU as readonly string[]).includes(cas) ||
    jeCasSPriplatkem(cas) ||
    jeCasDrive(cas)
  );
}

export function normalizujSpz(raw: string): { ok: true; spz: string } | { ok: false } {
  const spz = raw.toUpperCase().replace(/[\s\-–—]/g, '');
  if (!/^[A-Z0-9]{2,10}$/.test(spz)) return { ok: false };
  return { ok: true, spz };
}

/** Telefon pro bránu musí začínat + nebo 00. Bez předvolby se neuloží a nic se nedomýšlí. */
export function telefonProBranu(raw: string): { ok: true; ulozeny: string; wa: string | null } | { ok: false } {
  const compact = (raw || '').trim().replace(/[\s()./\\\-–—]/g, '');
  if (!compact.startsWith('+') && !compact.startsWith('00')) return { ok: false };
  const tel = normalizujTelefon(raw);
  if (!tel || tel.nejisty || !tel.ulozeny.startsWith('+')) return { ok: false };
  return { ok: true, ulozeny: tel.ulozeny, wa: tel.wa };
}

/** Auto je hotové, až je telefon pro bránu a SPZ, nebo poznámka že SPZ přijde později. */
export function zpusobJeHotovy(v: {
  zpusob: ZpusobPrijezdu | null;
  telefonBrana: string | null;
  spz: string | null;
  spzPujcene: boolean;
  apartman?: string | null;
}): boolean {
  if (v.zpusob === 'pesky') return true;
  if (v.zpusob === 'auto' && v.apartman === 'V6') return true;
  return v.zpusob === 'auto' && Boolean(v.telefonBrana) && Boolean(v.spz || v.spzPujcene);
}

/** Čas, způsob příjezdu a souhlas. Chybí-li jedna věc, průvodce zůstane zavřený. */
export function pruvodceRozbalen(v: {
  cas: string | null;
  zpusob: ZpusobPrijezdu | null;
  telefonBrana: string | null;
  spz: string | null;
  spzPujcene: boolean;
  souhlas: boolean;
  apartman?: string | null;
}): boolean {
  return casOtevria(v.cas) && zpusobJeHotovy(v) && v.souhlas;
}

export function chybejiciKroky(v: {
  cas: string | null;
  zpusob: ZpusobPrijezdu | null;
  telefonBrana: string | null;
  spz: string | null;
  spzPujcene: boolean;
  souhlas: boolean;
  apartman?: string | null;
}): ChybejiciKrok[] {
  const out: ChybejiciKrok[] = [];
  if (!casOtevria(v.cas)) out.push('cas');
  if (!zpusobJeHotovy(v)) out.push('zpusob');
  if (!v.souhlas) out.push('pravidla');
  return out;
}

/**
 * Další kroky průvodce. Den příjezdu sám nic neotevře.
 * Bez času, způsobu nebo souhlasu zůstane zavřený. Auto bez telefonu a SPZ taky.
 */
export function urovenPruvodce(v: VstupHosta): UrovenPruvodce {
  if (v.odemceno) return 'cele';
  if (!pruvodceRozbalen(v)) return 'nic';
  if (v.zpusob === 'pesky') return 'pesky';
  if (v.zpusob === 'auto') return 'auto';
  return 'nic';
}

export function vstupZRezervace(rec: RezervaceRecord | null): VstupHosta {
  // Dřívější příjezd čeká na schválení: v průvodci ukazujeme čas z žádosti, ne oficiálních 14:00.
  const casZadosti =
    rec?.zadostPrijezd && (rec.zadostPrijezd.stav === 'ceka' || rec.zadostPrijezd.stav === 'potvrzeno')
      ? rec.zadostPrijezd.cas
      : null;
  const casUlozeny =
    rec?.casPrijezdu && jeCasHosta(rec.casPrijezdu) ? rec.casPrijezdu : rec?.casPrijezdu || null;
  return {
    cas: casZadosti || casUlozeny,
    zpusob: rec?.zpusobPrijezdu === 'auto' || rec?.zpusobPrijezdu === 'pesky' ? rec.zpusobPrijezdu : null,
    telefonBrana: rec?.telefonBrana || null,
    spz: rec?.spz || null,
    spzPujcene: Boolean(rec?.spzPujcene),
    souhlas: Boolean(rec?.souhlasPravidel),
    odemceno: Boolean(rec?.pruvodceOdemcen),
    apartman: rec?.apartman || null,
  };
}

/** Majitelův ruční čas (třeba 11:00) průvodce taky otevře, když je způsob vyplněný. */
export function casOtevria(cas: string | null): boolean {
  if (!cas) return false;
  if (jeCasHosta(cas)) return true;
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(cas);
}

export function urovenZRezervace(rec: RezervaceRecord | null): UrovenPruvodce {
  const uroven = urovenPruvodce(vstupZRezervace(rec));
  if (uroven !== 'nic') return uroven;
  if (rec?.predano) return 'cele';
  return 'nic';
}

const OKNO_MS = 10 * 60 * 1000;
const LIMIT = 8;

export function smiUlozit(znacky: string[], ted = Date.now()): boolean {
  const nedavno = znacky.filter((z) => {
    const t = Date.parse(z);
    return Number.isFinite(t) && t >= ted - OKNO_MS;
  });
  return nedavno.length < LIMIT;
}

export type VysledekUlozeni =
  | {
      ok: true;
      uroven: UrovenPruvodce;
      cas?: string;
      /** Pozdější odjezd čeká na schválení. */
      zadostCeka?: boolean;
      kanal?: 'whatsapp' | 'pruvodce' | 'sms';
      /** Hláška hostovi po uložení času odjezdu (ráno / večer). */
      zpravaOdjezdu?: {
        id: 'odjezd-prijati';
        nova: true;
        nadpis: string;
        text: string;
        sbalenyTitulek: string;
      };
    }
  | {
      ok: false;
      duvod: 'token' | 'cas' | 'telefon' | 'spz' | 'zpusob' | 'souhlas' | 'limit' | 'chybi' | 'kanal' | 'pozde-zmena';
    }
  | {
      ok: false;
      duvod: 'dalsi-host';
      nejpozdeji: string;
    }
  | {
      ok: false;
      duvod: 'cas-neni-volny';
      casyPrijezdu: string[] | null;
      skupinyCasu: { doporucene: string[]; dalsi: string[] } | null;
    };
