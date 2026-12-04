import { casVPraze, denPraha, hodinaPraha, posunDen } from './brana';
import { CHECKOUT, HODINA_RAMCEKU_ODJEZDU, ODJEZD_KROK_MIN, ODJEZD_OD, PREDSTIH_ODJEZDU_MIN } from './constants';
import { cenaPozde } from './okno-pobytu';
import { castkaPoplatku, type PoplatekStav } from './poplatek';
import { priplatekProCas, soucetVyjezdu } from './priplatek-prijezd';
import type { OdjezdBeh, RezervaceRecord } from './store';
import type { AptId, GuideLang } from './types';
import { podpisZpravy } from './podpis-zpravy';
import { ZPRAVA_ODJEZD } from './zpravy-stupne';

/** Potvrzený příplatek za dřívější příjezd (i když čeká ještě dřívější žádost). */
export function platnyPriplatekDrive(rec: Pick<RezervaceRecord, 'zadostPrijezd'>): number | null {
  const z = rec.zadostPrijezd;
  if (!z) return null;
  if (z.stav === 'potvrzeno') return z.kc;
  if (z.stav === 'ceka' && z.drziPotvrzeni) return z.drziPotvrzeni.kc;
  return null;
}

/** Potvrzená žádost (i držená při nové žádosti), nebo ručně zapsaný čas po 10:00. */
export function castkaPozdejsihoOdjezdu(
  rec: Pick<RezervaceRecord, 'zadostOdjezd' | 'casOdjezdu'>,
): number | null {
  const z = rec.zadostOdjezd;
  if (z?.stav === 'potvrzeno') return z.kc;
  if (z?.stav === 'ceka' && z.drziPotvrzeni) return z.drziPotvrzeni.kc;
  return cenaPozde(rec.casOdjezdu);
}

function popis(rec: Pick<RezervaceRecord, 'apartman' | 'jmeno' | 'rezervace'>): string {
  const casti = (rec.jmeno || '').trim().split(/\s+/).filter(Boolean);
  const prijmeni = casti.length ? casti[casti.length - 1] : rec.rezervace;
  return `${rec.apartman || 'Apartmán'} ${prijmeni}`;
}

export type DruhDluhu = 'poplatek' | 'prijezd' | 'cesta' | 'drive' | 'pozde' | 'dohoda';
export type PolozkaDluhu = { druh: DruhDluhu; kc: number; popis?: string };

export type VstupDluhu = {
  zaplaceno: string | null;
  stav: string;
  poplatek: PoplatekStav;
  noci: number | null;
  osob: number | null;
  priplatekRucni: number | null;
  dohodaKc?: number | null;
  dohodaPoznamka?: string | null;
  casPrijezdu: string | null;
  naMiste: string | null;
  predano: string | null;
  vyjezdy: { castka: number }[];
  /** Potvrzený příplatek za dřívější příjezd. Bez potvrzení se nepřičte. */
  priplatekDrive?: number | null;
  /** Potvrzený příplatek za pozdější odjezd. */
  priplatekPozde?: number | null;
  /** Druhy, které už mají vlastní záznam platby. Prázdné + zaplaceno = starší „vše“. */
  zaplacene?: DruhDluhu[];
  /** Nedojezd: jen domluvená částka, ne poplatky za pobyt. */
  nedojezdKdy?: string | null;
};

const PORADI_APT: Record<string, number> = { V1: 1, V2: 2, V3: 3, V4: 4, V5: 5 };

