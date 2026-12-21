import { dnesVPraze, posunDen } from './prehled';

/** Nové = vzniklé za posledních 7 dní včetně dneška. */
export const NOVE_DNY = 7;

export type HostNovy = {
  rezervace: string;
  jmeno: string;
  apartman: string | null;
  prijezd: string | null;
  odjezd: string | null;
  stav: string;
  vytvoreno: string | null;
  historie?: { co: string }[];
  nelzeNacist?: boolean;
};

const DEN = /^\d{4}-\d{2}-\d{2}$/;

export function denVzniku(vytvoreno: string | null | undefined, historie: { cas: string }[] = []): string | null {
  const zData = (vytvoreno || '').slice(0, 10);
  if (DEN.test(zData)) return zData;
  const prvni = historie[0]?.cas;
  if (!prvni) return null;
  const t = Date.parse(prvni);
  if (!Number.isFinite(t)) return null;
  return dnesVPraze(new Date(t));
}

export function jeVOkneNovych(den: string | null, dnes: string): boolean {
  if (!den || !DEN.test(den) || !DEN.test(dnes)) return false;
  const od = posunDen(dnes, -(NOVE_DNY - 1));
  return den >= od && den <= dnes;
}

/** Zpráva z přehledu. Samotné otevření karty ani automatický průvodce se nepočítá. */
export function uzPoslanaZprava(historie: { co: string }[] = []): boolean {
  return historie.some((h) => {
    const co = h.co || '';
    if (/Apartmán je připravený \(Miluška\)/i.test(co)) return false;
    if (/^Shrnutí odesláno\b/.test(co)) return true;
    if (/^(WhatsApp|SMS|E-mailem)\b/.test(co)) return true;
    return /na WhatsApp|na SMS/.test(co);
  });
}

/** Ještě nepřijel, nebo přijíždí dnes. Skončený pobyt do Nových nepatří. */
export function jeBudouciPrijezd(prijezd: string | null, dnes: string): boolean {
  if (!prijezd || !DEN.test(prijezd) || !DEN.test(dnes)) return false;
  return prijezd >= dnes;
}

export function hosteNove(radky: HostNovy[], dnes: string): HostNovy[] {
  return radky
    .filter((r) => {
      if (r.nelzeNacist || r.stav === 'zruseno') return false;
      if (uzPoslanaZprava(r.historie || [])) return false;
      if (!jeBudouciPrijezd(r.prijezd, dnes)) return false;
      return jeVOkneNovych(r.vytvoreno, dnes);
    })
    .sort((a, b) => {
      const vznik = (b.vytvoreno || '').localeCompare(a.vytvoreno || '');
      if (vznik) return vznik;
      const prijezd = (a.prijezd || '').localeCompare(b.prijezd || '');
      if (prijezd) return prijezd;
      return a.rezervace.localeCompare(b.rezervace);
    });
}
