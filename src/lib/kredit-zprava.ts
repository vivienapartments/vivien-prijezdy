/**
 * E-mail po připsání kreditu. Jednou, až je apartmán po kamarádovi převzatý zpět.
 * Když doporučitel sám bydlí, odejde až den po jeho odjezdu.
 * Testovací režim jde jen na info@vivienapartments.cz.
 */

import type { DoporucitelKarta } from './doporucitel-karta';
import {
  cekajiciKreditZpravy,
  poznacKreditZpravu,
  smazKreditZpravu,
} from './doporucitel-karta';
import { formatKc } from './kalendar-texty';
import { ceskyVokativ } from './osloveni';
import { htmlZpravaPoptavkyHostovi } from './poptavka-potvrzeni-email';
import { formatDatumPoptavky } from './poptavka-texty';
import { jeRelayEmail } from './staly-host';
import type { ProcessStore, RezervaceRecord } from './store';
import type { GuideLang } from './types';
import { adresaKlub } from './verejna-adresa';

export const EMAIL_KREDITU_TEST = 'info@vivienapartments.cz';

type Zprava = NonNullable<DoporucitelKarta['kreditZprava']>;

type TextMailu = {
  predmet: (kc: string) => string;
  tela: (o: { osloveni: string; kamarad: string; kc: string; datum: string }) => string;
  tlacitko: string;
  napiste: string;
  podpis: string;
};