const NAZEV: Record<GuideLang, Record<DruhDluhu, string>> = {
  cs: { poplatek: 'poplatek z pobytu', prijezd: 'pozdní příjezd', cesta: 'opakovaná cesta', drive: 'dřívější příjezd', pozde: 'pozdější odjezd', dohoda: 'domluvená částka' },
  en: { poplatek: 'city tax', prijezd: 'late arrival', cesta: 'extra trip', drive: 'earlier arrival', pozde: 'later departure', dohoda: 'agreed amount' },
  de: { poplatek: 'Ortstaxe', prijezd: 'späte Anreise', cesta: 'weitere Fahrt', drive: 'frühere Anreise', pozde: 'spätere Abreise', dohoda: 'vereinbarter Betrag' },
  pl: { poplatek: 'opłata miejscowa', prijezd: 'późny przyjazd', cesta: 'kolejny dojazd', drive: 'wcześniejszy przyjazd', pozde: 'późniejszy wyjazd', dohoda: 'uzgodniona kwota' },
  uk: { poplatek: 'міський збір', prijezd: 'пізній приїзд', cesta: 'повторна поїздка', drive: 'ранній приїзд', pozde: 'пізніший виїзд', dohoda: 'домовлена сума' },
  'zh-Hant': { poplatek: '城市稅', prijezd: '較晚抵達', cesta: '再次接送', drive: '提早入住', pozde: '延遲退房', dohoda: '約定金額' },
  es: { poplatek: 'tasa municipal', prijezd: 'llegada tardía', cesta: 'viaje extra', drive: 'llegada anticipada', pozde: 'salida más tarde', dohoda: 'importe acordado' },
  fr: { poplatek: 'taxe de séjour', prijezd: 'arrivée tardive', cesta: 'trajet supplémentaire', drive: 'arrivée plus tôt', pozde: 'départ plus tard', dohoda: 'montant convenu' },
  it: { poplatek: 'tassa di soggiorno', prijezd: 'arrivo tardivo', cesta: 'corsa in più', drive: 'arrivo anticipato', pozde: 'partenza posticipata', dohoda: 'importo concordato' },
  pt: { poplatek: 'taxa turística', prijezd: 'chegada tardia', cesta: 'deslocação adicional', drive: 'chegada mais cedo', pozde: 'saída mais tarde', dohoda: 'valor acordado' },
  sv: { poplatek: 'stadsskatt', prijezd: 'sen ankomst', cesta: 'extra resa', drive: 'tidigare ankomst', pozde: 'senare avresa', dohoda: 'överenskommet belopp' },
  hu: { poplatek: 'idegenforgalmi adó', prijezd: 'késői érkezés', cesta: 'ismételt út', drive: 'korábbi érkezés', pozde: 'későbbi távozás', dohoda: 'megbeszélt összeg' },
  da: { poplatek: 'city tax', prijezd: 'late arrival', cesta: 'extra trip', drive: 'earlier arrival', pozde: 'later departure', dohoda: 'agreed amount' },
  fi: { poplatek: 'city tax', prijezd: 'late arrival', cesta: 'extra trip', drive: 'earlier arrival', pozde: 'later departure', dohoda: 'agreed amount' },
};

function jazyk(lang: GuideLang | null): GuideLang {
  if (lang && lang in NAZEV) return lang;
  return 'en';
}

function mena(lang: GuideLang): string {
  return lang === 'cs' ? 'Kč' : 'CZK';
}

function castka(kc: number, lang: GuideLang): string {
  return `${kc}\u00A0${mena(lang)}`;
}

export function jeHodina(cas: string | null | undefined): cas is string {
  return Boolean(cas && /^([01]\d|2[0-3]):[0-5]\d$/.test(cas));
}

function minuty(cas: string): number {
  const [h, m] = cas.split(':').map(Number);
  return h * 60 + m;
}

/** 09:30 se hostovi i majiteli ukáže jako 9:30. 10:00 zůstane. */
export function zobrazCas(cas: string): string {
  return cas.replace(/^0/, '');
}

