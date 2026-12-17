/**
 * Osobní e-mail firmě po telefonátu.
 * Obal je z dnešní pozvánky. Střed je dopis z hovoru.
 * Šablony B a F už se nepoužívají.
 */

import type { FirmaZaznam } from './firmy';
import { NIKOL_PHONE, PARKING_OWNER_PHONE } from './constants';
import { podpisZpravy } from './podpis-zpravy';
import { htmlRadekWeb, htmlTlacitkoRecenze } from './recenze-odkaz';
const SANS = 'Arial,Helvetica,sans-serif';
const SERIF = "Georgia,'Times New Roman',serif";

/** Jedno místo pro hodnocení. Vypnutí = věta v mailu zmizí. */
export const HODNOCENI_HOSTU = {
  zapnuto: true,
  booking: '9,6',
  google: '5,0',
};

export type MailFirmyDruh = 'objednatel' | 'doporucitel' | 'karta';

function esc(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function druhMailuFirmy(f: Pick<FirmaZaznam, 'typ'>): MailFirmyDruh {
  return f.typ === 'dop' ? 'doporucitel' : 'objednatel';
}

/** kolegy u objednatele, účastníky u kurzů, jinak klienty. */
export function skupinaFirmy(f: Pick<FirmaZaznam, 'typ' | 'segment' | 'kdoByJezdil'>): string {
  if (f.typ !== 'dop') return 'kolegy';
  const hay = `${f.segment} ${f.kdoByJezdil}`.toLowerCase();
  if (/kurz|účast|ucast/.test(hay)) return 'účastníky';
  return 'klienty';
}

export function maTextZHovoru(f: Pick<FirmaZaznam, 'hovorRekli' | 'hovorSlibujeme'>): boolean {
  return Boolean(f.hovorRekli.trim() && f.hovorSlibujeme.trim());
}

function odstavec(text: string, barva = '#e8dfc8'): string {
  return `<tr><td style="padding:4px 24px;font-family:${SANS};font-size:16px;line-height:1.55;color:${barva};text-align:left;">${esc(text)}</td></tr>`;
}

function zlataLinka(): string {
  return `<tr><td style="padding:14px 24px 6px;"><div style="height:1px;background:#c9a84c;line-height:1px;font-size:0;">&nbsp;</div></td></tr>`;
}

function tlacitko(text: string, url: string): string {
  const href = url.trim().replaceAll('"', '%22');
  return `<tr><td align="center" style="padding:16px 24px 8px;">
    <table role="presentation" cellspacing="0" cellpadding="0"><tr>
      <td align="center" style="background:#c9a84c;border-radius:8px;">
        <a href="${href}" style="display:inline-block;padding:13px 26px;font-family:${SANS};font-size:16px;line-height:1.3;color:#1a1510;text-decoration:none;border-radius:8px;font-weight:700;">${esc(text)}</a>
      </td>
    </tr></table>
  </td></tr>`;
}

function telNbsp(s: string): string {
  return esc(s).replace(/ /g, '&nbsp;');
}

function telefony(base: string): string {
  const ikona = `${base.replace(/\/$/, '')}/email/ikona-hovor.png`;
  const bunka = (popis: string, cislo: string) => {
    const href = `tel:${cislo.replace(/[^\d+]/g, '')}`;
    return `<td width="50%" valign="top" style="padding:4px;">
      <a href="${href}" style="text-decoration:none;display:block;border:1px solid #c9a84c;border-radius:12px;background:#15110e;padding:12px 6px;text-align:center;">
        <img src="${ikona}" width="22" height="22" alt="" style="display:block;margin:0 auto 6px;width:22px;height:22px;border:0;">
        <div style="font-family:${SANS};color:#cbbba8;font-size:13px;line-height:1.3;">${esc(popis)}</div>
        <div style="font-family:${SANS};color:#c9a84c;font-size:14px;line-height:1.35;font-weight:700;padding-top:3px;white-space:nowrap;">${telNbsp(cislo)}</div>
      </a>
    </td>`;
  };
  return `<tr><td style="padding:8px 16px 4px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      ${bunka('Zavolat Nikol', NIKOL_PHONE)}
      ${bunka('Když se nedovoláte', PARKING_OWNER_PHONE)}
    </tr></table>
  </td></tr>`;
}

function paticka(base: string): string {
  return `${zlataLinka()}
    ${htmlTlacitkoRecenze('cs', { sans: SANS, padding: '10px 24px 6px' })}
    ${telefony(base)}
    <tr><td style="padding:10px 24px 2px;font-family:${SERIF};font-size:16px;font-style:italic;color:#c9ced4;text-align:center;">${podpisZpravy('pripraveno', 'cs')}</td></tr>
    ${htmlRadekWeb({ sans: SANS, padding: '4px 24px 22px' })}`;
}

function ramecekSlevy(): string {
  return `<tr><td style="padding:8px 24px 4px;font-family:${SANS};">
    <div style="background:#15110e;border:1px solid #8a9098;border-radius:10px;padding:16px;text-align:center;">
      <div style="color:#c9ced4;font-size:34px;line-height:1.1;font-weight:700;font-family:${SERIF};">5&nbsp;%</div>
      <div style="margin-top:6px;color:#d5dae0;font-size:15px;line-height:1.4;">sleva pro vaše kolegy</div>
    </div>
  </td></tr>`;
}

function blokKarty(nadpis: string, obrazekUrl: string, veta: string, odkaz: string, tlacitkoKarty: boolean): string {
  const href = odkaz.trim().replaceAll('"', '%22');
  const obrazek = obrazekUrl
    ? `<tr><td style="padding:8px 24px;"><img src="${esc(obrazekUrl)}" width="512" alt="Karta VIVIEN Club" style="display:block;width:100%;max-width:512px;height:auto;border:0;border-radius:16px;"></td></tr>`
    : '';
  const akce = tlacitkoKarty
    ? tlacitko('Otevřít kartu ›', odkaz)
    : `<tr><td style="padding:4px 24px 8px;font-family:${SANS};font-size:16px;line-height:1.4;text-align:center;">
        <a href="${href}" style="color:#c9a84c;text-decoration:underline;">Otevřít kartu ›</a>
      </td></tr>`;
  const vetaRadek = veta ? odstavec(veta) : '';
  return `${zlataLinka()}
    <tr><td style="padding:8px 24px 0;font-family:${SERIF};font-size:22px;line-height:1.3;color:#c9a84c;text-align:center;">${esc(nadpis)}</td></tr>
    ${obrazek}
    ${vetaRadek}
    ${akce}`;
}

function obal(nadpisHtml: string, stred: string, base: string): string {
  const hlavicka = `${base.replace(/\/$/, '')}/email/hlavicka-tip.jpg`;
  return `<!DOCTYPE html>
<html lang="cs">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VIVIEN Apartments</title></head>
<body style="margin:0;padding:0;background:#0d0b0a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0d0b0a;">
    <tr><td align="center" style="padding:16px 8px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#1c1712;border:1px solid #c9a84c;border-radius:12px;overflow:hidden;">
        <tr><td style="padding:0;line-height:0;font-size:0;">
          <img src="${hlavicka}" width="560" alt="VIVIEN Apartments" style="display:block;width:100%;max-width:560px;height:auto;border:0;">
        </td></tr>
        <tr><td style="padding:18px 24px 6px;font-family:${SERIF};text-align:center;color:#c9a84c;">
          <h1 style="margin:0;font-size:28px;line-height:1.25;font-weight:400;color:#c9a84c;">${nadpisHtml}</h1>
        </td></tr>
        ${stred}
        ${paticka(base)}
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function vetaHodnoceni(): string {
  if (!HODNOCENI_HOSTU.zapnuto) return '';
  return `Ubytujeme až 5 lidí najednou, každého ve vlastním apartmánu. Hosté nás hodnotí ${HODNOCENI_HOSTU.booking} na Bookingu a ${HODNOCENI_HOSTU.google} na Googlu.`;
}

function kostra(f: FirmaZaznam, skupina: string): string[] {
  const osloveni = f.email_osloveni.trim();
  const pozdrav = osloveni ? `Dobrý den, ${osloveni},` : 'Dobrý den,';
  const radky = [
    pozdrav,
    'děkuji za telefonát. Jak jsme se domluvili, posílám informace o ubytování v Českých Budějovicích.',
    f.hovorRekli.trim(),
    f.hovorSlibujeme.trim(),
    `Apartmány VIVIEN vedeme sami, jako rodina. Vaše ${skupina} přivítáme osobně a po druhém pobytu je známe jménem. Každý má celý apartmán s kuchyňkou, klid na spánek a rychlou Wi-Fi. Nádraží je 3 minuty pěšky, parkování zdarma v uzavřeném areálu.`,
  ];
  const hodnoceni = vetaHodnoceni();
  if (hodnoceni) radky.push(hodnoceni);
  return radky;
}

export function predmetEmailFirmy(f: Pick<FirmaZaznam, 'typ' | 'nazev'>, testMode: boolean): string {
  if (testMode) return `[TEST pro: ${f.nazev.trim() || 'firma'}]`;
  if (f.typ === 'dop') return `Doporučení VIVIEN Apartments · ${f.nazev.trim()}`;
  return `Ubytování v Budějovicích · ${f.nazev.trim()}`;
}

export function predmetKartyFirmy(testMode: boolean, nazev: string): string {
  if (testMode) return `[TEST pro: ${nazev.trim() || 'firma'}]`;
  return 'Vaše karta VIVIEN Club';
}

export function textEmailFirmy(f: FirmaZaznam, odkaz: string): string {
  const skupina = skupinaFirmy(f);
  const radky = kostra(f, skupina);
  if (f.typ === 'dop') {
    radky.push(
      'Údaje o vás jsme předvyplnili podle telefonátu. Stačí je zkontrolovat a potvrdit pravidla programu. Pak vám pošleme kartu VIVIEN Club s vaším odkazem.',
      '',
      'Zkontrolovat údaje:',
      odkaz,
      'Zabere to minutu.',
    );
  } else {
    radky.push('Termín vyberete a poptávku pošlete jedním klepnutím:', '', odkaz);
  }
  radky.push('', podpisZpravy('pripraveno', 'cs'));
  return radky.join('\n');
}

export type HtmlMailFirmyVstup = {
  firma: FirmaZaznam;
  /** Tlačítko (poptávka nebo formulář). */
  odkaz: string;
  /** Odkaz na kartu, u objednatele. */
  odkazKarty?: string;
  obrazekKarty?: string;
  base: string;
};

export function htmlEmailFirmy(vstup: HtmlMailFirmyVstup): string {
  const f = vstup.firma;
  const skupina = skupinaFirmy(f);
  const radky = kostra(f, skupina);
  let stred = radky.map((r) => odstavec(r)).join('');
  if (f.typ === 'dop') {
    const nadpis = `Doporučení<br>VIVIEN Apartments`;
    stred += odstavec(
      'Údaje o vás jsme předvyplnili podle telefonátu. Stačí je zkontrolovat a potvrdit pravidla programu. Pak vám pošleme kartu VIVIEN Club s vaším odkazem.',
    );
    stred += tlacitko('Zkontrolovat údaje ›', vstup.odkaz);
    stred += `<tr><td style="padding:0 24px 8px;font-family:${SANS};font-size:13px;line-height:1.4;color:#b7aa98;text-align:center;">Zabere to minutu.</td></tr>`;
    return obal(nadpis, stred, vstup.base);
  }
  const nadpis = `Ubytování<br>pro ${esc(f.nazev.trim() || 'vás')}`;
  stred = ramecekSlevy() + stred;
  stred += odstavec('Termín vyberete a poptávku pošlete jedním klepnutím:');
  stred += tlacitko('Vybrat termín ›', vstup.odkaz);
  stred += blokKarty(
    'Vaše karta VIVIEN Club',
    vstup.obrazekKarty || '',
    'Platí pro všechny vaše kolegy. Uložte si ji, příště to bude ještě rychlejší.',
    vstup.odkazKarty || vstup.odkaz,
    false,
  );
  return obal(nadpis, stred, vstup.base);
}

export function textKartyPoSchvaleni(osloveni: string, odkaz: string, skupina: string): string {
  const kdo = osloveni.trim();
  return [
    kdo ? `Dobrý den, ${kdo},` : 'Dobrý den,',
    '',
    'děkujeme za potvrzení. Vaše karta VIVIEN Club je připravená.',
    '',
    `Na kartě najdete odkaz pro vaše ${skupina}. Stačí ho poslat dál e-mailem nebo přes WhatsApp. Když přes něj někdo pošle poptávku, uvidíme, že jde od vás. Výhody pro vás i pro ně najdete na kartě.`,
    '',
    odkaz,
    '',
    podpisZpravy('pripraveno', 'cs'),
  ].join('\n');
}

export function htmlKartyPoSchvaleni(opts: {
  osloveni: string;
  odkaz: string;
  skupina: string;
  obrazekKarty?: string;
  base: string;
}): string {
  const kdo = opts.osloveni.trim();
  const pozdrav = kdo ? `Dobrý den, ${kdo},` : 'Dobrý den,';
  const stred = [
    odstavec(pozdrav),
    odstavec('děkujeme za potvrzení. Vaše karta VIVIEN Club je připravená.'),
    odstavec(
      `Na kartě najdete odkaz pro vaše ${opts.skupina}. Stačí ho poslat dál e-mailem nebo přes WhatsApp. Když přes něj někdo pošle poptávku, uvidíme, že jde od vás. Výhody pro vás i pro ně najdete na kartě.`,
    ),
    blokKarty('Vaše karta VIVIEN Club', opts.obrazekKarty || '', '', opts.odkaz, true),
  ].join('');
  return obal('Vaše karta<br>je připravená', stred, opts.base);
}

export function urlObrazkuKarty(
  base: string,
  opts: { firma: string; radek1: string; radek2: string },
): string {
  const q = new URLSearchParams({
    firma: opts.firma,
    radek1: opts.radek1,
    radek2: opts.radek2,
    v: 'prolis',
  });
  return `${base.replace(/\/$/, '')}/api/email/karta?${q.toString()}`;
}

/** Ukázkové texty z náhledu v6. Žádný skutečný kontakt. */
export const UKAZKA_NORTHMED = {
  nazev: 'NORTH MED',
  osloveni: 'pane Leszko',
  rekli:
    'Říkal jste, že vás čeká cesta do Budějovic a ještě nevíte, jestli s přespáním. Nemusíte se rozhodovat dopředu. Stačí poslat SMS s termínem a do hodiny se ozveme (8–20 h).',
  slibujeme:
    'Kdyby vaši technici jezdili častěji, rádi jim budeme držet stejný apartmán, pokud bude volný. Od dalšího pobytu můžeme fakturovat převodem, na přání jednou měsíčně za všechny výjezdy.',
};

export const UKAZKA_INFORMA = {
  nazev: 'INFORMA',
  osloveni: 'pane Seidenglanzi',
  rekli:
    'Říkal jste, že si účastníci kurzů hledají ubytování sami. Nechceme vám přidělávat práci. Když se vás někdo zeptá, stačí mu poslat váš odkaz. Poptávku vyřídíme přímo s ním.',
  slibujeme:
    'Kurzy trvají často přes týden, a tak se hodí vlastní apartmán místo pokoje. Když přes váš odkaz někdo přijede, uvidíme, že jde od vás.',
};