const TEXT: Record<GuideLang, TextMailu> = {
  cs: {
    predmet: (kc) => `Máte kredit ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Dobrý den, ${osloveni},\n\nDíky vašemu doporučení u nás bydlel nový host – ${kamarad}.\n\nNa vaši kartu VIVIEN Club jsme připsali kredit ${kc}. Odečteme ho z vašeho příštího přímého pobytu.${datum ? `\n\nPlatí do ${datum}.` : ''}`,
    tlacitko: 'Otevřít kartu ›',
    napiste: 'Napište nebo zavolejte',
    podpis: 'Nikol a rodina VIVIEN',
  },
  en: {
    predmet: (kc) => `You have ${kc} credit · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Hello ${osloveni},\n\nThanks to your recommendation, a new guest stayed with us – ${kamarad}.\n\nWe have added ${kc} credit to your VIVIEN Club card. We will deduct it from your next direct stay.${datum ? `\n\nValid until ${datum}.` : ''}`,
    tlacitko: 'Open card ›',
    napiste: 'Write or call',
    podpis: 'Nikol and the VIVIEN family',
  },
  de: {
    predmet: (kc) => `Sie haben ${kc} Guthaben · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Guten Tag, ${osloveni},\n\nDank Ihrer Empfehlung hat bei uns ein neuer Gast gewohnt – ${kamarad}.\n\nAuf Ihre Karte VIVIEN Club haben wir ${kc} Guthaben geschrieben. Wir ziehen es von Ihrem nächsten direkten Aufenthalt ab.${datum ? `\n\nGültig bis ${datum}.` : ''}`,
    tlacitko: 'Karte öffnen ›',
    napiste: 'Schreiben Sie uns oder rufen Sie an',
    podpis: 'Nikol und Familie VIVIEN',
  },
  pl: {
    predmet: (kc) => `Mają Państwo kredyt ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Dzień dobry, ${osloveni},\n\nDzięki Państwa poleceniu mieszkał u nas nowy gość – ${kamarad}.\n\nNa kartę VIVIEN Club dopisaliśmy kredyt ${kc}. Odejmiemy go od następnego bezpośredniego pobytu.${datum ? `\n\nWażny do ${datum}.` : ''}`,
    tlacitko: 'Otwórz kartę ›',
    napiste: 'Napiszcie lub zadzwońcie',
    podpis: 'Nikol and the VIVIEN family',
  },
  uk: {
    predmet: (kc) => `У вас кредит ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Добрий день, ${osloveni},\n\nЗавдяки вашій рекомендації у нас жив новий гість – ${kamarad}.\n\nНа картку VIVIEN Club ми нарахували кредит ${kc}. Віднімемо його від наступного прямого проживання.${datum ? `\n\nДіє до ${datum}.` : ''}`,
    tlacitko: 'Відкрити картку ›',
    napiste: 'Напишіть або зателефонуйте',
    podpis: 'Nikol and the VIVIEN family',
  },
  'zh-Hant': {
    predmet: (kc) => `您有點數 ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `${osloveni}，您好，\n\n因為您的推薦，有一位新旅客住在我們這裡 – ${kamarad}.\n\n我們已在您的 VIVIEN Club 卡上記入點數 ${kc}。下次直接預訂時會扣除。${datum ? `\n\n有效期至 ${datum}。` : ''}`,
    tlacitko: '打開卡片 ›',
    napiste: '寫信或致電',
    podpis: 'Nikol and the VIVIEN family',
  },
  es: {
    predmet: (kc) => `Tienen un crédito de ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Buenos días, ${osloveni},\n\nGracias a su recomendación se alojó con nosotros un nuevo huésped – ${kamarad}.\n\nHemos anotado un crédito de ${kc} en su tarjeta VIVIEN Club. Lo descontaremos de su próxima estancia directa.${datum ? `\n\nVálido hasta el ${datum}.` : ''}`,
    tlacitko: 'Abrir la tarjeta ›',
    napiste: 'Escríbannos o llamen',
    podpis: 'Nikol and the VIVIEN family',
  },
  fr: {
    predmet: (kc) => `Vous avez un crédit de ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Bonjour ${osloveni},\n\nGrâce à votre recommandation, un nouveau client a séjourné chez nous – ${kamarad}.\n\nNous avons inscrit un crédit de ${kc} sur votre carte VIVIEN Club. Nous le déduirons de votre prochain séjour direct.${datum ? `\n\nValable jusqu’au ${datum}.` : ''}`,
    tlacitko: 'Ouvrir la carte ›',
    napiste: 'Écrivez-nous ou appelez',
    podpis: 'Nikol and the VIVIEN family',
  },
  it: {
    predmet: (kc) => `Avete un credito di ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Buongiorno ${osloveni},\n\nGrazie alla vostra segnalazione ha soggiornato da noi un nuovo ospite – ${kamarad}.\n\nAbbiamo accreditato ${kc} sulla vostra carta VIVIEN Club. Lo scaleremo dal prossimo soggiorno diretto.${datum ? `\n\nValido fino al ${datum}.` : ''}`,
    tlacitko: 'Apri la carta ›',
    napiste: 'Scrivete o chiamate',
    podpis: 'Nikol and the VIVIEN family',
  },
  pt: {
    predmet: (kc) => `Têm um crédito de ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Bom dia, ${osloveni},\n\nGraças à vossa recomendação ficou connosco um novo hóspede – ${kamarad}.\n\nRegistámos um crédito de ${kc} no vosso cartão VIVIEN Club. Descontamos na próxima estadia direta.${datum ? `\n\nVálido até ${datum}.` : ''}`,
    tlacitko: 'Abrir o cartão ›',
    napiste: 'Escrevam ou liguem',
    podpis: 'Nikol and the VIVIEN family',
  },
  sv: {
    predmet: (kc) => `Ni har ${kc} i kredit · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Hej ${osloveni},\n\nTack vare er rekommendation bodde en ny gäst hos oss – ${kamarad}.\n\nVi har lagt ${kc} i kredit på ert VIVIEN Club-kort. Vi drar av det från er nästa direkta vistelse.${datum ? `\n\nGäller till ${datum}.` : ''}`,
    tlacitko: 'Öppna kortet ›',
    napiste: 'Skriv eller ring',
    podpis: 'Nikol and the VIVIEN family',
  },
  hu: {
    predmet: (kc) => `Van ${kc} kreditjük · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Jó napot, ${osloveni},\n\nAz Önök ajánlására új vendég lakott nálunk – ${kamarad}.\n\nA VIVIEN Club kártyájukra ${kc} kreditet írtunk. A következő közvetlen tartózkodásból vonjuk le.${datum ? `\n\nÉrvényes eddig: ${datum}.` : ''}`,
    tlacitko: 'Kártya megnyitása ›',
    napiste: 'Írjanak vagy hívjanak',
    podpis: 'Nikol and the VIVIEN family',
  },
  da: {
    predmet: (kc) => `I har ${kc} i kredit · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Goddag ${osloveni},\n\nTakket være jeres anbefaling boede en ny gæst hos os – ${kamarad}.\n\nVi har skrevet ${kc} i kredit på jeres VIVIEN Club-kort. Vi trækker det fra jeres næste direkte ophold.${datum ? `\n\nGyldig til ${datum}.` : ''}`,
    tlacitko: 'Åbn kortet ›',
    napiste: 'Skriv eller ring',
    podpis: 'Nikol and the VIVIEN family',
  },
  fi: {
    predmet: (kc) => `Teillä on krediittiä ${kc} · VIVIEN Club`,
    tela: ({ osloveni, kamarad, kc, datum }) =>
      `Hyvää päivää ${osloveni},\n\nSuosituksenne ansiosta meillä yöpyi uusi vieras – ${kamarad}.\n\nKirjasimme ${kc} krediittiä VIVIEN Club -kortillenne. Vähennämme sen seuraavasta suorasta yöpymisestä.${datum ? `\n\nVoimassa ${datum} asti.` : ''}`,
    tlacitko: 'Avaa kortti ›',
    napiste: 'Kirjoittakaa tai soittakaa',
    podpis: 'Nikol and the VIVIEN family',
  },
};

function jazyk(lang: GuideLang | null | undefined): GuideLang {
  return lang && TEXT[lang] ? lang : 'en';
}

function osloveniPro(jmeno: string, lang: GuideLang): string {
  const prvni = jmeno.trim().split(/\s+/)[0] || '';
  if (!prvni) return lang === 'cs' ? 'dobrý den' : '';
  if (lang === 'cs') return ceskyVokativ(prvni) || prvni;
  return prvni;
}

function prahaYmd(ted: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Prague',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(ted);
}

function denPo(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return ymd;
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10);
}

function testRezim(): boolean {
  return (process.env.TEST_REZIM ?? '1') !== '0';
}

export function pripravKreditMail(opts: {
  email: string;
  jmeno: string;
  kamarad: string;
  castka: number;
  platnostDo: string;
  jazyk: GuideLang | null;
  tajnyKlic: string;
  testMode?: boolean;
}): { na: string; predmet: string; text: string; html: string } | null {
  const email = opts.email.trim();
  if (!email || !email.includes('@') || jeRelayEmail(email)) return null;
  if (opts.castka <= 0) return null;
  const l = jazyk(opts.jazyk);
  const t = TEXT[l];
  const kc = formatKc(opts.castka);
  const osloveni = osloveniPro(opts.jmeno, l);
  const kamarad = opts.kamarad.trim() || (l === 'cs' ? 'Váš host' : 'Your guest');
  const datum = opts.platnostDo ? formatDatumPoptavky(opts.platnostDo, l) : '';
  const testMode = opts.testMode ?? testRezim();
  const predmet = testMode
    ? `[TEST pro: ${opts.jmeno.trim() || kamarad}]`
    : t.predmet(kc);
  const text = t.tela({ osloveni: osloveni || (l === 'cs' ? 'dobrý den' : 'there'), kamarad, kc, datum });
  const url = `${adresaKlub()}/klub?k=${encodeURIComponent(opts.tajnyKlic)}`;
  const tel = '+420 604 692 573';
  const patickaHtml = `<tr><td style="padding:14px 24px 4px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.45;color:#b7aa98;text-align:center;">${t.napiste}<br><a href="tel:+420604692573" style="color:#c9a84c;text-decoration:none;white-space:nowrap;font-weight:700;">${tel.replaceAll(' ', '&nbsp;')}</a></td></tr><tr><td style="padding:8px 24px 22px;font-family:Georgia,'Times New Roman',serif;font-size:16px;font-style:italic;color:#c9a84c;text-align:center;">${t.podpis}</td></tr>`;
  const html = htmlZpravaPoptavkyHostovi({
    predmet,
    nadpis: 'VIVIEN Club',
    text,
    tlacitko: { text: t.tlacitko, url },
    patickaHtml,
    lang: l,
  });
  return { na: testMode ? EMAIL_KREDITU_TEST : email, predmet, text, html };
}

async function odesliPripraveny(mail: {
  na: string;
  predmet: string;
  text: string;
  html: string;
}): Promise<boolean> {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_HESLO?.trim();
  if (!user || !pass || pass.startsWith('SEM_NAPIS')) return false;
  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: 'smtp.seznam.cz',
      port: 465,
      secure: true,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: `VIVIEN Apartments <${user}>`,
      to: mail.na,
      subject: mail.predmet,
      text: mail.text,
      html: mail.html,
    });
    return true;
  } catch {
    return false;
  }
}

async function odjezdKdyzBydli(
  store: ProcessStore,
  rezervace: string[],
  dnes: string,
): Promise<string | null> {
  let odjezd: string | null = null;
  for (const id of rezervace) {
    let rec: RezervaceRecord | null = null;
    try {
      rec = await store.getRezervace(id);
    } catch {
      rec = null;
    }
    if (!rec) continue;
    const prijezd = (rec.prijezd || '').slice(0, 10);
    const konec = (rec.odjezd || '').slice(0, 10);
    if (!prijezd || !konec) continue;
    if (prijezd <= dnes && dnes <= konec && (!odjezd || konec > odjezd)) odjezd = konec;
  }
  return odjezd;
}

function jeTestBeh(): boolean {
  return process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);
}

/** Po úspěšném připsání. Duplicita sem nepatří. */
export async function ohlasNovyKredit(
  store: ProcessStore,
  dop: DoporucitelKarta,
  opts: { castka: number; kamarad: string; platnostDo: string; tajnyKlic: string },
): Promise<void> {
  if (jeTestBeh()) return;
  if (opts.castka <= 0) return;
  const pripraveno = pripravKreditMail({
    email: dop.email,
    jmeno: dop.jmeno,
    kamarad: opts.kamarad,
    castka: opts.castka,
    platnostDo: opts.platnostDo,
    jazyk: dop.jazyk,
    tajnyKlic: opts.tajnyKlic,
  });
  if (!pripraveno) return;
  const dnes = prahaYmd();
  const bydliDo = await odjezdKdyzBydli(store, dop.rezervace || [], dnes);
  const zprava: Zprava = {
    castka: opts.castka,
    kamarad: opts.kamarad,
    osloveni: dop.jmeno || '',
    platnostDo: opts.platnostDo,
    tajnyKlic: opts.tajnyKlic,
    poslatPo: bydliDo ? denPo(bydliDo) : dnes,
  };
  if (bydliDo) {
    await poznacKreditZpravu(store, dop.kod, zprava);
    return;
  }
  const odeslano = await odesliPripraveny(pripraveno);
  if (!odeslano) await poznacKreditZpravu(store, dop.kod, zprava);
}

/** Cron: pošle zprávy, které čekaly na odjezd doporučitele. */
export async function odesliOdlozeneKreditZpravy(store: ProcessStore): Promise<void> {
  if (jeTestBeh()) return;
  const karty = await cekajiciKreditZpravy(store);
  const dnes = prahaYmd();
  for (const karta of karty) {
    const z = karta.kreditZprava;
    if (!z || (z.poslatPo && z.poslatPo > dnes)) continue;
    const bydliDo = await odjezdKdyzBydli(store, karta.rezervace || [], dnes);
    if (bydliDo) {
      await poznacKreditZpravu(store, karta.kod, { ...z, poslatPo: denPo(bydliDo) });
      continue;
    }
    const mail = pripravKreditMail({
      email: karta.email,
      jmeno: z.osloveni || karta.jmeno,
      kamarad: z.kamarad,
      castka: z.castka,
      platnostDo: z.platnostDo,
      jazyk: karta.jazyk,
      tajnyKlic: z.tajnyKlic || karta.tajnyKlic,
    });
    if (!mail) {
      await smazKreditZpravu(store, karta.kod);
      continue;
    }
    const odeslano = await odesliPripraveny(mail);
    if (odeslano) await smazKreditZpravu(store, karta.kod);
  }
}