export function slotsOdjezdu(): string[] {
  const od = minuty(ODJEZD_OD);
  const dokud = minuty(CHECKOUT);
  const ven: string[] = [];
  for (let m = od; m <= dokud; m += ODJEZD_KROK_MIN) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    ven.push(`${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
  }
  return ven;
}

export function jeSlotOdjezdu(cas: string): boolean {
  return slotsOdjezdu().includes(cas);
}

/** Libovolné minuty mezi 6:00 a 13:00 včetně (vlastní čas v průvodci). */
export function jeCasOdjezduPovoleny(cas: string): boolean {
  if (!jeHodina(cas)) return false;
  const m = minuty(cas);
  return m >= minuty(ODJEZD_OD) && m <= minuty('13:00');
}

function casZIso(iso: string | null): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Prague',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(t));
  const hod = parts.find((p) => p.type === 'hour')?.value || '';
  const min = parts.find((p) => p.type === 'minute')?.value || '';
  const cas = `${hod}:${min}`;
  return jeHodina(cas) ? cas : null;
}

/** Nezaplacené položky. Staré zaplaceno bez seznamu plateb kryje vše, co teď na kartě je. */
export function polozkyDluhu(v: VstupDluhu): PolozkaDluhu[] {
  if (v.stav === 'zruseno') return [];
  /** Nedojezd: jen domluvená částka (pobytové poplatky u no-show ne). */
  if (v.nedojezdKdy) {
    const ven: PolozkaDluhu[] = [];
    if (typeof v.dohodaKc === 'number' && Number.isFinite(v.dohodaKc) && v.dohodaKc > 0) {
      ven.push({
        druh: 'dohoda',
        kc: Math.round(v.dohodaKc),
        popis: (v.dohodaPoznamka || '').trim() || undefined,
      });
    }
    const zap = new Set(v.zaplacene || []);
    if (v.zaplaceno && zap.size === 0) return [];
    return ven.filter((p) => !zap.has(p.druh));
  }
  const ven: PolozkaDluhu[] = [];
  if (v.poplatek === 'ano') {
    const kc = castkaPoplatku(v.noci, v.osob);
    if (kc) ven.push({ druh: 'poplatek', kc });
  }
  // null = automat. 0 = ručně bez příplatku. Jiná nezáporná částka = ruční výše.
  if (typeof v.priplatekRucni === 'number' && Number.isFinite(v.priplatekRucni) && v.priplatekRucni >= 0) {
    const kc = Math.round(v.priplatekRucni);
    if (kc > 0) ven.push({ druh: 'prijezd', kc });
  } else {
    const zdroj = casZIso(v.naMiste) || casZIso(v.predano) || (jeHodina(v.casPrijezdu) ? v.casPrijezdu : null);
    const kc = zdroj ? priplatekProCas(zdroj) : null;
    if (kc) ven.push({ druh: 'prijezd', kc });
  }
  const cesta = soucetVyjezdu(v.vyjezdy || []);
  if (cesta > 0) ven.push({ druh: 'cesta', kc: cesta });
  if (typeof v.priplatekDrive === 'number' && v.priplatekDrive > 0) ven.push({ druh: 'drive', kc: Math.round(v.priplatekDrive) });
  if (typeof v.priplatekPozde === 'number' && v.priplatekPozde > 0) ven.push({ druh: 'pozde', kc: Math.round(v.priplatekPozde) });
  if (typeof v.dohodaKc === 'number' && v.dohodaKc > 0) {
    const popis = v.dohodaPoznamka?.trim() || undefined;
    ven.push({ druh: 'dohoda', kc: Math.round(v.dohodaKc), ...(popis ? { popis } : {}) });
  }
  const zaplacene = v.zaplacene || [];
  if (v.zaplaceno && zaplacene.length === 0) return [];
  if (!zaplacene.length) return ven;
  const set = new Set(zaplacene);
  return ven.filter((p) => !set.has(p.druh));
}

function vstupDluhu(rec: RezervaceRecord, zaplacene: DruhDluhu[] | null): VstupDluhu {
  return {
    zaplaceno: zaplacene ? null : rec.zaplaceno,
    stav: rec.stav,
    poplatek: rec.poplatek,
    noci: rec.noci,
    osob: rec.osob,
    priplatekRucni: rec.priplatekRucni,
    dohodaKc: rec.dohodaKc,
    dohodaPoznamka: rec.dohodaPoznamka,
    casPrijezdu: rec.casPrijezdu,
    naMiste: rec.naMiste,
    predano: rec.predano,
    vyjezdy: rec.vyjezdy || [],
    priplatekDrive: platnyPriplatekDrive(rec),
    priplatekPozde: castkaPozdejsihoOdjezdu(rec),
    zaplacene: zaplacene || undefined,
    nedojezdKdy: rec.nedojezdKdy,
  };
}

/** Kolik už je na daném druhu zapsáno v platbách. */
export function soucetPlatebDruhu(rec: Pick<RezervaceRecord, 'platby'>, druh: DruhDluhu): number {
  return (rec.platby || []).filter((p) => p.druh === druh).reduce((s, p) => s + p.kc, 0);
}

/**
 * Nezaplacené položky. Když je zapsaná jen část (např. 250 z 300), zbývá zbytek.
 * Staré zaplaceno bez seznamu plateb kryje vše, co teď na kartě je.
 */
export function polozkyZRezervace(rec: RezervaceRecord): PolozkaDluhu[] {
  const vse = polozkyVsechny(rec);
  if (rec.zaplaceno && !(rec.platby || []).length) return [];
  return vse.flatMap((p) => {
    const zbytek = p.kc - soucetPlatebDruhu(rec, p.druh);
    if (zbytek <= 0) return [];
    return [{ ...p, kc: zbytek }];
  });
}

/** Všechny položky bez ohledu na to, co už je zaplacené. */
export function polozkyVsechny(rec: RezervaceRecord): PolozkaDluhu[] {
  return polozkyDluhu({ ...vstupDluhu(rec, []), zaplaceno: null });
}

export function nazevDluhu(druh: DruhDluhu, lang: GuideLang = 'cs', popis?: string | null): string {
  if (druh === 'dohoda' && popis?.trim()) return popis.trim();
  return NAZEV[jazyk(lang)][druh];
}

function popisekPolozky(p: PolozkaDluhu, lang: GuideLang): string {
  return nazevDluhu(p.druh, lang, p.popis);
}

export function soucetDluhu(polozky: PolozkaDluhu[]): number {
  return polozky.reduce((s, p) => s + p.kc, 0);
}

/** Pro majitele. I jedna položka má částku v závorce. */
export function textRozpisu(polozky: PolozkaDluhu[]): string {
  if (!polozky.length) return '';
  const lang: GuideLang = 'cs';
  const soucet = soucetDluhu(polozky);
  const vnitrni = polozky
    .map((p) => `${popisekPolozky(p, lang)}${polozky.length > 1 ? ` ${castka(p.kc, lang)}` : ''}`)
    .join(', ');
  return `${castka(soucet, lang)} (${vnitrni})`;
}

function vetaDluhu(lang: GuideLang, polozky: PolozkaDluhu[]): string {
  if (!polozky.length) return '';
  const j = jazyk(lang);
  const soucet = soucetDluhu(polozky);
  const vnitrni =
    polozky.length === 1
      ? popisekPolozky(polozky[0], j)
      : polozky.map((p) => `${popisekPolozky(p, j)} ${castka(p.kc, j)}`).join(', ');
  const sablony: Record<GuideLang, string> = {
    cs: `Při převzetí apartmánu vyrovnáme ještě ${castka(soucet, j)} (${vnitrni}).`,
    en: `When we take over the apartment, we will settle the remaining ${castka(soucet, j)} (${vnitrni}).`,
    de: `Bei der Übergabe des Apartments begleichen wir noch ${castka(soucet, j)} (${vnitrni}).`,
    pl: `Przy odbiorze apartamentu rozliczymy jeszcze ${castka(soucet, j)} (${vnitrni}).`,
    uk: `Під час приймання апартаментів розрахуємо ще ${castka(soucet, j)} (${vnitrni}).`,
    'zh-Hant': `交接公寓時，我們會一併結清剩下的 ${castka(soucet, j)}（${vnitrni}）。`,
    es: `Al recoger el apartamento saldaremos todavía ${castka(soucet, j)} (${vnitrni}).`,
    fr: `À la reprise de l'appartement, nous réglerons encore ${castka(soucet, j)} (${vnitrni}).`,
    it: `Al ritiro dell'appartamento salderemo ancora ${castka(soucet, j)} (${vnitrni}).`,
    pt: `Quando recebermos o apartamento, acertamos o restante ${castka(soucet, j)} (${vnitrni}).`,
    sv: `När vi tar över lägenheten gör vi upp de återstående ${castka(soucet, j)} (${vnitrni}).`,
    hu: `A lakás átvételekor rendezzük a fennmaradó ${castka(soucet, j)} összeget (${vnitrni}).`,
    da: `Når vi overtager lejligheden, afregner vi det resterende beløb ${castka(soucet, j)} (${vnitrni}).`,
    fi: `Asunnon luovutuksessa maksetaan vielä \${castka(soucet, j)} (\${vnitrni}).`,
  };
  return sablony[j];
}

