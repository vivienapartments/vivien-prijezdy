/** Pondělí a čtvrtek. Čistička vzduchu, mýdlo a šampon. */
export const UKLID_PRIPOMINKA_TEXT = 'Použijte čističku vzduchu. Doplňte mýdlo a šampon.';

export function jeDenPripominkyUklidu(ymd: string): boolean {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return false;
  const den = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])).getUTCDay();
  return den === 1 || den === 4;
}

function dalsiDen(ymd: string): string | null {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** V pondělí a ve čtvrtek vždy. Když host v ten den ještě bydlel, až na konci pobytu, ať skončí kterýkoli den. */
export function maPripominkuUklidu(
  denUklidu: string,
  prijezd?: string | null,
  odjezd?: string | null,
): boolean {
  if (jeDenPripominkyUklidu(denUklidu)) return true;
  if (!prijezd || !odjezd || denUklidu !== odjezd) return false;
  let den = prijezd;
  while (den < odjezd) {
    if (jeDenPripominkyUklidu(den)) return true;
    const next = dalsiDen(den);
    if (!next || next <= den) return false;
    den = next;
  }
  return false;
}

export function klicPripominkyUklidu(den: string, rezervace: string): string {
  return `uklid-pripominka:${den}:${rezervace}`;
}

export function pripominkaUkliduOdkliknuta(den: string, rezervace: string): boolean {
  try {
    return localStorage.getItem(klicPripominkyUklidu(den, rezervace)) === '1';
  } catch {
    return false;
  }
}

export function oznacPripominkuUklidu(den: string, rezervace: string): void {
  try {
    localStorage.setItem(klicPripominkyUklidu(den, rezervace), '1');
  } catch {
    /* soukromý režim */
  }
}
