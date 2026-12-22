import { ZMENA_CASU_NEJPOZDEJI_MIN } from './constants';
import { minutyCasu, praha } from './okno-pobytu';

function casProUzavreni(cas: string | null | undefined): string | null {
  if (!cas) return null;
  if (cas === 'po20') return '20:00';
  if (cas === 'po23') return '23:00';
  return minutyCasu(cas) == null ? null : cas;
}

/** V den příjezdu, hodinu před uloženým časem, dokud apartmán není předaný. */
export function zmenaCasuUzavrena(
  vstup: {
    prijezd?: string | null;
    casPrijezdu?: string | null;
    predano?: string | boolean | null;
  },
  now: Date,
): boolean {
  if (vstup.predano) return false;
  const cas = casProUzavreni(vstup.casPrijezdu);
  if (!vstup.prijezd || !cas) return false;
  const min = minutyCasu(cas);
  if (min == null) return false;
  const ted = praha(now);
  if (ted.den !== vstup.prijezd) return false;
  return ted.hodina * 60 + ted.minuta >= min - ZMENA_CASU_NEJPOZDEJI_MIN;
}