const ODSTAVEC: Record<GuideLang, { a: string; b: string; odkaz: string; podpis: string }> = {
  cs: {
    a: `Dobrý den, zítra vás čeká odjezd. Napište nám, v kolik budete odjíždět, ať se s vámi můžeme osobně rozloučit a převzít apartmán. Standardní odjezd je do ${CHECKOUT}.`,
    b: 'Pokud máte před odjezdem jakékoli přání, stačí nám napsat. Moc se těšíme na naše poslední setkání.',
    odkaz: 'Čas můžete zadat i tady: {odkaz}',
    podpis: 'Nikol a rodina VIVIEN',
  },
  en: {
    a: `Hello, tomorrow is your departure day. Let us know what time you will be leaving so we can say goodbye in person and take over the apartment. Standard check-out is by ${CHECKOUT}.`,
    b: 'If you have any request before you leave, just write to us. We are looking forward to seeing you one last time.',
    odkaz: 'You can also enter the time here: {odkaz}',
    podpis: 'Nikol and the VIVIEN family',
  },
  de: {
    a: `Guten Tag, morgen ist Ihr Abreisetag. Schreiben Sie uns, um wie viel Uhr Sie abfahren, damit wir uns persönlich verabschieden und das Apartment übernehmen können. Die übliche Abreise ist bis ${CHECKOUT}.`,
    b: 'Wenn Sie vor der Abreise einen Wunsch haben, schreiben Sie uns. Wir freuen uns auf unser letztes Treffen.',
    odkaz: 'Die Uhrzeit können Sie auch hier eintragen: {odkaz}',
    podpis: 'Nikol und Familie VIVIEN',
  },
  pl: {
    a: `Dzień dobry, jutro czeka was wyjazd. Napiszcie, o której wyjeżdżacie, żebyśmy mogli pożegnać się osobiście i odebrać apartament. Zwykły wyjazd jest do ${CHECKOUT}.`,
    b: 'Jeśli macie przed wyjazdem jakieś życzenie, napiszcie do nas. Cieszymy się na nasze ostatnie spotkanie.',
    odkaz: 'Godzinę możecie podać też tutaj: {odkaz}',
    podpis: 'Nikol i rodzina VIVIEN',
  },
  uk: {
    a: `Добрий день, завтра у вас виїзд. Напишіть, о котрій виїжджаєте, щоб ми могли особисто попрощатися і прийняти апартаменти. Звичайний виїзд до ${CHECKOUT}.`,
    b: 'Якщо перед виїздом маєте якесь прохання, напишіть нам. Дуже чекаємо на нашу останню зустріч.',
    odkaz: 'Час можна вказати і тут: {odkaz}',
    podpis: 'Nikol і родина VIVIEN',
  },
  'zh-Hant': {
    a: `您好，明天是您的退房日。請告訴我們離開的時間，我們好當面道別並交接公寓。一般退房時間是 ${CHECKOUT} 前。`,
    b: '離開前如果有任何需要，寫給我們即可。我們很期待最後一次見面。',
    odkaz: '也可以在這裡填寫時間：{odkaz}',
    podpis: 'Nikol 與 VIVIEN 家人',
  },
  es: {
    a: `Hola, mañana es el día de su salida. Escríbannos a qué hora se van, para despedirnos en persona y recoger el apartamento. La salida habitual es hasta las ${CHECKOUT}.`,
    b: 'Si tienen algún deseo antes de irse, escríbannos. Nos alegra verles una última vez.',
    odkaz: 'También pueden indicar la hora aquí: {odkaz}',
    podpis: 'Nikol y la familia VIVIEN',
  },
  fr: {
    a: `Bonjour, demain est le jour de votre départ. Écrivez-nous à quelle heure vous partez, pour que nous puissions vous dire au revoir en personne et reprendre l'appartement. Le départ habituel est jusqu'à ${CHECKOUT}.`,
    b: 'Si vous avez un souhait avant le départ, écrivez-nous. Nous nous réjouissons de cette dernière rencontre.',
    odkaz: 'Vous pouvez aussi indiquer l\'heure ici : {odkaz}',
    podpis: 'Nikol et la famille VIVIEN',
  },
  it: {
    a: `Buongiorno, domani è il giorno della partenza. Scriveteci a che ora partite, così possiamo salutarvi di persona e ritirare l'appartamento. La partenza abituale è entro le ${CHECKOUT}.`,
    b: 'Se avete un desiderio prima della partenza, scriveteci. Non vediamo l\'ora di questo ultimo incontro.',
    odkaz: 'Potete indicare l\'orario anche qui: {odkaz}',
    podpis: 'Nikol e la famiglia VIVIEN',
  },
  pt: {
    a: `Olá, amanhã é o dia da vossa saída. Digam-nos a que horas vão sair, para nos despedirmos pessoalmente e recebermos o apartamento. O check-out habitual é até às ${CHECKOUT}.`,
    b: 'Se tiverem algum pedido antes de saírem, basta escreverem-nos. Teremos gosto em ver-vos mais uma vez.',
    odkaz: 'Podem indicar a hora também aqui: {odkaz}',
    podpis: 'Nikol e a família VIVIEN',
  },
  sv: {
    a: `Hej, i morgon är det avresedag. Skriv till oss vilken tid ni åker, så att vi kan ta farväl personligen och ta över lägenheten. Vanlig avresa är senast ${CHECKOUT}.`,
    b: 'Om ni har ett önskemål före avresan, skriv till oss. Vi ser fram emot vårt sista möte.',
    odkaz: 'Ni kan också fylla i tiden här: {odkaz}',
    podpis: 'Nikol och familjen VIVIEN',
  },
  hu: {
    a: `Jó napot, holnap az elutazás napja. Írják meg, hánykor indulnak, hogy személyesen elköszönhessünk és átvegyük a lakást. A szokásos elutazás ${CHECKOUT}-ig tart.`,
    b: 'Ha elutazás előtt van bármilyen kérésük, írjanak nekünk. Nagyon várjuk az utolsó találkozást.',
    odkaz: 'Az időpontot itt is megadhatják: {odkaz}',
    podpis: 'Nikol és a VIVIEN család',
  },
  da: {
    a: `Hello, tomorrow is your departure day. Let us know what time you will be leaving so we can say goodbye in person and take over the apartment. Standard check-out is by ${CHECKOUT}.`,
    b: 'If you have any request before you leave, just write to us. We are looking forward to seeing you one last time.',
    odkaz: 'You can also enter the time here: {odkaz}',
    podpis: 'Nikol and the VIVIEN family',
  },
  fi: {
    a: `Hello, tomorrow is your departure day. Let us know what time you will be leaving so we can say goodbye in person and take over the apartment. Standard check-out is by ${CHECKOUT}.`,
    b: 'If you have any request before you leave, just write to us. We are looking forward to seeing you one last time.',
    odkaz: 'You can also enter the time here: {odkaz}',
    podpis: 'Nikol and the VIVIEN family',
  },
};

