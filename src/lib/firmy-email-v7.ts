/**
 * Náhled mailů v7. Verze 6 v firmy-email.ts se nemění.
 * Text dopisu 01 je schválený vzor. Obal je podle večera 6. 12.:
 * zlatá jen na nadpis, domluvu a tři kontakty. Vybrat termín je až poslední.
 * Béžová plocha není. Teplý odstín je barva méně důležitého písma a ikon.
 */

import { NIKOL_PHONE, PARKING_OWNER_PHONE } from './constants';
import { podpisZpravy } from './podpis-zpravy';
import { odkazSmsPodekovani } from './podekovani';
import { ODKAZ_WEB, TEXT_WEB, odkazRecenze } from './recenze-odkaz';
import { odkazWhatsApp } from './whatsapp-zprava';
import { tipEmailPredmet, tipZpravaSOdkazem } from './doporuceni-komplet-texty';
import { urlIkonyKruhu } from './firmy-ikony';

const SANS = 'Arial,Helvetica,sans-serif';
const SERIF = "Georgia,'Times New Roman',serif";
const ZLATA = '#e0c58f';
const TLAC = '#c9a84c';
const TAUPE = '#c4b5a6';
const TEXT = '#eee8df';
const POZADI = '#1a1816';

const GALERIE = 'https://www.vivienapartments.cz/cs/galerie';

