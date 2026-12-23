import { VYJEZD_CASTKA } from './priplatek-prijezd';
import { vstupPravidla, vstupPravidloVop } from './vstup-texty';

/** Otisk znění. Když se text pravidel změní, otisk se změní. */
export function otisk(text: string): string {
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}

function vetaVopCs(): string {
  return `${vstupPravidloVop.pred.cs} ${vstupPravidloVop.odkaz.cs}${vstupPravidloVop.po.cs}`;
}

export function slozitPravidlaCs(): string {
  const body = vstupPravidla.map((veta) => veta.cs.replaceAll('{{VYJEZD}}', String(VYJEZD_CASTKA)));
  return [...body, vetaVopCs()].join('\n');
}

const VERZE_BEZ_VYJEZDU = [
  'Čas příjezdu vyberte tady. Stačí přibližně, změnu hned opravte.',
  'Asi 15 minut před příjezdem nám napište. Na domluvený čas čekáme 10 minut.',
  'Bez času předem se dovnitř sami nedostanete. Až napíšete, že jste na místě, apartmán předáme do hodiny.',
  'Check-in je od 14:00 do 20:00. Později, když to řeknete předem, platíte příplatek podle skutečného příjezdu, na místě.',
  'Kódy dostanete při osobním předání po kontrole dokladů.',
  'Když do 20:00 nedorazíte ani se neozvete, jde o nedojezd.',
].join('\n');

const VERZE_S_VYJEZDEM = [
  'Čas příjezdu vyberte tady. Stačí přibližně, změnu hned opravte.',
  'Asi 15 minut před příjezdem nám napište na +420 604 692 573. Na domluvený čas pak čekáme 10 minut. Když nedorazíte a musíme přijet znovu, účtujeme za to 300 Kč.',
  'Bez času předem se dovnitř sami nedostanete. Až napíšete, že jste na místě, apartmán předáme do hodiny.',
  'Check-in je od 14:00 do 20:00. Později, když to řeknete předem, platíte příplatek podle skutečného příjezdu, na místě.',
  'Kódy dostanete při osobním předání po kontrole dokladů.',
  'Když do 20:00 nedorazíte ani se neozvete, jde o nedojezd.',
].join('\n');

const VERZE_S_PROTIKLADEM = [
  'Čas příjezdu vyberte tady. Stačí přibližně, změnu hned opravte.',
  'Když nám napíšete čtvrt hodiny předem, že budete na místě, čekáme my na vás. Na domluvený čas pak čekáme 10 minut. Když nedorazíte a musíme přijet znovu, účtujeme za to 300 Kč.',
  'Když nám čas předem nedáte, čekáte vy na nás, až hodinu. Až napíšete, že jste na místě, apartmán předáme do hodiny.',
  'Check-in je od 14:00 do 20:00. Později, když to řeknete předem, platíte příplatek podle skutečného příjezdu, na místě.',
  'Kódy dostanete při osobním předání po kontrole dokladů.',
  'Když do 20:00 nedorazíte ani se neozvete, jde o nedojezd.',
].join('\n');

export type UlozenaVerze = { verze: string; cs: string };

/** Půlhodinový příplatek, ještě se slovem kódy. Souhlas z té doby si tohle znění nechá. */
const VERZE_PULHODINA = [
  'Čas příjezdu vyberte tady. Stačí přibližně, změnu hned opravte.',
  'Když nám napíšete čtvrt hodiny předem, že budete na místě, čekáme my na vás. Na domluvený čas pak čekáme 10 minut. Když nedorazíte a musíme přijet znovu, účtujeme za to 300 Kč.',
  'Když nám čas předem nedáte, čekáte vy na nás, až hodinu. Až napíšete, že jste na místě, apartmán předáme do hodiny.',
  'Check-in je od 14:00 do 20:00. Později platíte 100 Kč za každou započatou půlhodinu podle skutečného příjezdu, na místě. Po 23:00 jen po domluvě.',
  'Kódy dostanete při osobním předání po kontrole dokladů.',
  'Když do 20:00 nedorazíte ani se neozvete, jde o nedojezd.',
].join('\n');

/** PINy + půlhodina, ještě bez VOP v seznamu. Souhlas z té doby si tohle znění nechá. */
const VERZE_PINY = [
  'Čas příjezdu vyberte tady. Stačí přibližně, změnu hned opravte.',
  'Když nám napíšete čtvrt hodiny předem, že budete na místě, čekáme my na vás. Na domluvený čas pak čekáme 10 minut. Když nedorazíte a musíme přijet znovu, účtujeme za to 300 Kč.',
  'Když nám čas předem nedáte, čekáte vy na nás, až hodinu. Až napíšete, že jste na místě, apartmán předáme do hodiny.',
  'Check-in je od 14:00 do 20:00. Později platíte 100 Kč za každou započatou půlhodinu podle skutečného příjezdu, na místě. Po 21:00 jen po domluvě.',
  'PINy dostanete při osobním předání po kontrole dokladů.',
  'Když do 20:00 nedorazíte ani se neozvete, jde o nedojezd.',
].join('\n');