export function zpravaOdjezdu(lang: GuideLang | null, polozky: PolozkaDluhu[], odkaz: string | null): string {
  const j = jazyk(lang);
  const t = ODSTAVEC[j];
  const dluh = vetaDluhu(j, polozky);
  const a = ZPRAVA_ODJEZD[j];
  const prvni = dluh ? `${a} ${dluh}` : a;
  const dily = [prvni];
  if (odkaz) dily.push(t.odkaz.replace('{odkaz}', odkaz));
  dily.push(podpisZpravy('odjezd', j));
  return dily.join('\n\n');
}

export const PREDMET_ODJEZDU: Record<GuideLang, string> = {
  cs: 'VIVIEN · Váš odjezd {datum}',
  en: 'VIVIEN · Your departure {datum}',
  de: 'VIVIEN · Ihre Abreise {datum}',
  pl: 'VIVIEN · Wasz wyjazd {datum}',
  uk: 'VIVIEN · Ваш виїзд {datum}',
  'zh-Hant': 'VIVIEN · 您的退房 {datum}',
  es: 'VIVIEN · Su salida {datum}',
  fr: 'VIVIEN · Votre départ {datum}',
  it: 'VIVIEN · La vostra partenza {datum}',
  pt: 'VIVIEN · A vossa saída {datum}',
  sv: 'VIVIEN · Er avresa {datum}',
  hu: 'VIVIEN · Az elutazásuk {datum}',
  da: 'VIVIEN · Jeres afrejse {datum}',
  fi: 'VIVIEN · Lähtönne {datum}',
};