function esc(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function telNbsp(s: string): string {
  return esc(s).replace(/ /g, '&nbsp;');
}

const CARA = '#3a342e';

function ikona(d: string, barva: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style="display:block;width:22px;height:22px;"><path d="${d}" fill="none" stroke="${barva}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function odstavec(text: string): string {
  return `<tr><td style="padding:0 24px 16px;font-family:${SANS};font-size:16px;line-height:1.65;color:${TEXT};text-align:left;">${esc(text)}</td></tr>`;
}

function nadpis(text: string, barva: string, naStred = false): string {
  return `<tr><td style="padding:26px 24px 12px;font-family:${SERIF};font-size:24px;line-height:1.25;color:${barva};text-align:${naStred ? 'center' : 'left'};">${esc(text)}</td></tr>`;
}

/** Dva způsoby u karty. Stejné zlaté číslo nad oběma nadpisy. */
function zpusob(cislo: string, nadpisText: string): string {
  return `<tr><td align="center" style="padding:22px 24px 0;">
    <table role="presentation" cellspacing="0" cellpadding="0" align="center"><tr>
      <td width="32" height="32" align="center" valign="middle" style="width:32px;height:32px;border:1px solid ${ZLATA};border-radius:16px;font-family:${SERIF};font-size:16px;line-height:32px;color:${ZLATA};">${esc(cislo)}</td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:8px 24px 12px;font-family:${SERIF};font-size:24px;line-height:1.25;color:${ZLATA};text-align:center;">${esc(nadpisText)}</td></tr>`;
}

function radek(nazev: string, veta: string, d: string, barva: string): string {
  return `<tr><td style="padding:0 24px;border-bottom:1px solid ${CARA};">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      <td width="36" valign="middle" style="padding:13px 12px 13px 0;">${ikona(d, barva)}</td>
      <td valign="middle" style="padding:13px 0;font-family:${SANS};line-height:1.45;">
        <div style="color:${barva};font-size:15px;font-weight:700;">${esc(nazev)}</div>
        <div style="padding-top:3px;color:${TEXT};font-size:14px;">${esc(veta)}</div>
      </td>
    </tr></table>
  </td></tr>`;
}

function zlateTlacitko(text: string, href: string): string {
  const url = href.replaceAll('"', '%22');
  return `<td width="33%" align="center" valign="middle" style="padding:0 4px;">
    <a href="${url}" style="display:block;padding:13px 4px;font-family:${SANS};font-size:13px;line-height:1.2;color:#1a1510;text-decoration:none;background:${TLAC};border-radius:8px;font-weight:700;white-space:nowrap;text-align:center;">${esc(text)}</a>
  </td>`;
}

function tlacitkoSirka(text: string, href: string, vypln: boolean): string {
  const url = href.replaceAll('"', '%22');
  const styl = vypln
    ? `background:${TLAC};color:#1a1510;border:1px solid ${TLAC};`
    : `background:transparent;color:${TAUPE};border:1px solid ${TAUPE};`;
  return `<tr><td style="padding:0 24px 10px;">
    <a href="${url}" style="display:block;padding:13px 16px;font-family:${SANS};font-size:16px;line-height:1.3;text-decoration:none;border-radius:8px;font-weight:700;text-align:center;${styl}">${esc(text)}</a>
  </td></tr>`;
}

function kontakty(firma: string, odkazTermin: string | null, zprava?: string): string {
  const text = zprava || `Dobrý den, tady ${firma}. Termín: `;
  const hovor = `tel:${NIKOL_PHONE.replace(/[^\d+]/g, '')}`;
  const wa = odkazWhatsApp(PARKING_OWNER_PHONE.replace(/\D/g, ''), text);
  const sms = odkazSmsPodekovani(PARKING_OWNER_PHONE, text, false);
  const termin = odkazTermin
    ? `<tr><td style="padding:14px 24px 8px;font-family:${SANS};font-size:13px;line-height:1.2;letter-spacing:0.14em;color:${TAUPE};text-align:center;">nebo</td></tr>
      ${tlacitkoSirka('Vybrat termín ›', odkazTermin, false)}`
    : '';
  return `<tr><td style="padding:8px 20px 0;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      ${zlateTlacitko('Zavolat', hovor)}
      ${zlateTlacitko('WhatsApp', wa)}
      ${zlateTlacitko('Napsat SMS', sms)}
    </tr></table>
  </td></tr>
  ${termin}`;
}

function podpis(): string {
  const nikol = `tel:${NIKOL_PHONE.replace(/[^\d+]/g, '')}`;
  const druhy = `tel:${PARKING_OWNER_PHONE.replace(/[^\d+]/g, '')}`;
  const radekTel = (popis: string, cislo: string, href: string) =>
    `<div style="padding-top:4px;"><a href="${href}" style="color:${TEXT};text-decoration:none;white-space:nowrap;"><span style="color:${TAUPE};">${esc(popis)}</span> · ${telNbsp(cislo)}</a></div>`;
  return `<tr><td align="center" style="padding:22px 24px 8px;font-family:${SANS};font-size:16px;line-height:1.6;color:${TEXT};border-top:1px solid ${CARA};">
    <div style="font-family:${SERIF};font-size:20px;padding-bottom:6px;">${podpisZpravy('pripraveno', 'cs')}</div>
    ${radekTel('Nikol', NIKOL_PHONE, nikol)}
    ${radekTel('Druhý telefon', PARKING_OWNER_PHONE, druhy)}
    <div style="padding-top:4px;"><a href="mailto:info@vivienapartments.cz" style="color:${TAUPE};text-decoration:none;">info@vivienapartments.cz</a></div>
  </td></tr>`;
}

function patka(): string {
  const web = ODKAZ_WEB;
  return `<tr><td style="padding:22px 24px 26px;font-family:${SANS};font-size:13px;line-height:1.55;color:${TAUPE};text-align:center;border-top:1px solid ${CARA};">
    <strong style="color:${TEXT};font-weight:700;">VIVIEN Apartments</strong><br>
    Nádražní 108/43, České Budějovice<br>
    <a href="${web}" style="color:${TAUPE};text-decoration:none;">${TEXT_WEB}</a>
  </td></tr>`;
}

function obal(nadpis: string, stred: string, base: string, volby?: { pozadi?: string; bezPatky?: boolean; pred?: string }): string {
  const hlavicka = `${base.replace(/\/$/, '')}/email/hlavicka-tip.jpg`;
  const pozadi = volby?.pozadi || POZADI;
  const dole = volby?.bezPatky ? '' : patka();
  const pred = volby?.pred || '';
  return `<!DOCTYPE html>
<html lang="cs">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(nadpis)}</title></head>
<body style="margin:0;padding:0;background:#0d0b0a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0d0b0a;">
    <tr><td align="center" style="padding:0 0 16px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:${pozadi};">
        <tr><td style="padding:0;line-height:0;font-size:0;">
          <img src="${hlavicka}" width="560" alt="VIVIEN Apartments" style="display:block;width:100%;max-width:560px;height:auto;border:0;">
        </td></tr>
        ${pred}
        <tr><td style="padding:28px 24px 18px;font-family:${SERIF};text-align:center;">
          <h1 style="margin:0;font-size:30px;line-height:1.2;font-weight:400;color:${ZLATA};">${esc(nadpis)}</h1>
        </td></tr>
        ${stred}
        ${dole}
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function vyhody(): string {
  const radky: [string, string, string][] = [
    ['Soukromé parkování', 'Parkování zdarma v uzavřeném areálu.', 'M4 20V3h8a5 5 0 0 1 0 10H4'],
    ['Vlastní vybavená kuchyň', 'Pohodlí při krátkých i delších pobytech.', 'M4 3v7m4-7v7m-2 0v10m9-17v17m0-17c5 2 5 9 0 9'],
    ['Klid a soukromí', 'Prostor pro odpočinek po práci.', 'M5 10h12v10H5z M8 10V7a3 3 0 0 1 6 0v3'],
    ['Celoroční komfort', 'Klimatizace, podlahové vytápění v koupelnách a rekuperace.', 'M11 2v18M3 6l16 10M3 16 19 6'],
    ['Rychlá Wi-Fi 6', 'Až 300 Mb/s, i v zahradě.', 'M2 7a14 14 0 0 1 18 0M5 11a9 9 0 0 1 12 0m-9 4a5 5 0 0 1 6 0m-3 4h.1'],
    ['Výborná dostupnost', 'Centrum města, 3 minuty od nádraží.', 'M11 20S4 13 4 9a7 7 0 0 1 14 0c0 4-7 11-7 11z M11 9h.1'],
  ];
  return radky.map(([n, v, d]) => radek(n, v, d, TAUPE)).join('');
}

function karta(obrazek: string, odkaz: string, velka: boolean): string {
  const src = esc(obrazek);
  const href = odkaz.replaceAll('"', '%22');
  const sirka = velka ? '100%' : '78%';
  return `<tr><td align="center" style="padding:22px 24px 2px;">
    <img src="${src}" alt="Karta VIVIEN Club" width="460" style="display:block;width:${sirka};max-width:460px;height:auto;border:0;border-radius:18px;">
  </td></tr>
  <tr><td align="center" style="padding:12px 24px 8px;font-family:${SANS};font-size:15px;letter-spacing:0.02em;">
    <a href="${href}" style="color:${ZLATA};text-decoration:none;">Otevřít kartu ›</a>
  </td></tr>`;
}

const IVORY = '#f3eadc';
const PAS = '#2a2218';

function pasmo(pozadi: string, vnitr: string): string {
  return `<tr><td style="background:${pozadi};">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${vnitr}</table>
  </td></tr>`;
}

function symbol(d: string, velikost = 22, barva = ZLATA): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${velikost}" height="${velikost}" viewBox="0 0 24 24" aria-hidden="true" style="display:block;width:${velikost}px;height:${velikost}px;"><path d="${d}" fill="none" stroke="${barva}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function kruhSymbol(d: string, alt: string, base: string): string {
  const src = esc(urlIkonyKruhu(d, base));
  return `<table role="presentation" cellspacing="0" cellpadding="0"><tr>
    <td width="40" height="40" align="center" valign="middle" style="width:40px;height:40px;border:1px solid ${ZLATA};border-radius:20px;"><img src="${src}" alt="${esc(alt)}" width="18" height="18" style="display:block;width:18px;height:18px;border:0;"></td>
  </tr></table>`;
}

function dohodaKruh(nazev: string, veta: string, d: string, href = '', volne = false, base = ''): string {
  const jmeno = href
    ? `<a href="${href.replaceAll('"', '%22')}" style="color:${ZLATA};text-decoration:none;">${esc(nazev)}</a>`
    : esc(nazev);
  const vetaHtml = veta
    ? `<div style="padding-top:4px;color:${IVORY};font-size:15px;line-height:1.5;">${esc(veta)}</div>`
    : '';
  const svisle = volne ? '28px 24px 28px' : '16px 24px 14px';
  return `<tr><td style="padding:${svisle};">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      <td width="52" valign="top" style="padding:0 14px 0 0;">${kruhSymbol(d, nazev, base)}</td>
      <td valign="top" style="font-family:${SANS};">
        <div style="color:${ZLATA};font-size:15px;line-height:1.35;font-weight:700;">${jmeno}</div>
        ${vetaHtml}
      </td>
    </tr></table>
  </td></tr>`;
}

function caraDohody(): string {
  return `<tr><td style="padding:0 24px;"><div style="height:1px;background:#6b5a40;line-height:1px;font-size:0;">&nbsp;</div></td></tr>`;
}

function pravidloZlata(): string {
  return `<tr><td style="padding:22px 24px 0;"><div style="height:1px;background:${ZLATA};line-height:1px;font-size:0;">&nbsp;</div></td></tr>`;
}

function polozka(nazev: string, veta: string, barva: string, tecka: boolean, kresba = ''): string {
  const znacka = kresba
    ? `<td width="34" valign="middle" style="padding:12px 12px 12px 0;">${symbol(kresba)}</td>`
    : tecka
      ? `<td width="18" valign="top" style="padding:14px 8px 14px 0;color:${barva};font-size:20px;line-height:1;">·</td>`
      : '';
  return `<tr><td style="padding:0 24px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      ${znacka}
      <td valign="middle" style="padding:12px 0;font-family:${SANS};">
        <div style="color:${barva};font-size:15px;line-height:1.35;font-weight:700;">${esc(nazev)}</div>
        <div style="padding-top:3px;color:${IVORY};font-size:15px;line-height:1.5;">${esc(veta)}</div>
      </td>
    </tr></table>
  </td></tr>`;
}

function odkazZlaty(text: string, href: string, naStred: boolean, kresba = ''): string {
  if (!kresba) {
    return `<tr><td style="padding:4px 24px 12px;font-family:${SANS};font-size:16px;line-height:1.4;text-align:${naStred ? 'center' : 'left'};">
      <a href="${href}" style="color:${ZLATA};text-decoration:none;">${esc(text)}</a>
    </td></tr>`;
  }
  return `<tr><td style="padding:0 24px 4px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      <td width="34" valign="middle" style="padding:8px 12px 8px 0;">${symbol(kresba)}</td>
      <td valign="middle" style="padding:8px 0;font-family:${SANS};font-size:16px;line-height:1.4;">
        <a href="${href}" style="color:${ZLATA};text-decoration:none;">${esc(text)}</a>
      </td>
    </tr></table>
  </td></tr>`;
}

function patkaZlata(): string {
  return `<tr><td style="padding:22px 24px 28px;text-align:center;border-top:1px solid ${ZLATA};font-family:${SANS};font-size:13px;line-height:1.55;color:${IVORY};">
    <div style="font-family:${SERIF};font-size:15px;letter-spacing:0.22em;color:${ZLATA};">VIVIEN</div>
    <div style="padding-top:8px;">Nádražní 108/43, České Budějovice</div>
    <div style="padding-top:2px;"><a href="${ODKAZ_WEB}" style="color:${ZLATA};text-decoration:none;">${TEXT_WEB}</a></div>
  </td></tr>`;
}

function kartaZlata(obrazek: string, odkaz: string): string {
  const href = odkaz.replaceAll('"', '%22');
  return `<tr><td align="center" style="padding:18px 24px 4px;">
    <img src="${esc(obrazek)}" alt="Karta VIVIEN Club" width="420" style="display:block;width:86%;max-width:420px;height:auto;border:0;border-radius:18px;">
  </td></tr>
  <tr><td align="center" style="padding:12px 24px 16px;font-family:${SANS};font-size:15px;">
    <a href="${href}" style="color:${ZLATA};text-decoration:none;">Otevřít kartu ›</a>
  </td></tr>`;
}

export type Vyhoda = { nazev: string; veta: string; d: string; href?: string };

export type DopisV7 = {
  osloveni: string;
  odstavec1: string;
  odstavec2: string;
  zaver: string;
};

function jmenoRadku(p: Vyhoda, barva: string): string {
  const text = esc(p.nazev);
  return p.href
    ? `<a href="${p.href.replaceAll('"', '%22')}" style="color:${barva};text-decoration:none;">${text}</a>`
    : text;
}

function vetaRadku(veta: string, velikost: string): string {
  return veta
    ? `<div style="padding-top:4px;color:${IVORY};font-size:${velikost};line-height:1.5;">${esc(veta)}</div>`
    : '';
}

const CARA_ZLATA = '#6b5a40';

function hlavaSekce(text: string): string {
  return [pravidloZlata(), nadpis(text, ZLATA, true)].join('');
}

function ramecStredu(vnitr: string): string {
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0">${vnitr}</table>`;
}

/** Střed dopisu drží jen zlatá čára vlevo. Text nad ním a pod ním je pokračování dopisu. */
function vlozenyStred(nadpisText: string, telo: string): string {
  const vnitr = nadpis(nadpisText, ZLATA, true) + telo;
  return `<tr><td style="padding:14px 24px 22px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
      <td width="3" style="width:3px;background:${ZLATA};font-size:0;line-height:0;">&nbsp;</td>
      <td style="padding:0 0 0 14px;">${ramecStredu(vnitr)}</td>
    </tr></table>
  </td></tr>`;
}

function textPoznejte(): string {
  return [
    odstavec('VIVIEN jsme vytvořili s myšlenkou, že ani při pracovní cestě nemusí být ubytování pouhým místem k přespání.'),
    odstavec('V historickém domě v centru Českých Budějovic nabízíme pět osobitě navržených apartmánů, které spojují pohodlí vlastního bydlení, promyšlený design a osobní péči naší rodiny.'),
    odstavec('Současně můžeme ubytovat až pět vašich kolegů, každého ve vlastním apartmánu.'),
  ].join('');
}

function radkyKruhu(radky: Vyhoda[], oddeleni: 'nic' | 'linka' | 'vzduch' = 'linka', base = ''): string {
  return radky
    .map((p, i) => {
      const radek = dohodaKruh(p.nazev, p.veta, p.d, p.href || '', oddeleni === 'vzduch', base);
      return i < radky.length - 1 && oddeleni === 'linka' ? radek + caraDohody() : radek;
    })
    .join('');
}

function radkyVzduch(radky: Vyhoda[]): string {
  const tela = radky
    .map(
      (p) => `<tr>
        <td width="42" valign="middle" style="padding:18px 14px 18px 0;border-bottom:1px solid ${CARA_ZLATA};">${symbol(p.d, 24)}</td>
        <td valign="middle" style="padding:18px 0;border-bottom:1px solid ${CARA_ZLATA};font-family:${SANS};">
          <div style="color:${ZLATA};font-size:15px;line-height:1.35;font-weight:700;">${jmenoRadku(p, ZLATA)}</div>
          ${vetaRadku(p.veta, '15px')}
        </td>
      </tr>`,
    )
    .join('');
  return `<tr><td style="padding:4px 28px 8px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${tela}</table></td></tr>`;
}

function radkyStred(radky: Vyhoda[]): string {
  return radky
    .map(
      (p) => `<tr><td align="center" style="padding:16px 36px 8px;">
        ${symbol(p.d, 24)}
        <div style="padding-top:8px;font-family:${SERIF};font-size:18px;line-height:1.3;color:${ZLATA};">${jmenoRadku(p, ZLATA)}</div>
        ${vetaRadku(p.veta, '15px')}
      </td></tr>`,
    )
    .join('');
}

function radkyDvojice(radky: Vyhoda[]): string {
  const bunky = radky.map(
    (p) => `<td width="50%" valign="top" style="padding:14px 8px;">
      ${symbol(p.d, 22)}
      <div style="padding-top:8px;font-family:${SANS};font-size:14px;line-height:1.3;font-weight:700;color:${ZLATA};">${jmenoRadku(p, ZLATA)}</div>
      ${vetaRadku(p.veta, '13px')}
    </td>`,
  );
  const rady: string[] = [];
  for (let i = 0; i < bunky.length; i += 2) rady.push(`<tr>${bunky[i]}${bunky[i + 1] || ''}</tr>`);
  return `<tr><td style="padding:2px 16px 4px;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${rady.join('')}</table></td></tr>`;
}

function radkySymbol(radky: Vyhoda[]): string {
  return radky.map((p) => polozka(p.nazev, p.veta, ZLATA, false, p.d)).join('');
}

function radkyPas(radky: Vyhoda[]): string {
  return radky
    .map(
      (p) => `<tr><td style="padding:0 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
          <td width="34" valign="middle" style="padding:12px 12px 12px 0;">${symbol(p.d)}</td>
          <td valign="middle" style="padding:12px 0;font-family:${SANS};">
            <div style="color:${ZLATA};font-size:15px;line-height:1.35;font-weight:700;">${jmenoRadku(p, ZLATA)}</div>
            ${vetaRadku(p.veta, '15px')}
          </td>
        </tr></table>
      </td></tr>`,
    )
    .join('');
}

function radkyStylu(styl: number, radky: Vyhoda[], base = ''): string {
  if (styl === 1) return radkyVzduch(radky);
  if (styl === 2) return radkyStred(radky);
  if (styl === 3) return radkyDvojice(radky);
  if (styl === 4) return radkyKruhu(radky, 'linka', base);
  if (styl === 5) return radkyPas(radky);
  return radkySymbol(radky);
}

function odkazNaStred(text: string, href: string, d: string): string {
  return `<tr><td align="center" style="padding:16px 24px 2px;">
    ${symbol(d, 22)}
    <div style="padding-top:8px;font-family:${SANS};font-size:16px;line-height:1.4;"><a href="${href}" style="color:${ZLATA};text-decoration:none;">${esc(text)}</a></div>
  </td></tr>`;
}

function odkazTlacitko(text: string, href: string, d: string): string {
  const url = href.replaceAll('"', '%22');
  return `<tr><td style="padding:0 24px 10px;">
    <a href="${url}" style="display:block;text-decoration:none;background:${TLAC};border-radius:8px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
        <td width="46" align="center" valign="middle" style="padding:14px 0 14px 8px;">${symbol(d, 18, '#1a1510')}</td>
        <td align="center" valign="middle" style="padding:14px 12px 14px 0;font-family:${SANS};font-size:15px;line-height:1.3;font-weight:700;color:#1a1510;">${esc(text)}</td>
        <td width="28"></td>
      </tr></table>
    </a>
  </td></tr>`;
}

function tlacitkaGalerie(): string {
  const foto = 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z';
  const recenze = 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z';
  return odkazTlacitko('Prohlédnout galerii našich apartmánů', GALERIE, foto)
    + odkazTlacitko('Přečíst recenze našich hostů', odkazRecenze('cs'), recenze);
}

function odkazRamecek(text: string, href: string, d: string): string {
  const url = href.replaceAll('"', '%22');
  return `<tr><td style="padding:0 24px 10px;">
    <a href="${url}" style="display:block;text-decoration:none;border:1px solid ${ZLATA};border-radius:8px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
        <td align="center" style="padding:14px 16px 12px;">
          ${symbol(d, 22)}
          <div style="padding-top:8px;font-family:${SANS};font-size:15px;line-height:1.35;color:${ZLATA};">${esc(text)}</div>
        </td>
      </tr></table>
    </a>
  </td></tr>`;
}

function odkazyStylu(styl: number, foto: string, recenze: string, hrefFoto: string, hrefRecenze: string): string {
  const galerie = 'Prohlédnout galerii našich apartmánů';
  const hoste = 'Přečíst recenze našich hostů';
  const dvojice: Vyhoda[] = [
    { nazev: galerie, veta: '', d: foto, href: hrefFoto },
    { nazev: hoste, veta: '', d: recenze, href: hrefRecenze },
  ];
  if (styl === 1) return radkyVzduch(dvojice);
  if (styl === 2) return odkazNaStred(galerie, hrefFoto, foto) + odkazNaStred(hoste, hrefRecenze, recenze);
  if (styl === 3) return radkyDvojice(dvojice);
  if (styl === 4) return odkazTlacitko(galerie, hrefFoto, foto) + odkazTlacitko(hoste, hrefRecenze, recenze);
  if (styl === 5) return odkazRamecek(galerie, hrefFoto, foto) + odkazRamecek(hoste, hrefRecenze, recenze);
  return odkazZlaty(galerie, hrefFoto, true, foto) + odkazZlaty(hoste, hrefRecenze, true, recenze);
}

function blokPoznejte(
  styl: number,
  radky: Vyhoda[],
  foto: string,
  recenze: string,
  hrefFoto: string,
  hrefRecenze: string,
  base = '',
): string {
  const hlava =
    styl === 4
      ? vlozenyStred('Poznejte nás ještě před první návštěvou', radkyKruhu(radky, 'nic', base))
      : hlavaSekce('Poznejte nás ještě před první návštěvou') + radkyStylu(styl, radky, base);
  const vnitr = [
    hlava,
    textPoznejte(),
    odkazyStylu(styl, foto, recenze, hrefFoto, hrefRecenze),
    `<tr><td style="padding-bottom:10px;font-size:0;line-height:0;">&nbsp;</td></tr>`,
  ].join('');
  return styl === 5 ? pasmo(PAS, vnitr) : vnitr;
}

export type VzhledObjednatel = 1 | 2 | 3;
export type SpodekObjednatel = 1 | 2 | 3 | 4 | 5;

/** Objednatel. Tři vzhledy dopisu. U tichého luxu pět spodků, stejný text. */
export function htmlObjednatelV7(v: {
  base: string;
  firma: string;
  odkazTermin: string;
  odkazKarty: string;
  obrazekKarty: string;
  vzhled?: VzhledObjednatel;
  spodek?: SpodekObjednatel;
  /** Když chybí, zůstane schválený text NORTH MED. */
  nadpis?: string;
  dopis?: DopisV7;
  /** Prázdné pole skryje rámeček. Když chybí, zůstanou tři schválené body. */
  dohody?: Vyhoda[];
  vyhody?: Vyhoda[];
}): string {
  const vzhled: VzhledObjednatel = v.vzhled === 2 || v.vzhled === 3 ? v.vzhled : 1;
  const spodek: SpodekObjednatel | 0 =
    v.spodek === 1 || v.spodek === 2 || v.spodek === 3 || v.spodek === 4 || v.spodek === 5 ? v.spodek : 0;
  const tichy = vzhled === 3 || spodek !== 0;
  const tecka = !tichy;
  const foto = 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z';
  const recenze = 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z';
  const sleva = 'M19 5L5 19M8.2 9.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4M15.8 19.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4';
  const faktura = 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5';
  const zprava = 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z';
  const dohodaZaklad: Vyhoda[] = [
    { nazev: 'Partnerská sleva 5 %', veta: 'Pro vaše budoucí pobyty.', d: sleva },
    { nazev: 'Firemní fakturace', veta: 'Od dalšího pobytu platba převodem, po dohodě měsíční fakturace.', d: faktura },
    { nazev: 'Jednoduchá rezervace', veta: 'Stačí poslat SMS. V době 8–20 hodin se vám ozveme do jedné hodiny.', d: zprava },
  ];
  const dohodaPolozky = v.dohody ?? dohodaZaklad;
  const dohody = tichy
    ? radkyStylu(spodek, dohodaPolozky)
    : [
        polozka('Partnerská sleva 5 %', 'Pro vaše budoucí pobyty.', ZLATA, tecka),
        polozka('Firemní fakturace', 'Od dalšího pobytu platba převodem, po dohodě měsíční fakturace.', ZLATA, tecka),
        polozka('Jednoduchá rezervace', 'Stačí poslat SMS. V době 8–20 hodin se vám ozveme do jedné hodiny.', ZLATA, tecka),
      ].join('');
  const vyhodyRadky = [
    polozka('Soukromé parkování', 'Parkování zdarma v uzavřeném areálu.', ZLATA, tecka),
    polozka('Vlastní vybavená kuchyň', 'Pohodlí při krátkých i delších pobytech.', ZLATA, tecka),
    polozka('Klid a soukromí', 'Prostor pro odpočinek po práci.', ZLATA, tecka),
    polozka('Celoroční komfort', 'Klimatizace, podlahové vytápění v koupelnách a rekuperace.', ZLATA, tecka),
    polozka('Rychlá Wi-Fi 6', 'Až 300 Mb/s, i v zahradě.', ZLATA, tecka),
    polozka('Výborná dostupnost', 'Centrum města, 3 minuty od nádraží.', ZLATA, tecka),
  ].join('');
  const dopis = [
    odstavec(v.dopis?.osloveni || 'Dobrý den, pane Leszko,'),
    odstavec(v.dopis?.odstavec1 || 'děkuji za příjemný telefonát. Zmiňoval jste, že vás čeká cesta do Českých Budějovic a zatím nevíte, zda budete potřebovat přenocovat.'),
    odstavec(v.dopis?.odstavec2 || 'Rádi bychom se pro vás stali dlouhodobým partnerem, abyste vy i vaši kolegové při dalších pracovních cestách měli v Českých Budějovicích své známé, kvalitní a spolehlivé zázemí.'),
  ].join('');
  const domluvaHlava = dohodaPolozky.length ? hlavaSekce('Jak jsme se společně domluvili') + dohody : '';
  const domluvaKruhy = dohodaPolozky.length
    ? vlozenyStred('Jak jsme se společně domluvili', radkyKruhu(dohodaPolozky, 'nic', v.base))
    : '';
  const domluva =
    spodek === 4
      ? domluvaKruhy
      : !tichy
        ? dohodaPolozky.length
          ? [nadpis('Jak jsme se společně domluvili', ZLATA), dohody].join('')
          : ''
        : spodek === 5
          ? pasmo(PAS, domluvaHlava)
          : domluvaHlava;
  const akce = [
    odstavec(v.dopis?.zaver || 'Pane Leszko, budu ráda, když se nám ozvete, až budete znát termín své cesty. Těším se, že budeme mít příležitost přivítat vás u nás osobně.'),
    odstavec('Přeji vám příjemný den.'),
    kontakty(v.firma, v.odkazTermin),
    podpis(),
    kartaZlata(v.obrazekKarty, v.odkazKarty),
  ].join('');
  const seznam = v.vyhody?.length ? v.vyhody : vyhodyKruhu();
  const hrefFoto = GALERIE;
  const hrefRecenze = odkazRecenze('cs');
  const dole = tichy
    ? blokPoznejte(spodek, seznam, foto, recenze, hrefFoto, hrefRecenze, v.base)
    : [
        nadpis('Poznejte nás ještě před první návštěvou', ZLATA),
        odstavec('VIVIEN jsme vytvořili s myšlenkou, že ani při pracovní cestě nemusí být ubytování pouhým místem k přespání.'),
        odstavec('V historickém domě v centru Českých Budějovic nabízíme pět osobitě navržených apartmánů, které spojují pohodlí vlastního bydlení, promyšlený design a osobní péči naší rodiny.'),
        vyhodyRadky,
        odstavec('Současně můžeme ubytovat až pět vašich kolegů, každého ve vlastním apartmánu.'),
        odkazZlaty('Prohlédnout galerii našich apartmánů', hrefFoto, false),
        odkazZlaty('Přečíst recenze našich hostů', hrefRecenze, false),
      ].join('');
  const stred =
    vzhled === 2 && spodek === 0
      ? [
          pasmo('#120f0c', dopis),
          pasmo(PAS, domluva),
          pasmo('#120f0c', akce),
          pasmo(PAS, dole),
          patkaZlata(),
        ].join('')
      : [dopis, domluva, akce, dole, patkaZlata()].join('');
  const pozadi = spodek !== 0 || vzhled === 3 ? '#100e0c' : vzhled === 2 ? '#120f0c' : '#14110e';
  return obal(v.nadpis?.trim() || 'Vaše zázemí v Českých Budějovicích', stred, v.base, { pozadi, bezPatky: true });
}

function vyhodyKruhu(): Vyhoda[] {
  return [
    { nazev: 'Soukromé parkování', veta: 'Parkování zdarma v uzavřeném areálu.', d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9 16.5V7.5h3.4a2.5 2.5 0 0 1 0 5H9' },
    { nazev: 'Vlastní vybavená kuchyň', veta: 'Pohodlí při krátkých i delších pobytech.', d: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7' },
    { nazev: 'Klid a soukromí', veta: 'Prostor pro odpočinek po práci.', d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' },
    { nazev: 'Celoroční komfort', veta: 'Klimatizace, podlahové vytápění v koupelnách a rekuperace.', d: 'M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z' },
    { nazev: 'Rychlá Wi-Fi 6', veta: 'Až 300 Mb/s, i v zahradě.', d: 'M5 12.55a11 11 0 0 1 14.08 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01' },
    { nazev: 'Výborná dostupnost', veta: 'Centrum města, 3 minuty od nádraží.', d: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' },
  ];
}

function sekcePoznejte(
  vety: string[],
  nadpisText = 'Poznejte nás ještě před první návštěvou',
  sCarou = true,
  vyhody?: Vyhoda[],
  base = '',
): string {
  const kruhy = radkyKruhu(vyhody?.length ? vyhody : vyhodyKruhu(), 'nic', base);
  const hlava = sCarou ? vlozenyStred(nadpisText, kruhy) : nadpis(nadpisText, ZLATA, true) + kruhy;
  return [hlava, ...vety.map((t) => odstavec(t)), tlacitkaGalerie()].join('');
}

const POZNEJTE_DOPORUCITEL = [
  'VIVIEN jsme vytvořili s myšlenkou, že ani při pracovní či studijní cestě nemusí být ubytování pouhým místem k přespání.',
  'V historickém domě v centru Českých Budějovic nabízíme pět osobitě navržených apartmánů, které spojují pohodlí vlastního bydlení, promyšlený design a osobní péči naší rodiny.',
  'Záleží nám na tom, abyste nás mohl doporučovat s důvěrou. Udělejte si proto vlastní představu o našich apartmánech a zkušenostech našich hostů.',
];

/** Doporučitel, první mail. Jedno zlaté tlačítko, bez karty a bez výběru termínu. */
export function htmlDoporucitelV7(v: {
  base: string;
  firma: string;
  odkazPotvrzeni: string;
  nadpis?: string;
  dopis?: DopisV7;
  vyhody?: Vyhoda[];
}): string {
  const href = v.odkazPotvrzeni.replaceAll('"', '%22');
  const stred = [
    odstavec(v.dopis?.osloveni || 'Dobrý den, pane Seidenglanzi,'),
    odstavec(v.dopis?.odstavec1 || 'děkuji za příjemný telefonát. Jak jsme se bavili, účastníci vašich kurzů si ubytování v Českých Budějovicích zajišťují samostatně.'),
    odstavec(v.dopis?.odstavec2 || 'Rádi bychom vám nabídli možnost doporučit jim kvalitní a spolehlivé ubytování, aniž byste se musel starat o samotné rezervace nebo organizaci jejich pobytu.'),
    vlozenyStred(
      'Jak by naše spolupráce fungovala',
      radkyKruhu(
        [
          {
            nazev: 'Jednorázové potvrzení',
            veta: 'Pokud vám tato forma spolupráce vyhovuje, stačí ji jednorázově potvrdit.',
            d: 'M20 6L9 17l-5-5',
          },
          {
            nazev: 'Partnerská karta',
            veta: 'Následně vám připravíme vlastní partnerskou kartu s osobním odkazem pro vaše účastníky.',
            d: 'M21 4H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM1 10h22',
          },
          {
            nazev: 'Bez povinnosti',
            veta: 'Bez povinnosti zajišťovat rezervace nebo garantovat počet hostů.',
            d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
          },
        ],
        'nic',
        v.base,
      ),
    ),
    odstavec(v.dopis?.zaver || 'Pane Seidenglanzi, budu ráda, pokud vám tato možnost pomůže při organizaci vašich kurzů. Pokud budete mít jakékoliv otázky, jsem vám k dispozici.'),
    odstavec('Děkuji a přeji vám příjemný den.'),
    tlacitkoSirka('Potvrdit zájem o spolupráci', href, true),
    kontakty(v.firma, null),
    podpis(),
    sekcePoznejte(POZNEJTE_DOPORUCITEL, 'Poznejte nás ještě před první návštěvou', true, v.vyhody, v.base),
    patkaZlata(),
  ].join('');
  return obal(v.nadpis?.trim() || 'Kvalitní zázemí pro účastníky vašich kurzů', stred, v.base, { pozadi: '#100e0c', bezPatky: true });
}

/** Doporučitel po schválení. Karta je hlavní, sdílení je pod ní. */
export function htmlKartaV7(v: {
  base: string;
  firma: string;
  odkazKarty: string;
  odkazHostu: string;
  obrazekKarty: string;
  osloveni?: string;
  vyhody?: Vyhoda[];
}): string {
  const text = tipZpravaSOdkazem('cs', v.odkazHostu);
  const mailto = `mailto:?subject=${encodeURIComponent(tipEmailPredmet.cs)}&body=${encodeURIComponent(text)}`;
  const wa = odkazWhatsApp('', text);
  const stred = [
    odstavec(v.osloveni?.trim() || 'Dobrý den, pane Seidenglanzi,'),
    odstavec('děkuji za potvrzení naší spolupráce. Připravili jsme pro vás osobní partnerskou kartu VIVIEN Club, díky které můžete našim společným hostům jednoduše doporučit ubytování.'),
    odstavec('Na kartě najdete přehled sjednaných výhod i svůj osobní odkaz, který můžete předávat účastníkům vašich kurzů.'),
    zpusob('1', 'Doporučení během několika vteřin'),
    odstavec('Až se vás někdo zeptá na ubytování, stačí mu předat svůj doporučitelský odkaz. Můžete to udělat přímo z tohoto e-mailu nebo prostřednictvím vaší karty.'),
    tlacitkoSirka('Poslat e-mailem', mailto, true),
    tlacitkoSirka('Poslat přes WhatsApp', wa, true),
    `<tr><td style="padding:2px 24px 14px;font-family:${SANS};font-size:13px;line-height:1.5;color:${IVORY};text-align:center;">Váš odkaz<br><a href="${esc(v.odkazHostu)}" style="color:${ZLATA};text-decoration:none;word-break:break-all;">${esc(v.odkazHostu)}</a></td></tr>`,
    odstavec('O vše ostatní se postaráme my. Pokud host využije váš odkaz, jeho doporučení přiřadíme k vaší partnerské kartě.'),
    zpusob('2', 'Nebo až budete mít hosta'),
    odstavec('Stačí zavolat. Nebo jen klikněte na WhatsApp nebo SMS. Zpráva se pošle, nic psát nemusíte.'),
    kontakty(v.firma, null, `Dobrý den, tady ${v.firma}. Měli bychom pro vás hosta. Ozvěte se nám.`),
    odstavec('Tento e-mail si můžete uložit a využívat při každém dalším doporučení.'),
    odstavec('Přeji vám příjemný den.'),
    podpis(),
    sekcePoznejte(POZNEJTE_DOPORUCITEL, 'Poznejte nás ještě před prvním doporučením', true, v.vyhody, v.base),
    patkaZlata(),
  ].join('');
  return obal('Vaše partnerská karta je připravena', stred, v.base, {
    pozadi: '#100e0c',
    bezPatky: true,
    pred: karta(v.obrazekKarty, v.odkazKarty, true),
  });
}