/** Znění z 21. 12. 2026, čas setkání. Souhlas z té doby si ho nechá. */
const VERZE_SETKANI = [
  'Neptáme se, za jak dlouho k nám dojedete, ale na čem se domluvíme: v kolik se u domu potkáme a předáme vám apartmán. Vyberte čas, o kterém víte, že ho stihnete, i s rezervou na cestu, zastávky nebo nákupy. My tam v ten čas budeme a vy se nemusíte stresovat. Respektujeme váš čas a prosíme o totéž, ať nečekáme my na vás. Když se zdržíte, změňte čas tady nebo nám včas napište.',
  'Když nám napíšete čtvrt hodiny předem, že budete na místě, čekáme my na vás. Na domluvený čas pak čekáme 10 minut. Když nedorazíte a musíme přijet znovu, účtujeme za to 300 Kč.',
  'Když nám čas předem nedáte, čekáte vy na nás, až hodinu. Až napíšete, že jste na místě, apartmán předáme do hodiny.',
  'Check-in je od 14:00 do 20:00. Později platíte 100 Kč za každou započatou půlhodinu podle skutečného příjezdu, na místě. Po 21:00 jen po domluvě.',
  'PINy dostanete při osobním předání po kontrole dokladů.',
  'Když do 20:00 nedorazíte ani se neozvete, jde o nedojezd.',
  'Pobyt se řídí také všeobecnými obchodními podmínkami (VOP).',
].join('\n');

/** Znění s VOP a půlhodinovým příplatkem. Souhlas z té doby si ho nechá. */
const VERZE_PULHODINA_VOP = [
  'Neptáme se, za jak dlouho k nám dojedete, ale na čem se domluvíme: v kolik se u domu potkáme a předáme vám apartmán. Vyberte čas, o kterém víte, že ho stihnete, i s rezervou na cestu, zastávky nebo nákupy. My tam v ten čas budeme a vy se nemusíte stresovat. Respektujeme váš čas a prosíme o totéž, ať nečekáme my na vás. Čas můžete změnit nejpozději hodinu před setkáním, potom nám napište nebo zavolejte.',
  'Když nám napíšete čtvrt hodiny předem, že budete na místě, čekáme my na vás. Na domluvený čas pak čekáme 10 minut. Když nedorazíte a musíme přijet znovu, účtujeme za to 300 Kč.',
  'Když nám čas předem nedáte, čekáte vy na nás, až hodinu. Až napíšete, že jste na místě, apartmán předáme do hodiny.',
  'Check-in je od 14:00 do 20:00. Později platíte 100 Kč za každou započatou půlhodinu podle skutečného příjezdu, na místě. Po 21:00 jen po domluvě.',
  'PINy dostanete při osobním předání po kontrole dokladů.',
  'Když do 20:00 nedorazíte ani se neozvete, jde o nedojezd.',
  'Pobyt se řídí také všeobecnými obchodními podmínkami (VOP).',
].join('\n');

/** Aktuální znění včetně 7. bodu o VOP. */
const VERZE_S_VOP = slozitPravidlaCs();

export const ARCHIV_PRAVIDEL: UlozenaVerze[] = [
  { verze: otisk(VERZE_BEZ_VYJEZDU), cs: VERZE_BEZ_VYJEZDU },
  { verze: otisk(VERZE_S_VYJEZDEM), cs: VERZE_S_VYJEZDEM },
  { verze: otisk(VERZE_S_PROTIKLADEM), cs: VERZE_S_PROTIKLADEM },
  { verze: otisk(VERZE_PULHODINA), cs: VERZE_PULHODINA },
  { verze: otisk(VERZE_PINY), cs: VERZE_PINY },
  { verze: otisk(VERZE_SETKANI), cs: VERZE_SETKANI },
  { verze: otisk(VERZE_PULHODINA_VOP), cs: VERZE_PULHODINA_VOP },
  { verze: otisk(VERZE_S_VOP), cs: VERZE_S_VOP },
];

export function verzeAktualni(): string {
  return ARCHIV_PRAVIDEL[ARCHIV_PRAVIDEL.length - 1]?.verze ?? otisk(slozitPravidlaCs());
}

export function zneniVerze(verze: string): string | null {
  return ARCHIV_PRAVIDEL.find((polozka) => polozka.verze === verze)?.cs ?? null;
}