export function ukazatDotazOdjezdu(opts: {
  stav?: string;
  odjezd?: string | null;
  dnes: string;
  casOdjezdu?: string | null;
  /** Po předání: dotaz jde celý zbývající pobyt (jako rámeček v průvodci). */
  predano?: string | boolean | null;
  nedojezdKdy?: string | null;
}): boolean {
  if (opts.stav === 'zruseno' || opts.nedojezdKdy) return false;
  if (!opts.odjezd) return false;
  if (jeHodina(opts.casOdjezdu)) return false;
  if (opts.dnes > opts.odjezd) return false;
  if (opts.predano) return true;
  const denPred = posunDen(opts.odjezd, -1);
  return opts.dnes === opts.odjezd || opts.dnes === denPred;
}

export function ukazatCasNaKarte(odjezd: string | null, dnes: string): boolean {
  if (!odjezd) return false;
  return dnes === odjezd || dnes === posunDen(odjezd, -1);
}

/**
 * Rámeček odjezdu.
 * Po odemčení průvodce / předání po celý pobyt.
 * Jinak od poledne den před odjezdem (starší chování).
 */
export function ukazatRamecekOdjezdu(
  odjezd: string | null,
  now = new Date(),
  ubytovan = false,
  odemceno = false,
): boolean {
  if (!odjezd) return false;
  const dnes = denPraha(now);
  if (dnes > odjezd) return false;
  if (ubytovan || odemceno) return true;
  if (dnes === odjezd) return true;
  return dnes === posunDen(odjezd, -1) && hodinaPraha(now) >= HODINA_RAMCEKU_ODJEZDU;
}

export const TEXT_ODJEZDU: Record<
  GuideLang,
  {
    nadpisZitra: string;
    nadpisDnes: string;
    nadpisJindy: string;
    poznamka: string;
    ulozit: string;
    zmenit: string;
    radek: string;
  }
