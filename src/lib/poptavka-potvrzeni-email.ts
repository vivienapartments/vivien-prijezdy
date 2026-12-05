import { randomBytes } from 'crypto';
import { htmlTlacitkoRecenze } from './recenze-odkaz';
import { GUIDE_LANGS, type GuideLang } from './types';
import { adresaKlub, OSTRA_ADRESA_ZALOHA } from './verejna-adresa';

const OSTRA_ASSET = OSTRA_ADRESA_ZALOHA;

function jazyk(lang?: GuideLang | null): GuideLang {
  return lang && GUIDE_LANGS.includes(lang) ? lang : 'cs';
}

/** Majitel 28. 11. 2026: verze 4 (box vedle sebe + telefon). */
export const POPTAVKA_EMAIL_VERZE_VYCHOZI = 4 as PoptavkaEmailVerze;

export type PoptavkaEmailVerze = 1 | 2 | 3 | 4;

function esc(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function odstavceHtml(text: string, align: 'justify' | 'center' | 'left' = 'justify'): string {
  return text
    .split(/\n\s*\n/)
    .map((blok) => blok.trim())
    .filter(Boolean)
    .map((blok) => {
      const vnitr = esc(blok).replaceAll('\n', '<br>');
      return `<p style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#e8dfc8;text-align:${align};">${vnitr}</p>`;
    })
    .join('');
}

const BOX_LAB: Record<GuideLang, { termin: string; apartman: string; cena: string }> = {
  cs: { termin: 'Termín', apartman: 'Apartmán', cena: 'Cena' },
  en: { termin: 'Dates', apartman: 'Apartment', cena: 'Price' },
  de: { termin: 'Termin', apartman: 'Apartment', cena: 'Preis' },
  pl: { termin: 'Termin', apartman: 'Apartament', cena: 'Cena' },
  uk: { termin: 'Термін', apartman: 'Апартамент', cena: 'Ціна' },
  'zh-Hant': { termin: '日期', apartman: '公寓', cena: '價格' },
  es: { termin: 'Fechas', apartman: 'Apartamento', cena: 'Precio' },
  fr: { termin: 'Dates', apartman: 'Appartement', cena: 'Prix' },
  it: { termin: 'Date', apartman: 'Appartamento', cena: 'Prezzo' },
  pt: { termin: 'Datas', apartman: 'Apartamento', cena: 'Preço' },
  sv: { termin: 'Datum', apartman: 'Lägenhet', cena: 'Pris' },
  hu: { termin: 'Időpont', apartman: 'Apartman', cena: 'Ár' },
  da: { termin: 'Datoer', apartman: 'Lejlighed', cena: 'Pris' },
  fi: { termin: 'Ajankohta', apartman: 'Huoneisto', cena: 'Hinta' },
};

function souhrnBox(
  opts: { termin?: string; apartman?: string; cena?: string },
  sans: string,
  layout: 'sloupec' | 'rada',
  lang: GuideLang = 'cs',
): string {
  const lab = BOX_LAB[jazyk(lang)] || BOX_LAB.en;
  const polozky: { lab: string; val: string; zlata?: boolean }[] = [];
  if (opts.termin) polozky.push({ lab: lab.termin, val: opts.termin });
  if (opts.apartman) polozky.push({ lab: lab.apartman, val: opts.apartman });
  if (opts.cena) polozky.push({ lab: lab.cena, val: opts.cena, zlata: true });
  if (!polozky.length) return '';

  if (layout === 'rada') {
    const bunky = polozky
      .map(
        (p, i) => `<td style="width:33%;vertical-align:top;padding:${i === 0 ? '0 8px 0 0' : i === polozky.length - 1 ? '0 0 0 8px' : '0 8px'};font-family:${sans};font-size:13px;line-height:1.4;text-align:center;">
        <div style="color:#b7aa98;margin-bottom:4px;">${esc(p.lab)}</div>
        <div style="color:${p.zlata ? '#c9a84c' : '#efe6d8'};font-size:15px;font-weight:700;">${esc(p.val)}</div>
      </td>`,
      )
      .join('');
    return `<tr><td style="padding:8px 20px 4px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#15110e;border:1px solid #3d342a;border-radius:10px;">
        <tr><td style="padding:14px 10px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>${bunky}</tr></table></td></tr>
      </table>
    </td></tr>`;
  }

  const radky = polozky
    .map(
      (p, i) => `<div style="${i ? 'margin-top:12px;' : ''}">
      <span style="color:#b7aa98;font-size:13px;">${esc(p.lab)}</span><br>
      <strong style="color:${p.zlata ? '#c9a84c' : '#efe6d8'};font-size:16px;font-weight:700;">${esc(p.val)}</strong>
    </div>`,
    )
    .join('');
  return `<tr><td style="padding:10px 24px;font-family:${sans};line-height:1.45;">
    <div style="background:#15110e;border:1px solid #3d342a;border-radius:10px;padding:16px 18px;">${radky}</div>
  </td></tr>`;
}

/**
 * Hezký HTML mail potvrzení / NEJDE.
 * Fotka nese značku. Bez druhého loga + jména pod sebou.
 * Fakta (termín, apartmán, cena) jsou v boxu. Tělo je krátké, bez opakování.
 */
export function htmlZpravaPoptavkyHostovi(opts: {
  /** Předmět ve schránce (title). */
  predmet: string;
  /** Nadpis v mailu. Když chybí, vezme se z předmětu bez „VIVIEN Apartments, “. */
  nadpis?: string;
  text: string;
  jmeno?: string;
  termin?: string;
  apartman?: string;
  cena?: string;
  /** Jednoduchý box (např. sleva u pozvánky). Prázdné lab = jen hodnota. */
  infoBox?: { lab: string; val: string } | null;
  /** Hotový HTML řádek místo infoBox (pozvánka verze 3). */
  infoHtml?: string | null;
  /** Zlaté kulaté tlačítko (pozvánka → formulář). */
  tlacitko?: { text: string; url: string } | null;
  /** Blok pod tlačítkem (např. VIVIEN Klub). */
  poTlacitkuHtml?: string | null;
  /** Vlastní patička (telefon + podpis). Když je, výchozí se nepoužije. */
  patickaHtml?: string | null;
  verze?: PoptavkaEmailVerze;
  telefonHostum?: string;
  lang?: GuideLang | null;
}): string {
  const l = jazyk(opts.lang);
  const verze = opts.verze ?? POPTAVKA_EMAIL_VERZE_VYCHOZI;
  const hlavicka = `${OSTRA_ASSET}/email/hlavicka-tip.jpg`;
  const serif = "Georgia,'Times New Roman',serif";
  const sans = 'Arial,Helvetica,sans-serif';
  const nadpis =
    (opts.nadpis || '').trim() ||
    opts.predmet.replace(/^\[TEST\]\s*/i, '').replace(/^VIVIEN Apartments,?\s*/i, '').trim() ||
    nadpisPotvrzeniPoptavky(l);

  const jmeno = (opts.jmeno || '').trim();
  const pozdravNadpis = jmeno ? `${esc(jmeno)},` : esc(nadpis);

  const radaVivien =
    verze === 2
      ? `<tr><td style="padding:16px 24px 0;font-family:${sans};text-align:center;font-size:12px;letter-spacing:0.14em;color:#c9a84c;text-transform:uppercase;">VIVIEN Apartments</td></tr>`
      : '';

  const nadpisBlok =
    verze === 3
      ? `<tr><td style="padding:20px 24px 4px;font-family:${serif};text-align:center;">
          <h1 style="margin:0;font-size:28px;line-height:1.25;font-weight:400;color:#c9a84c;">${pozdravNadpis}</h1>
          <div style="margin-top:8px;font-family:${sans};font-size:14px;color:#b7aa98;">${esc(nadpis)}</div>
        </td></tr>`
      : `<tr><td style="padding:${verze === 2 ? '10px' : '22px'} 24px 6px;font-family:${serif};text-align:center;">
          <h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:400;color:#c9a84c;">${esc(nadpis)}</h1>
        </td></tr>`;

  const layoutSouhrn = verze === 4 ? 'rada' : 'sloupec';
  /* Verze 4 má delší text: vlevo, ať e-mail neroztáhne mezery. */
  const textAlign = verze === 4 || verze === 2 ? 'left' : verze === 3 || verze === 1 ? 'center' : 'justify';

  const info =
    opts.infoHtml ||
    (opts.infoBox && opts.infoBox.val
      ? `<tr><td style="padding:8px 24px;font-family:${sans};">
          <div style="background:#15110e;border:1px solid #3d342a;border-radius:10px;padding:14px 16px;text-align:center;">
            ${
              opts.infoBox.lab
                ? `<div style="color:#b7aa98;font-size:13px;margin-bottom:4px;">${esc(opts.infoBox.lab)}</div>
            <div style="color:#c9a84c;font-size:17px;font-weight:700;">${esc(opts.infoBox.val)}</div>`
                : `<div style="color:#c9a84c;font-size:18px;line-height:1.35;font-weight:700;">${esc(opts.infoBox.val)}</div>`
            }
          </div>
        </td></tr>`
      : '');

  const tlac = opts.tlacitko?.url
    ? `<tr><td align="center" style="padding:16px 24px 8px;">
        <table role="presentation" cellspacing="0" cellpadding="0"><tr>
          <td align="center" style="background:#c9a84c;border-radius:28px;">
            <a href="${opts.tlacitko.url.trim().replaceAll('"', '%22')}" style="display:inline-block;padding:13px 26px;font-family:${sans};font-size:16px;line-height:1.3;color:#1a1510;text-decoration:none;border-radius:28px;font-weight:700;">${esc(opts.tlacitko.text || 'Otevřít')}</a>
          </td>
        </tr></table>
      </td></tr>`
    : '';

  const tel = (opts.telefonHostum || '+420 604 692 573').trim();
  const telHref = `tel:${tel.replace(/[^\d+]/g, '')}`;
  const telNbsp = esc(tel).replaceAll(' ', '&nbsp;');
  const napiste =
    l === 'de'
      ? 'Schreiben Sie uns oder rufen Sie an'
      : l === 'cs'
        ? 'Napište nebo zavolejte'
        : 'Write or call';
  const podpis =
    l === 'de' ? 'Nikol und Familie VIVIEN' : l === 'cs' ? 'Nikol a rodina VIVIEN' : 'Nikol and the VIVIEN family';
  const vychoziPaticka =
    opts.patickaHtml != null
      ? opts.patickaHtml
      : verze === 4
        ? `<tr><td style="padding:14px 24px 4px;font-family:${sans};font-size:15px;line-height:1.45;color:#b7aa98;text-align:center;">
          ${esc(napiste)}<br>
          <a href="${telHref}" style="color:#c9a84c;text-decoration:none;white-space:nowrap;font-weight:700;">${telNbsp}</a>
        </td></tr>
        <tr>
          <td style="padding:8px 24px 4px;font-family:${serif};font-size:16px;font-style:italic;color:#c9a84c;text-align:center;">
            ${esc(podpis)}
          </td>
        </tr>
        ${htmlTlacitkoRecenze(l, { sans, padding: '12px 24px 26px' })}`
        : `<tr>
          <td style="padding:8px 24px 4px;font-family:${serif};font-size:16px;font-style:italic;color:#c9a84c;text-align:center;">
            ${esc(podpis)}
          </td>
        </tr>
        ${htmlTlacitkoRecenze(l, { sans, padding: '12px 24px 26px' })}`;

  return `<!DOCTYPE html>
<html lang="${l}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(opts.predmet)}</title></head>
<body style="margin:0;padding:0;background:#0d0b0a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0d0b0a;">
    <tr>
      <td align="center" style="padding:16px 10px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#1c1712;border:1px solid #c9a84c;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:0;line-height:0;font-size:0;">
              <img src="${hlavicka}" width="560" alt="VIVIEN Apartments" style="display:block;width:100%;max-width:560px;height:auto;border:0;">
            </td>
          </tr>
          ${radaVivien}
          ${nadpisBlok}
          ${info}
          ${souhrnBox({ termin: opts.termin, apartman: opts.apartman, cena: opts.cena }, sans, layoutSouhrn, l)}
          <tr>
            <td style="padding:12px 24px 4px;">
              ${odstavceHtml(opts.text, textAlign)}
            </td>
          </tr>
          ${tlac}
          ${opts.poTlacitkuHtml || ''}
          ${vychoziPaticka}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

const PREDMET_POTVRZENI: Record<GuideLang, string> = {
  cs: 'VIVIEN Apartments, potvrzení termínu',
  en: 'VIVIEN Apartments · Your booking is confirmed',
  de: 'VIVIEN Apartments · Ihre Buchung ist bestätigt',
  pl: 'VIVIEN Apartments · Potwierdzenie terminu',
  uk: 'VIVIEN Apartments · Підтвердження терміну',
  'zh-Hant': 'VIVIEN Apartments · 訂房已確認',
  es: 'VIVIEN Apartments · Reserva confirmada',
  fr: 'VIVIEN Apartments · Réservation confirmée',
  it: 'VIVIEN Apartments · Prenotazione confermata',
  pt: 'VIVIEN Apartments · Reserva confirmada',
  sv: 'VIVIEN Apartments · Bokningen är bekräftad',
  hu: 'VIVIEN Apartments · Foglalás megerősítve',
  da: 'VIVIEN Apartments · Booking bekræftet',
  fi: 'VIVIEN Apartments · Varaus vahvistettu',
};

const PREDMET_NEJDE: Record<GuideLang, string> = {
  cs: 'VIVIEN Apartments, termín',
  en: 'VIVIEN Apartments · About your dates',
  de: 'VIVIEN Apartments · Zu Ihrem Termin',
  pl: 'VIVIEN Apartments · Termin',
  uk: 'VIVIEN Apartments · Термін',
  'zh-Hant': 'VIVIEN Apartments · 關於您的日期',
  es: 'VIVIEN Apartments · Sobre sus fechas',
  fr: 'VIVIEN Apartments · Au sujet de vos dates',
  it: 'VIVIEN Apartments · Circa le vostre date',
  pt: 'VIVIEN Apartments · Sobre as vossas datas',
  sv: 'VIVIEN Apartments · Om era datum',
  hu: 'VIVIEN Apartments · Az időpontról',
  da: 'VIVIEN Apartments · Om jeres datoer',
  fi: 'VIVIEN Apartments · Ajankohdasta',
};

export function predmetPotvrzeniPoptavky(
  testMode: boolean,
  lang: GuideLang | null = 'cs',
): string {
  const p = PREDMET_POTVRZENI[jazyk(lang)] || PREDMET_POTVRZENI.en;
  return testMode ? `[TEST] ${p}` : p;
}

export function predmetNejdePoptavky(
  testMode: boolean,
  lang: GuideLang | null = 'cs',
): string {
  const p = PREDMET_NEJDE[jazyk(lang)] || PREDMET_NEJDE.en;
  return testMode ? `[TEST] ${p}` : p;
}

const NADPIS_POTVRZENI: Record<GuideLang, string> = {
  cs: 'Potvrzení termínu',
  en: 'Booking confirmed',
  de: 'Buchung bestätigt',
  pl: 'Rezerwacja potwierdzona',
  uk: 'Бронювання підтверджено',
  'zh-Hant': '訂房已確認',
  es: 'Reserva confirmada',
  fr: 'Réservation confirmée',
  it: 'Prenotazione confermata',
  pt: 'Reserva confirmada',
  sv: 'Bokningen är bekräftad',
  hu: 'Foglalás megerősítve',
  da: 'Booking bekræftet',
  fi: 'Varaus vahvistettu',
};

const NADPIS_NEJDE: Record<GuideLang, string> = {
  cs: 'K vašemu termínu',
  en: 'About your dates',
  de: 'Zu Ihrem Termin',
  pl: 'W sprawie Waszego terminu',
  uk: 'Щодо вашого терміну',
  'zh-Hant': '關於您的日期',
  es: 'Sobre sus fechas',
  fr: 'Au sujet de vos dates',
  it: 'Circa le vostre date',
  pt: 'Sobre as vossas datas',
  sv: 'Om era datum',
  hu: 'Az időpontról',
  da: 'Om jeres datoer',
  fi: 'Ajankohdasta',
};

export function nadpisPotvrzeniPoptavky(lang: GuideLang | null = 'cs'): string {
  return NADPIS_POTVRZENI[jazyk(lang)] || NADPIS_POTVRZENI.en;
}

export function nadpisNejdePoptavky(lang: GuideLang | null = 'cs'): string {
  return NADPIS_NEJDE[jazyk(lang)] || NADPIS_NEJDE.en;
}

/**
 * Tělo e-mailu potvrzení (verze 4). Fakta jsou v boxu.
 * Podpis „Nikol a rodina VIVIEN“ je v patičce šablony, sem ho nedáváme.
 * CS schválil majitel 28. 11. 2026. DE 3. 12. 2026 (PROMPT-NEMCINA-OPRAVY).
 */
/** Tělo potvrzení podle německé stavby. cs a en beze změny. */
const TELE_POTVRZENI: Record<Exclude<GuideLang, 'cs' | 'en'>, { pozdrav: string; bez: string; stred: string; konec: string }> = {
  de: {
    pozdrav: 'Guten Tag',
    bez: 'Guten Tag,',
    stred: 'wir freuen uns, Ihre Buchung bei VIVIEN Apartments zu bestätigen.\n\nVor der Anreise bitten wir Sie noch, den Online-Check-in auszufüllen. Danach senden wir Ihnen automatisch Ihren persönlichen Gäste-Guide mit allen wichtigen Informationen zu Ihrem Aufenthalt.',
    konec: 'Wir freuen uns auf Sie.',
  },
  pl: {
    pozdrav: 'Dzień dobry',
    bez: 'Dzień dobry,',
    stred: 'z przyjemnością potwierdzamy Waszą rezerwację w VIVIEN Apartments.\n\nPrzed przyjazdem prosimy jeszcze o wypełnienie check-inu online. Potem wyślemy Wam automatycznie osobisty przewodnik ze wszystkimi ważnymi informacjami o pobycie.',
    konec: 'Czekamy na Was.',
  },
  uk: {
    pozdrav: 'Добрий день',
    bez: 'Добрий день,',
    stred: 'з радістю підтверджуємо ваше бронювання у VIVIEN Apartments.\n\nПеред приїздом просимо ще заповнити онлайн-реєстрацію. Після цього автоматично надішлемо особистий путівник з усією важливою інформацією про перебування.',
    konec: 'Чекаємо на вас.',
  },
  'zh-Hant': {
    pozdrav: '您好',
    bez: '您好，',
    stred: '我們很高興確認您在 VIVIEN Apartments 的訂房。\n\n入住前請先完成線上報到。完成後，我們會自動寄給您專屬入住指南，裡面有住宿所需的重要資訊。',
    konec: '期待與您見面。',
  },
  es: {
    pozdrav: 'Buenos días',
    bez: 'Buenos días,',
    stred: 'nos complace confirmar su reserva en VIVIEN Apartments.\n\nAntes de la llegada le pedimos que complete el check-in en línea. Después le enviaremos automáticamente su guía personal con toda la información importante de la estancia.',
    konec: 'Esperamos verle.',
  },
  fr: {
    pozdrav: 'Bonjour',
    bez: 'Bonjour,',
    stred: 'nous avons le plaisir de confirmer votre réservation aux VIVIEN Apartments.\n\nAvant l’arrivée, nous vous prions de remplir le check-in en ligne. Ensuite nous vous enverrons automatiquement votre guide personnel avec toutes les informations importantes du séjour.',
    konec: 'Nous nous réjouissons de vous accueillir.',
  },
  it: {
    pozdrav: 'Buongiorno',
    bez: 'Buongiorno,',
    stred: 'siamo lieti di confermare la vostra prenotazione presso VIVIEN Apartments.\n\nPrima dell’arrivo vi chiediamo di completare il check-in online. Poi vi invieremo automaticamente la guida personale con tutte le informazioni importanti del soggiorno.',
    konec: 'Vi aspettiamo.',
  },
  pt: {
    pozdrav: 'Bom dia',
    bez: 'Bom dia,',
    stred: 'temos o prazer de confirmar a vossa reserva nos VIVIEN Apartments.\n\nAntes da chegada pedimos que completem o check-in online. Depois enviamos automaticamente o vosso guia pessoal com toda a informação importante da estadia.',
    konec: 'Esperamos por vocês.',
  },
  sv: {
    pozdrav: 'Hej',
    bez: 'Hej,',
    stred: 'vi bekräftar gärna er bokning på VIVIEN Apartments.\n\nFöre ankomsten ber vi er fylla i onlineincheckningen. Därefter skickar vi automatiskt er personliga guide med all viktig information om vistelsen.',
    konec: 'Vi ser fram emot att ta emot er.',
  },
  hu: {
    pozdrav: 'Jó napot',
    bez: 'Jó napot,',
    stred: 'örömmel megerősítjük foglalásukat a VIVIEN Apartmentsben.\n\nÉrkezés előtt kérjük, töltsék ki az online bejelentkezést. Utána automatikusan elküldjük személyes útmutatójukat a tartózkodás minden fontos információjával.',
    konec: 'Várjuk Önöket.',
  },
  da: {
    pozdrav: 'Hej',
    bez: 'Hej,',
    stred: 'vi bekræfter gerne jeres booking hos VIVIEN Apartments.\n\nFør ankomsten beder vi jer udfylde online-check-in. Derefter sender vi automatisk jeres personlige guide med alle vigtige oplysninger om opholdet.',
    konec: 'Vi glæder os til at se jer.',
  },
  fi: {
    pozdrav: 'Hyvää päivää',
    bez: 'Hyvää päivää,',
    stred: 'vahvistamme mielellämme varauksenne VIVIEN Apartmentsissa.\n\nEnnen saapumista pyydämme teitä täyttämään sisäänkirjautumisen verkossa. Sen jälkeen lähetämme automaattisesti henkilökohtaisen oppaan, jossa on majoituksen tärkeät tiedot.',
    konec: 'Odotamme teitä.',
  },
};

export function textPotvrzeniProEmail(
  krestni: string,
  lang: GuideLang | null = 'cs',
): string {
  const l = jazyk(lang);
  const j = krestni.trim();
  if (l === 'en') {
    const pozdrav = j ? `Hello ${j},` : 'Hello,';
    return (
      `${pozdrav}\n\n` +
      `we are glad to confirm your booking at VIVIEN Apartments.\n\n` +
      `Before arrival, please complete the online check-in. After that we will automatically send your personal guest guide with all the important information for your stay.\n\n` +
      `We look forward to seeing you.`
    );
  }
  if (l === 'cs') {
    const jm = j || 'hosté';
    return (
      `Dobrý den, ${jm},\n\n` +
      `s radostí potvrzujeme Vaši rezervaci ve VIVIEN Apartments.\n\n` +
      `Před příjezdem Vás ještě poprosíme o dokončení online check-inu. Jakmile jej vyplníte, automaticky Vám zašleme osobního příjezdového průvodce, ve kterém najdete všechny potřebné informace k pobytu.\n\n` +
      `Těšíme se na setkání s Vámi.`
    );
  }
  const t = TELE_POTVRZENI[l];
  const pozdrav = j ? `${t.pozdrav}, ${j},` : t.bez;
  return `${pozdrav}\n\n${t.stred}\n\n${t.konec}`;
}

/** Tečka věty se za datum nedává, když už datum tečkou končí („12.–14. 12.“). */
function datumVeVete(n: string, konec: '.' | '。' = '.'): string {
  return /[.。]$/.test(n) ? n : `${n}${konec}`;
}

const TELE_NEJDE: Record<Exclude<GuideLang, 'cs' | 'en'>, { s: (n: string) => string; bez: string }> = {
  de: {
    s: (n) => `vielen Dank für Ihre Anfrage. Dieser Termin ist leider nicht mehr frei. Wir können Ihnen ${n} anbieten. Schreiben Sie uns gern, ob Ihnen das passt.`,
    bez: 'vielen Dank für Ihre Anfrage. Dieser Termin ist leider schon belegt. Gerne finden wir einen anderen. Schreiben Sie uns einfach, wann es Ihnen passen würde.',
  },
  pl: {
    s: (n) => `dziękujemy za zapytanie. Ten termin niestety nie jest już wolny. Możemy zaproponować ${datumVeVete(n)} Napiszcie, czy Wam to odpowiada.`,
    bez: 'dziękujemy za zapytanie. Ten termin jest niestety już zajęty. Chętnie znajdziemy inny. Napiszcie, kiedy by Wam pasowało.',
  },
  uk: {
    s: (n) => `дякуємо за запит. Цей термін, на жаль, уже не вільний. Можемо запропонувати ${datumVeVete(n)} Напишіть, чи вам це підходить.`,
    bez: 'дякуємо за запит. Цей термін, на жаль, уже зайнятий. Залюбки знайдемо інший. Напишіть, коли вам було б зручно.',
  },
  'zh-Hant': {
    s: (n) => `謝謝您的詢問。這個日期已經沒有空房。我們可以改為 ${datumVeVete(n, '。')}請告訴我們是否適合。`,
    bez: '謝謝您的詢問。這個日期已經訂滿。我們很樂意再找別的日期。請寫下什麼時候方便。',
  },
  es: {
    s: (n) => `gracias por su solicitud. Estas fechas ya no están libres. Podemos ofrecerle ${datumVeVete(n)} Escríbanos si le conviene.`,
    bez: 'gracias por su solicitud. Estas fechas ya están ocupadas. Con gusto buscamos otras. Escríbanos cuándo le vendría bien.',
  },
  fr: {
    s: (n) => `merci pour votre demande. Ces dates ne sont plus libres. Nous pouvons vous proposer ${datumVeVete(n)} Écrivez-nous si cela vous convient.`,
    bez: 'merci pour votre demande. Ces dates sont déjà prises. Nous trouverons volontiers d’autres dates. Écrivez-nous simplement quand cela vous conviendrait.',
  },
  it: {
    s: (n) => `grazie per la richiesta. Queste date non sono più libere. Possiamo proporvi ${datumVeVete(n)} Scriveteci se vi va bene.`,
    bez: 'grazie per la richiesta. Queste date sono già occupate. Troviamo volentieri altre date. Scriveteci quando vi farebbe comodo.',
  },
  pt: {
    s: (n) => `obrigado pelo pedido. Estas datas já não estão livres. Podemos propor ${datumVeVete(n)} Escrevam se vos serve.`,
    bez: 'obrigado pelo pedido. Estas datas já estão ocupadas. Encontramos outras com gosto. Escrevam quando vos convém.',
  },
  sv: {
    s: (n) => `tack för er förfrågan. Dessa datum är inte längre lediga. Vi kan erbjuda ${datumVeVete(n)} Skriv om det passar er.`,
    bez: 'tack för er förfrågan. Dessa datum är redan bokade. Vi hittar gärna andra. Skriv bara när det skulle passa er.',
  },
  hu: {
    s: (n) => `köszönjük a megkeresést. Ez az időpont sajnos már nem szabad. Ezt tudjuk ajánlani: ${datumVeVete(n)} Írják meg, megfelel-e.`,
    bez: 'köszönjük a megkeresést. Ez az időpont sajnos már foglalt. Szívesen keresünk másikat. Írják meg, mikor lenne alkalmas.',
  },
  da: {
    s: (n) => `tak for jeres forespørgsel. Denne dato er desværre ikke længere ledig. Vi kan tilbyde ${datumVeVete(n)} Skriv gerne, om det passer jer.`,
    bez: 'tak for jeres forespørgsel. Denne dato er desværre allerede optaget. Vi finder gerne en anden. Skriv bare, hvornår det ville passe jer.',
  },
  fi: {
    s: (n) => `kiitos tiedustelustanne. Tämä ajankohta ei valitettavasti ole enää vapaa. Voimme tarjota ${datumVeVete(n)} Kirjoittakaa, sopiiko se teille.`,
    bez: 'kiitos tiedustelustanne. Tämä ajankohta on valitettavasti jo varattu. Etsimme mielellämme toisen. Kirjoittakaa, milloin teille sopisi.',
  },
};

export function textNejdeProEmail(
  krestni: string,
  navrh: string,
  lang: GuideLang | null = 'cs',
): string {
  const l = jazyk(lang);
  const j = krestni.trim();
  const n = navrh.trim();
  if (l === 'en') {
    const pozdrav = j ? `Hello ${j},` : 'Hello,';
    if (n) {
      return `${pozdrav}\n\nthank you for your enquiry. These dates are no longer free. We can offer ${datumVeVete(n)} Please write if that would work for you.`;
    }
    return `${pozdrav}\n\nthank you for your enquiry. These dates are already taken. We will gladly find another – just write when would suit you.`;
  }
  if (l === 'cs') {
    const pozdrav = j ? `Dobrý den, ${j},` : 'Dobrý den,';
    if (n) {
      return `${pozdrav}\n\nděkujeme za poptávku. Tento termín už bohužel nemáme volný. Můžeme nabídnout ${datumVeVete(n)} Napište nám, jestli by vám to vyhovovalo.`;
    }
    return `${pozdrav}\n\nděkujeme za poptávku. Tento termín je bohužel už obsazený. Rádi najdeme jiný, stačí napsat, kdy by se vám hodilo.`;
  }
  const t = TELE_NEJDE[l];
  const h = TELE_POTVRZENI[l];
  const pozdrav = j ? `${h.pozdrav}, ${j},` : h.bez;
  return `${pozdrav}\n\n${n ? t.s(n) : t.bez}`;
}

export function novyPotvrzeniToken(): string {
  return randomBytes(16).toString('base64url');
}

export function odkazPotvrzeniPoptavky(token: string, base?: string): string {
  const root = (base || adresaKlub()).replace(/\/$/, '');
  return `${root}/poptavka/potvrzeni/${encodeURIComponent(token)}`;
}

/**
 * WhatsApp / SMS: odkaz na hezkou stránku potvrzení.
 * Když už je na konci odkaz na recenze, stránka přijde před ním.
 */
export function textPotvrditSOdkazemNaStranku(zprava: string, url: string): string {
  const t = zprava.trim();
  const u = url.trim();
  if (!u) return t;
  const znacka = 'https://www.vivienapartments.cz/';
  const i = t.lastIndexOf(znacka);
  if (i > 0) {
    const pred = t.slice(0, i);
    const oddel = pred.lastIndexOf('\n\n');
    if (oddel >= 0) {
      return `${t.slice(0, oddel)}\n\n${u}${t.slice(oddel)}`;
    }
  }
  return `${t}\n\n${u}`;
}
