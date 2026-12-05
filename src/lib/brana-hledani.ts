export type HledaniBrany = {
  spz?: string;
  jmeno?: string;
  apartman?: string;
  pozice?: number | null;
  stani?: number | null;
  telefon?: string;
};

function jenCislice(text: string): string {
  return text.replace(/\D/g, '');
}

/** SPZ bez mezer, velká písmena. 1c23456 a 1C2 3456 jsou totéž. */
export function normalizujSpzHledani(text: string): string {
  return text.replace(/\s+/g, '').toUpperCase();
}

/** Čisté číslo, nebo „stání 4“. Jinak null, ať se SPZ nesplete se stáním. */
export function cisloStaniZDotazu(raw: string): string | null {
  const t = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  const seSlovem = t.match(/^(?:stání|stani)\s*(\d+)$/);
  if (seSlovem) return seSlovem[1];
  const jen = t.replace(/\s/g, '');
  if (/^\d+$/.test(jen)) return jen;
  return null;
}

/**
 * Hledání u brány. SPZ bez mezer a bez ohledu na velikost písmen.
 * Stání a pozice jen přesně: 1 není 11. Jméno a telefon jdou dál, v popisku se neukazují.
 */
export function sediHledaniBrany(raw: string, a: HledaniBrany): boolean {
  if (!raw.trim()) return true;
  const q = raw.trim().toLowerCase();
  const spzDotaz = normalizujSpzHledani(raw);
  const spz = normalizujSpzHledani(a.spz || '');
  if (spzDotaz && spz.includes(spzDotaz)) return true;
  if (q && (a.jmeno || '').toLowerCase().includes(q)) return true;
  if (q && (a.apartman || '').toLowerCase().includes(q)) return true;
  const stani = cisloStaniZDotazu(raw);
  if (stani && a.stani != null && String(a.stani) === stani) return true;
  const jenCislo = raw.trim().replace(/\s+/g, '');
  if (/^\d+$/.test(jenCislo) && a.pozice != null && String(a.pozice) === jenCislo) return true;
  const telQ = jenCislice(raw);
  const tel = jenCislice(a.telefon || '');
  if (telQ.length >= 3 && tel.includes(telQ)) return true;
  return false;
}