> = {
  cs: {
    nadpisZitra: 'V kolik zítra odjíždíte?',
    nadpisDnes: 'V kolik dnes odjíždíte?',
    nadpisJindy: 'V kolik odjíždíte?',
    poznamka: 'Pozdější čas jen po domluvě.',
    ulozit: 'Uložit',
    zmenit: 'změnit',
    radek: 'Odjezd',
  },
  en: {
    nadpisZitra: 'What time are you leaving tomorrow?',
    nadpisDnes: 'What time are you leaving today?',
    nadpisJindy: 'What time are you leaving?',
    poznamka: 'A later time only by agreement.',
    ulozit: 'Save',
    zmenit: 'change',
    radek: 'Departure',
  },
  de: {
    nadpisZitra: 'Um wie viel Uhr reisen Sie morgen ab?',
    nadpisDnes: 'Um wie viel Uhr reisen Sie heute ab?',
    nadpisJindy: 'Um wie viel Uhr reisen Sie ab?',
    poznamka: 'Eine spätere Zeit nur nach Absprache.',
    ulozit: 'Speichern',
    zmenit: 'ändern',
    radek: 'Abreise',
  },
  pl: {
    nadpisZitra: 'O której jutro wyjeżdżacie?',
    nadpisDnes: 'O której dziś wyjeżdżacie?',
    nadpisJindy: 'O której wyjeżdżacie?',
    poznamka: 'Późniejsza godzina tylko po uzgodnieniu.',
    ulozit: 'Zapisz',
    zmenit: 'zmień',
    radek: 'Wyjazd',
  },
  uk: {
    nadpisZitra: 'О котрій завтра виїжджаєте?',
    nadpisDnes: 'О котрій сьогодні виїжджаєте?',
    nadpisJindy: 'О котрій виїжджаєте?',
    poznamka: 'Пізніший час лише за домовленістю.',
    ulozit: 'Зберегти',
    zmenit: 'змінити',
    radek: 'Виїзд',
  },
  'zh-Hant': {
    nadpisZitra: '明天幾點離開？',
    nadpisDnes: '今天幾點離開？',
    nadpisJindy: '幾點離開？',
    poznamka: '更晚的時間需要先說好。',
    ulozit: '儲存',
    zmenit: '更改',
    radek: '退房',
  },
  es: {
    nadpisZitra: '¿A qué hora se van mañana?',
    nadpisDnes: '¿A qué hora se van hoy?',
    nadpisJindy: '¿A qué hora se van?',
    poznamka: 'Una hora más tarde solo con acuerdo.',
    ulozit: 'Guardar',
    zmenit: 'cambiar',
    radek: 'Salida',
  },
  fr: {
    nadpisZitra: 'À quelle heure partez-vous demain ?',
    nadpisDnes: 'À quelle heure partez-vous aujourd\'hui ?',
    nadpisJindy: 'À quelle heure partez-vous ?',
    poznamka: 'Une heure plus tardive seulement après accord.',
    ulozit: 'Enregistrer',
    zmenit: 'modifier',
    radek: 'Départ',
  },
  it: {
    nadpisZitra: 'A che ora partite domani?',
    nadpisDnes: 'A che ora partite oggi?',
    nadpisJindy: 'A che ora partite?',
    poznamka: 'Un orario più tardi solo su accordo.',
    ulozit: 'Salva',
    zmenit: 'cambia',
    radek: 'Partenza',
  },
  pt: {
    nadpisZitra: 'A que horas saem amanhã?',
    nadpisDnes: 'A que horas saem hoje?',
    nadpisJindy: 'A que horas saem?',
    poznamka: 'Uma hora mais tarde só por acordo.',
    ulozit: 'Guardar',
    zmenit: 'alterar',
    radek: 'Saída',
  },
  sv: {
    nadpisZitra: 'Vilken tid åker ni i morgon?',
    nadpisDnes: 'Vilken tid åker ni i dag?',
    nadpisJindy: 'Vilken tid åker ni?',
    poznamka: 'En senare tid bara efter överenskommelse.',
    ulozit: 'Spara',
    zmenit: 'ändra',
    radek: 'Avresa',
  },
  hu: {
    nadpisZitra: 'Hánykor utaznak el holnap?',
    nadpisDnes: 'Hánykor utaznak el ma?',
    nadpisJindy: 'Hánykor utaznak el?',
    poznamka: 'Későbbi időpont csak megbeszélés után.',
    ulozit: 'Mentés',
    zmenit: 'módosít',
    radek: 'Elutazás',
  },
  da: {
    nadpisZitra: 'What time are you leaving tomorrow?',
    nadpisDnes: 'What time are you leaving today?',
    nadpisJindy: 'What time are you leaving?',
    poznamka: 'A later time only by agreement.',
    ulozit: 'Save',
    zmenit: 'change',
    radek: 'Departure',
  },
  fi: {
    nadpisZitra: 'What time are you leaving tomorrow?',
    nadpisDnes: 'What time are you leaving today?',
    nadpisJindy: 'What time are you leaving?',
    poznamka: 'A later time only by agreement.',
    ulozit: 'Save',
    zmenit: 'change',
    radek: 'Departure',
  },
};

function sklon(n: number, jeden: string, dva: string, pet: string): string {
  if (n === 1) return `1 ${jeden}`;
  if (n >= 2 && n <= 4) return `${n} ${dva}`;
  return `${n} ${pet}`;
}

/** Jména do push (max 4), ať majitel ví, ke komu to patří. */
function seznamHostu(
  hoste: Pick<RezervaceRecord, 'apartman' | 'jmeno' | 'rezervace' | 'casOdjezdu'>[],
): string {
  const kusy = hoste.slice(0, 4).map((h) => {
    const kdo = popis(h);
    return jeHodina(h.casOdjezdu) ? `${kdo} ${zobrazCas(h.casOdjezdu)}` : `${kdo} (bez času)`;
  });
  if (hoste.length > 4) kusy.push('a další');
  return kusy.join(', ');
}

export function textVecer(
  hoste: Pick<RezervaceRecord, 'apartman' | 'jmeno' | 'rezervace' | 'casOdjezdu'>[],
): string {
  const n = hoste.length;
  return `Zítra odjíždí ${sklon(n, 'host', 'hosté', 'hostů')}: ${seznamHostu(hoste)}. Pošlete dotaz na odjezd.`;
}

export function textPripominky(
  hoste: Pick<RezervaceRecord, 'apartman' | 'jmeno' | 'rezervace' | 'casOdjezdu'>[],
): string {
  const n = hoste.length;
  const komu = n === 1 ? '1 hostu' : `${n} hostům`;
  return `${komu} jste ještě neposlali dotaz na odjezd: ${seznamHostu(hoste)}.`;
}

export function textPulHodiny(rec: Pick<RezervaceRecord, 'apartman' | 'jmeno' | 'rezervace' | 'casOdjezdu'>, polozky: PolozkaDluhu[]): string {
  const cas = jeHodina(rec.casOdjezdu) ? zobrazCas(rec.casOdjezdu) : '';
  const zaklad = `${popis(rec)} odjíždí v ${cas} (za půl hodiny)`;
  const dluh = textRozpisu(polozky);
  return dluh ? `${zaklad}, dluží ${dluh}` : zaklad;
}

export function textHostUlozil(rec: Pick<RezervaceRecord, 'apartman' | 'jmeno' | 'rezervace'>, cas: string): string {
  return `${popis(rec)} odjede v ${zobrazCas(cas)}`;
}

export function textSouhrnu(radky: { rec: Pick<RezervaceRecord, 'apartman' | 'jmeno' | 'rezervace'>; polozky: PolozkaDluhu[] }[]): string {
  const kusy = radky.map((r) => `${popis(r.rec)} ${textRozpisu(r.polozky)}`);
  return `Dnes odjíždí a dluží: ${kusy.join(' · ')}`;
}

export function seradOdjezdy<T extends { apartman: AptId | null; jmeno?: string | null }>(radky: T[]): T[] {
  return [...radky].sort((a, b) => {
    const pa = a.apartman ? PORADI_APT[a.apartman] ?? 9 : 9;
    const pb = b.apartman ? PORADI_APT[b.apartman] ?? 9 : 9;
    if (pa !== pb) return pa - pb;
    return (a.jmeno || '').localeCompare(b.jmeno || '', 'cs');
  });
}

function odjizdi(rec: RezervaceRecord, den: string): boolean {
  return rec.stav !== 'zruseno' && !rec.nedojezdKdy && rec.odjezd === den;
}

export function hosteNaDen(list: RezervaceRecord[], den: string): RezervaceRecord[] {
  return seradOdjezdy(list.filter((r) => odjizdi(r, den)));
}

/**
 * Ještě potřebuje Dotaz na odjezd.
 * Když už čas známe (host nebo majitel), psát hostovi není potřeba.
 */
export function chybiDotaz(rec: RezervaceRecord): boolean {
  if (jeHodina(rec.casOdjezdu)) return false;
  return !rec.odjezdDotaz;
}

export function klicOdjezdu(rec: Pick<RezervaceRecord, 'odjezd' | 'casOdjezdu'>): string | null {
  if (!rec.odjezd || !jeHodina(rec.casOdjezdu)) return null;
  return `${rec.odjezd} ${rec.casOdjezdu}`;
}

export function maUpozornitPul(rec: RezervaceRecord, now = new Date()): boolean {
  if (rec.stav === 'zruseno' || rec.nedojezdKdy || rec.prevzatoKdy) return false;
  if (rec.odjezd && rec.odjezd < denPraha(now)) return false;
  const klic = klicOdjezdu(rec);
  if (!klic || !rec.odjezd || !jeHodina(rec.casOdjezdu)) return false;
  if (rec.odjezdPushPul === klic) return false;
  const [hodina, minuta] = rec.casOdjezdu.split(':').map(Number);
  const odjezd = casVPraze(rec.odjezd, hodina, minuta);
  const od = new Date(odjezd.getTime() - PREDSTIH_ODJEZDU_MIN * 60_000);
  return now >= od && now < odjezd;
}

export function prazdnyOdjezdBeh(): OdjezdBeh {
  return {
    vecer: null,
    pripominka: null,
    rano: null,
    uklid: null,
    pondeli: null,
    pohoda: null,
    podekovani: null,
    fakturyPoledne: null,
    fakturyRano: null,
    shrnutiRano: null,
  };
}

export function nactiOdjezdBeh(raw: unknown): OdjezdBeh {
  const b = raw && typeof raw === 'object' ? (raw as OdjezdBeh) : prazdnyOdjezdBeh();
  const den = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  const uklid =
    typeof b.uklid === 'string' && /^\d{4}-\d{2}-\d{2}:(?:V[1-5](?:,V[1-5])*)?$/.test(b.uklid) ? b.uklid : null;
  return {
    vecer: den(b.vecer),
    pripominka: den(b.pripominka),
    rano: den(b.rano),
    uklid,
    pondeli: den(b.pondeli),
    pohoda: den(b.pohoda),
    podekovani: den(b.podekovani),
    fakturyPoledne: den(b.fakturyPoledne),
    fakturyRano: den(b.fakturyRano),
    shrnutiRano: den(b.shrnutiRano),
  };
}

