import { describe, expect, it } from 'vitest';
import {
  dotazPredOdeslanimZnovu,
  nabidnoutOdeslani,
  textTlacitkaOdeslani,
  poplatekKratky,
  cekajiciUkon,
  ukazatDlazdiciOdjezdu,
  poplatekNahled,
  radekZRezervace,
  seradRadky,
  souhrnDne,
  dnyVyberu,
  nahledDne,
  nadpisSouhrnuDne,
  stitekDne,
  posunDen,
  zavaznostProblemuPrijezdu,
  telefonyPrehledu,
  terminKratky,
  textAutomatNebezi,
  textOtevreni,
  textPoplatku,
  rozpisPlateb,
  textVybranehoPoplatku,
  vetaChyby,
  type PrehledRadek,
} from './prehled';
import { normalizujCasPrijezdu } from './cas-prijezdu';
import { prazdnaRezervace } from './store';
import { GUIDE_LANGS } from './types';
import {
  druhZdroje,
  hlavniZprava,
  textCheckinu,
  textBrany,
  textDneNerozbalen,
  textDneSCasem,
  textNerozbalen,
  textZpravy,
  zpravaCheckinu,
  zpravaDneNerozbalen,
  zpravaDneSCasem,
  zpravaHostovi,
  zpravaNerozbalen,
  zpravyMenu,
  ukazatNedojezd,
  zpravaNedojezdu,
  odkazWhatsApp,
  odkazWhatsAppPrehled,
} from './whatsapp-zprava';

describe('tlačítka v přehledu', () => {
  it('na Androidu otevře WhatsApp Business, jinde wa.me', () => {
    const zprava = zpravaHostovi(
      'cs',
      'https://vivien-prijezdy-six.vercel.app/ukazka',
    );
    const android =
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
    const iphone =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    const pocitac =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    const web = odkazWhatsApp('420777111222', zprava);
    const odkaz = odkazWhatsAppPrehled('420777111222', zprava, android);

    expect(odkaz).toContain('package=com.whatsapp.w4b');
    expect(odkaz.startsWith('intent://send/?phone=420777111222&text=')).toBe(true);
    const text = odkaz.slice(odkaz.indexOf('text=') + 5, odkaz.indexOf('#Intent'));
    expect(decodeURIComponent(text)).toBe(zprava);
    expect(zprava).toContain('v kolik se u domu potkáme');
    expect(zprava).toContain('PINy aktivujeme až při osobním předání');
    expect(zprava).toContain('https://vivien-prijezdy-six.vercel.app/ukazka');
    expect(zprava).toContain('Rodina VIVIEN');
    const fallback = odkaz.slice(odkaz.indexOf('S.browser_fallback_url=') + 'S.browser_fallback_url='.length, odkaz.lastIndexOf(';end'));
    expect(decodeURIComponent(fallback)).toBe(web);
    expect(web.startsWith('https://wa.me/420777111222?text=')).toBe(true);

    expect(odkazWhatsAppPrehled('420777111222', zprava, iphone)).toBe(web);
    expect(odkazWhatsAppPrehled('420777111222', zprava, pocitac)).toBe(web);
    expect(odkazWhatsAppPrehled('420777111222', zprava, '')).toBe(web);
  });

  it('u zrušené rezervace skryje odeslání', () => {
    expect(nabidnoutOdeslani('zruseno')).toBe(false);
    expect(dotazPredOdeslanimZnovu('zruseno')).toBeNull();
  });

  it('u odeslaného průvodce se před opakováním zeptá', () => {
    const dotaz = 'Host už průvodce dostal. Opravdu poslat znovu?';
    expect(nabidnoutOdeslani('odeslano')).toBe(true);
    expect(nabidnoutOdeslani('odeslano_s_vyhradou')).toBe(true);
    expect(dotazPredOdeslanimZnovu('odeslano')).toBe(dotaz);
    expect(dotazPredOdeslanimZnovu('odeslano_s_vyhradou')).toBe(dotaz);
  });

  it('tlačítko odeslání rozlišuje první a opakované poslání', () => {
    expect(textTlacitkaOdeslani('neodeslano')).toBe('Poslat průvodce');
    expect(textTlacitkaOdeslani('vraceno')).toBe('Poslat průvodce');
    expect(textTlacitkaOdeslani('odeslano')).toBe('Poslat průvodce znovu');
    expect(textTlacitkaOdeslani('odeslano_s_vyhradou')).toBe('Poslat průvodce znovu');
  });

  it('česká zpráva na WhatsApp je schválené znění (prompt 54)', () => {
    expect(textZpravy('cs')).toContain('online check-in je hotový');
    expect(textZpravy('cs')).toContain('v kolik se u domu potkáme');
    expect(textZpravy('cs')).toContain('PINy aktivujeme až při osobním předání');
    expect(textCheckinu('cs', 'Booking')).toContain('děkujeme, že jste si pro svůj pobyt vybrali');
    expect(textCheckinu('cs', 'Booking')).toContain('Odkaz vám přišel e-mailem');
    expect(textCheckinu('cs', 'Booking')).toContain('Po dokončení check-inu vám automaticky přijde');
    expect(textCheckinu('cs', 'Booking')).not.toContain('odkaz je tady:');
    expect(textCheckinu('cs', 'Airbnb')).toContain('Odkaz vám přišel e-mailem');
    expect(textCheckinu('cs', 'přímá')).toContain('Odkaz vám přišel e-mailem');
    expect(textCheckinu('cs', 'Expedia')).toContain('Odkaz vám přišel e-mailem');
    expect(textCheckinu('de', 'Booking')).toContain('Online-Check-in');
    expect(textCheckinu('de', 'Booking')).not.toContain('Wegweiser');
    expect(textNerozbalen('cs', ['cas'])).toContain('v kolik se u domu potkáme');
    expect(textNerozbalen('cs', ['cas'])).toContain('PINy aktivujeme až při osobním předání');
    expect(textBrany('cs')).toContain('telefon, ze kterého budete otevírat bránu, a SPZ');
    expect(textDneNerozbalen('cs', ['cas', 'pravidla'])).toContain('stále chybí čas setkání u domu, způsob příjezdu');
    expect(textDneSCasem('cs', '16:30')).toContain('v 16:30');
    expect(textDneSCasem('cs', '16:30')).toContain('10 minut');
    expect(textDneSCasem('cs', '21:00')).toContain('teď by to bylo 200\u00A0Kč');
    expect(textDneSCasem('cs', '21:00')).toContain('50\u00A0Kč za každých započatých 15 minut');
    expect(textDneSCasem('en', '21:00')).toContain('for each 15 minutes started');
    expect(textDneSCasem('fi', '21:00')).toContain('jokaisesta alkavasta vartista');
    expect(textDneSCasem('fi', '21:00')).not.toContain('\\u00A0');
    expect(textDneSCasem('fi', '21:00')).toContain('50\u00A0Kč');
  });

  it('krátký termín a poplatek do sbaleného řádku', () => {
    expect(terminKratky('2026-10-12', '2026-10-14')).toBe('12.–14.10.');
    expect(terminKratky('2026-10-30', '2026-11-02')).toBe('30.10.–2.11.');
    expect(terminKratky('2026-10-12', null)).toBe('12.10.');
    expect(poplatekKratky('ano', 2, 2)).toBe('Poplatek 200 Kč');
    expect(poplatekKratky('ne', 2, 2)).toBe('Poplatek ne');
    expect(cekajiciUkon({ predano: true, naMiste: true, denPrijezdu: true, parkovani: 'registrovat' })).toBeNull();
    expect(cekajiciUkon({ predano: false, naMiste: true, denPrijezdu: true, parkovani: 'potvrdit' })).toBe('predani');
    expect(cekajiciUkon({ predano: false, naMiste: false, denPrijezdu: true, parkovani: 'potvrdit' })).toBe('odpoved');
    expect(cekajiciUkon({ predano: false, naMiste: false, denPrijezdu: true, parkovani: 'registrovat' })).toBe('registrace');
    expect(cekajiciUkon({ predano: false, naMiste: false, denPrijezdu: true, parkovani: 'nic' })).toBe('namiste');
    expect(cekajiciUkon({ predano: false, naMiste: false, denPrijezdu: false, parkovani: 'nic' })).toBeNull();
    expect(
      ukazatDlazdiciOdjezdu({
        predano: false,
        apartman: 'V6',
        odjezd: '2026-12-23',
        dnes: '2026-12-22',
        odjel: false,
      }),
    ).toBe(false);
    expect(
      ukazatDlazdiciOdjezdu({
        predano: false,
        apartman: 'V6',
        odjezd: '2026-12-22',
        dnes: '2026-12-22',
        odjel: false,
      }),
    ).toBe(true);
    expect(
      ukazatDlazdiciOdjezdu({
        predano: true,
        apartman: 'V6',
        odjezd: '2026-12-23',
        dnes: '2026-12-22',
        odjel: false,
      }),
    ).toBe(true);
    expect(
      ukazatDlazdiciOdjezdu({
        predano: false,
        apartman: 'V1',
        odjezd: '2026-12-22',
        dnes: '2026-12-22',
        odjel: false,
      }),
    ).toBe(false);
    const bez = poplatekNahled({ poplatek: 'ne', noci: 2, osob: 2, cas: '21:10', vyjezdy: [{ castka: 300 }], zaplaceno: false });
    expect(bez.text).toBe('Poplatek ne');
    expect(bez.rozpis).toBeNull();
    // 21:10 = po domluvě (ne pevných 300 Kč). Součet = městský 200 + výjezd 300.
    const rozpis = poplatekNahled({
      poplatek: 'ano',
      noci: 2,
      osob: 2,
      cas: '21:10',
      vyjezdy: [{ castka: 300 }],
      zaplaceno: false,
    });
    expect(rozpis.text).toBe('Poplatek 500 Kč');
    expect(rozpis.rozpis).toBe(
      '2 osoby × 2 noci × 50 Kč = 200 Kč · pozdní příjezd 21:10 po domluvě · opakovaný výjezd 300 Kč',
    );
    expect(rozpis.stav).toBe('nevybráno');
    expect(
      poplatekNahled({ poplatek: 'ano', noci: 2, osob: 2, cas: '16:30', vyjezdy: [], zaplaceno: true }).stav,
    ).toBe('zaplaceno');
    const vecer = rozpisPlateb({
      poplatek: 'ano',
      noci: 2,
      osob: 2,
      cas: '21:00',
      vyjezdy: [{ castka: 300 }],
    });
    expect(vecer.radky.map((radek) => `${radek.nazev} ${radek.text}`)).toEqual([
      'Městský poplatek 200\u00A0Kč',
      'Příplatek za čas 200\u00A0Kč',
      'Další příjezd 300\u00A0Kč',
    ]);
    expect(vecer.soucet).toBe(700);
    expect(vecer.uplny).toBe(true);
    const rano = rozpisPlateb({ poplatek: 'ano', noci: 2, osob: 2, cas: '16:30', vyjezdy: [] });
    expect(rano.soucet).toBe(200);
    expect(rano.radky[1]?.text).toBe('0\u00A0Kč');
    const domluva = rozpisPlateb({ poplatek: 'ano', noci: 2, osob: 2, cas: 'po23', vyjezdy: [] });
    expect(domluva.uplny).toBe(false);
    expect(domluva.radky[1]?.text).toBe('po domluvě');
    expect(domluva.soucet).toBe(200);
    // Skutečný čas 21:45 = po 21:00 → po domluvě (ne pevná částka).
    const skutecny = rozpisPlateb({
      poplatek: 'ano',
      noci: 2,
      osob: 2,
      cas: '21:00',
      skutecny: '21:45',
      vyjezdy: [],
    });
    expect(skutecny.radky[1]?.text).toBe('po domluvě');
    expect(skutecny.radky[1]?.dovetek).toBe('');
    expect(skutecny.soucet).toBe(200);
    expect(skutecny.uplny).toBe(false);
    const rucni = rozpisPlateb({
      poplatek: 'ano',
      noci: 2,
      osob: 2,
      cas: '21:00',
      skutecny: '21:45',
      rucni: 50,
      vyjezdy: [],
    });
    expect(rucni.radky[1]?.text).toBe('50\u00A0Kč');
    expect(rucni.soucet).toBe(250);
    // 21:45 = po domluvě → žádný automatický návrh částky
    expect(rucni.navrhKc).toBeNull();
    const rucniSNavrhem = rozpisPlateb({
      poplatek: 'ano',
      noci: 2,
      osob: 2,
      cas: '20:00',
      skutecny: '20:45',
      rucni: 50,
      vyjezdy: [],
    });
    expect(rucniSNavrhem.navrhKc).toBe(150);
    expect(vetaChyby({ stav: 'neodeslano', telefonNejisty: false, jinyTelefonNejisty: false })).toBe(
      'Průvodce se neodeslal.',
    );
    expect(textVybranehoPoplatku('2026-10-13T13:50:00.000Z', 'ja')).toContain('Poplatek vybral já');
    expect(textVybranehoPoplatku('2026-10-13T13:50:00.000Z', 'nikol')).toContain('Poplatek vybrala Nikol');
    expect(vetaChyby({ stav: 'odeslano', telefonNejisty: true, jinyTelefonNejisty: false })).toBe(
      'Ověřte předvolbu.',
    );
    expect(vetaChyby({ stav: 'odeslano', telefonNejisty: false, jinyTelefonNejisty: false })).toBeNull();
  });

  it('čas příjezdu bere 1630 i 18:00', () => {
    expect(normalizujCasPrijezdu('1630')).toEqual({ ok: true, cas: '16:30' });
    expect(normalizujCasPrijezdu('1800')).toEqual({ ok: true, cas: '18:00' });
    expect(normalizujCasPrijezdu('930')).toEqual({ ok: true, cas: '09:30' });
    expect(normalizujCasPrijezdu('16:30')).toEqual({ ok: true, cas: '16:30' });
    expect(normalizujCasPrijezdu('9.05')).toEqual({ ok: true, cas: '09:05' });
    expect(normalizujCasPrijezdu('')).toEqual({ ok: true, cas: null });
    expect(normalizujCasPrijezdu('1660').ok).toBe(false);
    expect(normalizujCasPrijezdu('2500').ok).toBe(false);
  });

  it('čas příjezdu se doplní ve všech jazycích', () => {
    for (const lang of GUIDE_LANGS) {
      const text = textDneSCasem(lang, '16:30');
      expect(text).toContain('16:30');
      expect(text).not.toContain('{čas}');
      expect(text).not.toContain('{час}');
    }
  });

  it('nahoře v menu je zpráva podle stavu', () => {
    expect(
      hlavniZprava({ stav: 'bez_checkinu', otevrenoPocet: 0, casPrijezdu: null, prijezd: '2026-10-11', dnes: '2026-10-11' }),
    ).toBe('checkin');
    expect(
      hlavniZprava({ stav: 'odeslano', otevrenoPocet: 0, casPrijezdu: null, prijezd: '2026-10-12', dnes: '2026-10-11' }),
    ).toBe('neotevrel');
    expect(
      hlavniZprava({ stav: 'odeslano', otevrenoPocet: 2, casPrijezdu: null, prijezd: '2026-10-12', dnes: '2026-10-11', chybi: ['cas', 'zpusob', 'pravidla'] }),
    ).toBe('denNerozbalen');
    expect(
      hlavniZprava({
        stav: 'odeslano',
        otevrenoPocet: 2,
        casPrijezdu: '16:30',
        prijezd: '2026-10-11',
        dnes: '2026-10-11',
        chybi: [],
      }),
    ).toBe('denCas');
    expect(
      hlavniZprava({ stav: 'odeslano', otevrenoPocet: 2, casPrijezdu: null, prijezd: '2026-10-12', dnes: '2026-10-11', chybi: ['cas'] }),
    ).toBe('denNerozbalen');
  });

  it('v den příjezdu je předvybraný 2. stupeň průvodce i bez předchozích zpráv', () => {
    const menu = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      pruvodce: 'https://pruvodce.example/host',
      otevrenoPocet: 0,
      casPrijezdu: null,
      prijezd: '2026-10-15',
      dnes: '2026-10-15',
      chybi: ['cas', 'zpusob', 'pravidla'],
      historie: [],
    });
    expect(menu.find((z) => z.vychozi)?.id).toBe('denNerozbalen');
    expect(menu.find((z) => z.id === 'denNerozbalen')?.text).not.toContain('může to skončit jako nedojezd');
    expect(menu.find((z) => z.id === 'pruvodce3')?.text).toContain('může to skončit jako nedojezd');
    expect(menu.some((z) => z.id === 'nedojezd')).toBe(false);
  });

  it('den příjezdu má dvě verze podle políčka času', () => {
    const odkaz = 'https://pruvodce.example/host';
    const bez = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      zdroj: 'Booking',
      pruvodce: odkaz,
      otevrenoPocet: 2,
      casPrijezdu: null,
      prijezd: '2026-10-11',
      dnes: '2026-10-11',
    });
    expect(bez.map((z) => z.id)).toEqual([
      'shrnuti',
      'checkin',
      'checkin2',
      'checkin3',
      'neotevrel',
      'nerozbalen',
      'denNerozbalen',
      'pruvodce3',
      'denCas',
      'doklady',
      'brana',
      'brana2',
      'brana3',
    ]);
    expect(bez.some((z) => z.id === 'nedojezd')).toBe(false);
    // 2. stupeň bez hrozeb; hrozby jen u 3. stupně.
    expect(bez.find((z) => z.id === 'denNerozbalen')?.text).not.toContain('může to skončit jako nedojezd');
    expect(bez.find((z) => z.id === 'denNerozbalen')?.text).toContain(odkaz);
    expect(bez.find((z) => z.id === 'pruvodce3')?.text).toContain('může to skončit jako nedojezd');
    expect(bez.find((z) => z.id === 'doklady')?.nazev).toBe('Doklady k předání');
    expect(bez.find((z) => z.vychozi)?.id).not.toBe('doklady');

    const sCasem = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      zdroj: 'Booking',
      pruvodce: odkaz,
      otevrenoPocet: 2,
      casPrijezdu: '16:30',
      prijezd: '2026-10-11',
      dnes: '2026-10-11',
    });
    expect(sCasem.map((z) => z.id)).toEqual([
      'shrnuti',
      'checkin',
      'checkin2',
      'checkin3',
      'neotevrel',
      'nerozbalen',
      'denNerozbalen',
      'pruvodce3',
      'denCas',
      'doklady',
      'brana',
      'brana2',
      'brana3',
    ]);
    expect(sCasem.find((z) => z.vychozi)?.id).not.toBe('nedojezd');
    expect(sCasem.find((z) => z.vychozi)?.id).not.toBe('doklady');
    const textSeCasem = sCasem.find((z) => z.id === 'denCas')?.text || '';
    expect(textSeCasem).toBe(`${textDneSCasem('cs', '16:30')}\n\n${odkaz}\n\nRodina VIVIEN`);
    expect(textSeCasem).toContain('16:30');
    expect(textSeCasem).not.toContain('4:30');
    expect(textSeCasem.toLowerCase()).not.toContain('cizineck');
    expect(zpravaDneSCasem('en', '16:30', odkaz)).toContain('at 16:30');
  });

  it('Vše připraveno je v menu, i když brána ještě není potvrzená', () => {
    const menu = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      pruvodce: 'https://pruvodce.example/host',
      otevrenoPocet: 2,
      casPrijezdu: '16:00',
      zpusob: 'auto',
      prijezd: '2026-12-14',
      dnes: '2026-12-14',
      telefonBrana: '+420777111222',
      branaRegistrovano: null,
      souhlas: true,
      chybi: [],
    });
    const polozka = menu.find((z) => z.id === 'shrnuti');
    expect(polozka?.nazev).toBe('Vše připraveno');
    expect(polozka?.text).toContain('16:00');
    expect(polozka?.vychozi).toBe(false);

    const odeslane = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      pruvodce: 'https://pruvodce.example/host',
      otevrenoPocet: 2,
      casPrijezdu: '16:00',
      zpusob: 'auto',
      prijezd: '2026-12-14',
      dnes: '2026-12-14',
      telefonBrana: '+420777111222',
      branaRegistrovano: '2026-12-14T08:00:00.000Z',
      souhlas: true,
      chybi: [],
      shrnutiKdy: '2026-12-14T08:05:00.000Z',
      shrnutiOtisk: '16:00|auto|+420777111222',
    });
    expect(odeslane.some((z) => z.id === 'shrnuti')).toBe(true);
    expect(odeslane.find((z) => z.id === 'shrnuti')?.vychozi).toBe(false);
  });

  it('poslední výzva průvodce až po 3. stupni, den předem / den příjezdu', () => {
    const text = zpravaNedojezdu('cs');
    expect(text).toContain('nedojezd (no-show)');
    expect(text).toContain('+420\u00A0604\u00A0692\u00A0573');
    expect(text.endsWith('\nRodina VIVIEN')).toBe(true);
    expect(zpravaNedojezdu('de')).toContain('Nichtanreise (No-Show)');
    expect(zpravaNedojezdu('es')).toContain('no presentado (no-show)');
    expect(zpravaNedojezdu('en')).toContain('no-show');
    const zaklad = {
      stav: 'odeslano',
      otevrenoPocet: 2,
      chybi: ['cas'] as string[],
      predano: '',
      naMiste: false,
    };
    expect(ukazatNedojezd({ ...zaklad, casPrijezdu: null, prijezd: '2026-10-15', dnes: '2026-10-15' })).toBe(true);
    expect(ukazatNedojezd({ ...zaklad, casPrijezdu: null, prijezd: '2026-10-15', dnes: '2026-10-14' })).toBe(true);
    expect(ukazatNedojezd({ ...zaklad, casPrijezdu: null, prijezd: '2026-10-15', dnes: '2026-10-12' })).toBe(false);
    expect(
      ukazatNedojezd({
        ...zaklad,
        chybi: [],
        otevrenoPocet: 2,
        casPrijezdu: '16:30',
        prijezd: '2026-10-15',
        dnes: '2026-10-15',
      }),
    ).toBe(false);
    expect(
      ukazatNedojezd({
        ...zaklad,
        chybi: [],
        otevrenoPocet: 0,
        casPrijezdu: '16:30',
        prijezd: '2026-10-15',
        dnes: '2026-10-15',
      }),
    ).toBe(true);
    expect(
      ukazatNedojezd({ ...zaklad, casPrijezdu: null, prijezd: '2026-10-15', dnes: '2026-10-15', predano: '17:03' }),
    ).toBe(false);
    const bezPoctu = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      pruvodce: null,
      otevrenoPocet: 2,
      casPrijezdu: null,
      prijezd: '2026-10-15',
      dnes: '2026-10-15',
      chybi: ['cas'],
      historie: [],
    });
    expect(bezPoctu.some((z) => z.id === 'nedojezd')).toBe(false);
    const poTrech = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      pruvodce: null,
      otevrenoPocet: 2,
      casPrijezdu: null,
      prijezd: '2026-10-15',
      dnes: '2026-10-15',
      chybi: ['cas'],
      historie: [
        { co: 'WhatsApp: Průvodce nerozbalen' },
        { co: 'WhatsApp: Den příjezdu, průvodce nerozbalen' },
        { co: 'WhatsApp: Průvodce, důrazný' },
      ],
    });
    expect(poTrech.some((z) => z.id === 'nedojezd')).toBe(true);
    expect(poTrech.find((z) => z.id === 'nedojezd')?.vystraha).toBe(true);
    const menu = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      pruvodce: null,
      otevrenoPocet: 2,
      casPrijezdu: '16:30',
      prijezd: '2026-10-15',
      dnes: '2026-10-15',
      chybi: [],
    });
    expect(menu.some((z) => z.id === 'nedojezd')).toBe(false);
    expect(menu.some((z) => z.vychozi && z.id === 'nedojezd')).toBe(false);
  });

  it('check-in: URL nebo univerzální věta, podpis jednou, všechny stupně v menu', () => {
    expect(druhZdroje('Booking.com')).toBe('booking');
    expect(druhZdroje('Airbnb')).toBe('airbnb');
    expect(druhZdroje('přímá')).toBe('prima');
    expect(druhZdroje('')).toBe('jiny');
    const booking = zpravaCheckinu('cs', 'Booking');
    expect(booking).toContain('Odkaz vám přišel e-mailem');
    expect(booking).toContain('děkujeme, že jste si pro svůj pobyt vybrali');
    expect(booking.split('Rodina VIVIEN').length - 1).toBe(1);
    expect(booking.endsWith('Rodina VIVIEN')).toBe(true);
    expect(booking).not.toContain('https://');
    expect(booking).not.toContain('{');
    expect(zpravaCheckinu('cs', 'Airbnb')).toContain('Odkaz vám přišel e-mailem');
    expect(zpravaCheckinu('cs', 'přímá')).toContain('Odkaz vám přišel e-mailem');
    const sOdkazem = zpravyMenu({
      stav: 'bez_checkinu',
      lang: 'cs',
      zdroj: 'Airbnb',
      pruvodce: 'https://pruvodce.example/host',
      otevrenoPocet: 0,
      casPrijezdu: null,
      prijezd: '2026-10-11',
      dnes: '2026-10-11',
    });
    expect(sOdkazem.map((z) => z.id)).toEqual(
      expect.arrayContaining(['checkin', 'checkin2', 'checkin3', 'brana', 'brana2', 'brana3']),
    );
    expect(sOdkazem.find((z) => z.vychozi)?.id).toBe('checkin2');
    expect(sOdkazem.find((z) => z.id === 'checkin')?.nazev).toBe('Check-in · 1. stupeň');
    expect(sOdkazem.find((z) => z.id === 'checkin2')?.text).toContain('stále nemáme');
    expect(sOdkazem.find((z) => z.vychozi)?.text).toContain('Odkaz vám přišel e-mailem');
    expect(sOdkazem.find((z) => z.vychozi)?.text).not.toContain('https://');
    const url = 'https://checkin.example.com/formular/120260541';
    const sFormularem = zpravaCheckinu('cs', 'Booking', url);
    expect(sFormularem).toContain(url);
    expect(sFormularem).not.toContain('odkaz je tady:');
    expect(sFormularem).not.toContain('Odkaz vám přišel e-mailem');
    expect(sFormularem).not.toContain('{');
    expect(sFormularem).toContain('Rodina VIVIEN');
  });

  it('podpis je pod odkazem a u zprávy bez odkazu hned pod textem', () => {
    const odkaz = 'https://pruvodce.example/host';
    const pruvodce = zpravaHostovi('cs', odkaz);
    const cas = zpravaNerozbalen('cs', ['cas'], null);
    const den = zpravaDneNerozbalen('cs', ['cas'], odkaz);
    expect(pruvodce).toBe(`${textZpravy('cs')}\n\n${odkaz}\n\nRodina VIVIEN`);
    expect(den.indexOf(odkaz)).toBeLessThan(den.lastIndexOf('\nRodina VIVIEN'));
    expect(den.endsWith('\nRodina VIVIEN')).toBe(true);
    expect(cas).toBe(`${textNerozbalen('cs', ['cas'])}\n\nRodina VIVIEN`);
    expect(cas).not.toContain('https://');
    expect(zpravaHostovi('en', odkaz)).toContain('The VIVIEN family');
    expect(zpravaHostovi('de', odkaz)).toContain('Familie VIVIEN');
  });

  it('poplatek ukáže částku, v ceně, nebo otazník', () => {
    expect(textPoplatku('ano', 2, 2)).toBe('Poplatek: 200 Kč (2 noci × 2 osoby)');
    expect(textPoplatku('ne', 2, 2)).toBe('Poplatek: 200 Kč, v ceně');
    expect(textPoplatku('neznamo', 2, 2)).toBe('Poplatek: 200 Kč ?');
    expect(textPoplatku('neznamo', null, null)).toBe('Poplatek: ?');
  });

  it('otevření má tři stavy', () => {
    expect(textOtevreni(3, '2026-10-10T12:32:00.000Z').text).toBe('Otevřel 10. 10. 14:32 (3×)');
    expect(textOtevreni(3, '2026-10-10T12:32:00.000Z').ton).toBe('ano');
    expect(textOtevreni(0, null)).toEqual({ text: 'Zatím neotevřel', ton: 'ne' });
    expect(textOtevreni(null, null)).toEqual({ text: 'Nevíme', ton: 'nevim' });
  });

  it('otevřený průvodce bez času je samostatný stav', () => {
    const otevrel = radekZRezervace({
      ...prazdnaRezervace('1', '2026-10-01T00:00:00.000Z'),
      otevrenoPocet: 1,
      casPrijezdu: null,
    });
    const neotevrel = radekZRezervace({
      ...prazdnaRezervace('2', '2026-10-01T00:00:00.000Z'),
      otevrenoPocet: 0,
      casPrijezdu: null,
    });
    expect(otevrel.rozbalenText).toBe('Průvodce nerozbalen · chybí: čas, způsob příjezdu, pravidla');
    expect(otevrel.rozbalen).toBe(false);
    expect(neotevrel.rozbalenText).toBe(otevrel.rozbalenText);
  });

  it('kdo už odjel, je dole, nejbližší příjezd nahoře', () => {
    const now = new Date('2026-10-11T08:00:00.000Z');
    const radek = (id: string, prijezd: string, odjezd: string): PrehledRadek =>
      radekZRezervace({
        ...prazdnaRezervace(id, '2026-10-01T00:00:00.000Z'),
        prijezd,
        odjezd,
        otevrenoPocet: 0,
      });
    const serazeno = seradRadky(
      [radek('c', '2026-10-09', '2026-10-10'), radek('b', '2026-10-13', '2026-10-15'), radek('a', '2026-10-11', '2026-10-12')],
      now,
    );
    expect(serazeno.map((r) => r.rezervace)).toEqual(['a', 'b', 'c']);
  });

  it('v rámci dne řadí podle času příjezdu, pak apartmánu', () => {
    const now = new Date('2026-10-11T08:00:00.000Z');
    const radek = (
      id: string,
      apartman: 'V1' | 'V2' | 'V5',
      cas: string | null,
      predano?: string | null,
    ): PrehledRadek =>
      radekZRezervace({
        ...prazdnaRezervace(id, '2026-10-01T00:00:00.000Z'),
        prijezd: '2026-10-11',
        odjezd: '2026-10-12',
        apartman,
        casPrijezdu: cas,
        predano: predano ?? null,
        otevrenoPocet: 0,
      });
    const serazeno = seradRadky(
      [radek('c', 'V1', '18:00'), radek('b', 'V5', '11:00'), radek('a', 'V2', '11:00'), radek('d', 'V1', null)],
      now,
    );
    expect(serazeno.map((r) => r.rezervace)).toEqual(['a', 'b', 'c', 'd']);

    const poPredani = seradRadky(
      [
        radek('a', 'V2', '11:00', '2026-10-11T09:00:00.000Z'),
        radek('b', 'V5', '12:00'),
        radek('c', 'V1', '18:00'),
      ],
      now,
    );
    expect(poPredani.map((r) => r.rezervace)).toEqual(['b', 'c', 'a']);
  });

  it('varování Automatu po 15 minutách ticha', () => {
    const now = new Date('2026-10-11T12:00:00.000Z');
    expect(textAutomatNebezi('2026-10-11T11:50:00.000Z', now)).toBeNull();
    expect(textAutomatNebezi('2026-10-11T11:44:00.000Z', now)).toMatch(/^Automat neběží od /);
    expect(textAutomatNebezi(null, now)).toMatch(/^Automat neběží/);
  });

  it('souhrn dne seřadí hosty podle času příjezdu', () => {
    const a = radekZRezervace({
      ...prazdnaRezervace('a', '2026-10-01T00:00:00.000Z'),
      prijezd: '2026-10-11',
      odjezd: '2026-10-12',
      jmeno: 'Pozdě',
      casPrijezdu: '18:00',
      otevrenoPocet: 1,
      stav: 'odeslano',
    });
    const b = radekZRezervace({
      ...prazdnaRezervace('b', '2026-10-01T00:00:00.000Z'),
      prijezd: '2026-10-11',
      odjezd: '2026-10-12',
      jmeno: 'Dřív',
      casPrijezdu: '11:00',
      otevrenoPocet: 0,
      stav: 'neodeslano',
    });
    const s = souhrnDne([a, b], '2026-10-11');
    expect(s.pocet).toBe(2);
    expect(s.otevrelo).toBe(1);
    expect(s.neodeslano).toBe(1);
    expect(s.plan.map((h) => h.jmeno)).toEqual(['Dřív', 'Pozdě']);
  });

  it('souhrn dne nepočítá zrušené rezervace', () => {
    const ok = radekZRezervace({
      ...prazdnaRezervace('ok', '2026-10-01T00:00:00.000Z'),
      prijezd: '2026-10-11',
      odjezd: '2026-10-12',
      jmeno: 'Platný',
      casPrijezdu: '14:00',
      stav: 'odeslano',
    });
    const zrus = radekZRezervace({
      ...prazdnaRezervace('z', '2026-10-01T00:00:00.000Z'),
      prijezd: '2026-10-11',
      odjezd: '2026-10-12',
      jmeno: 'Joachim Born',
      casPrijezdu: null,
      stav: 'zruseno',
    });
    const s = souhrnDne([ok, zrus], '2026-10-11');
    expect(s.pocet).toBe(1);
    expect(s.plan.map((h) => h.jmeno)).toEqual(['Platný']);
  });

  it('výběr dnů: stítky, ↓↑⌀ a barevné tečky', () => {
    expect(dnyVyberu('2026-10-29')).toEqual([
      '2026-10-29',
      '2026-10-30',
      '2026-10-31',
      '2026-11-01',
      '2026-11-02',
      '2026-11-03',
      '2026-11-04',
      '2026-11-05',
    ]);
    expect(stitekDne('2026-10-29', '2026-10-29')).toBe('Dnes');
    expect(stitekDne('2026-10-31', '2026-10-29')).toBe('So 31');
    expect(nadpisSouhrnuDne('2026-10-29', '2026-10-29')).toBe('Dnes přijíždí');
    expect(nadpisSouhrnuDne('2026-10-31', '2026-10-29')).toBe('v sobotu přijíždí');
    expect(posunDen('2026-10-29', 7)).toBe('2026-11-05');

    const ok = radekZRezervace({
      ...prazdnaRezervace('ok', '2026-10-01T00:00:00.000Z'),
      prijezd: '2026-10-30',
      odjezd: '2026-10-31',
      apartman: 'V1',
      jmeno: 'Hotový',
      casPrijezdu: '15:00',
      zpusobPrijezdu: 'pesky',
      souhlasPravidel: { kdy: '2026-10-01T00:00:00.000Z', jazyk: 'cs', verze: '1' },
      stav: 'odeslano',
    });
    const problem = radekZRezervace({
      ...prazdnaRezervace('prob', '2026-10-01T00:00:00.000Z'),
      prijezd: '2026-10-30',
      odjezd: '2026-11-01',
      apartman: 'V2',
      jmeno: 'Bez času',
      casPrijezdu: null,
      stav: 'odeslano',
    });
    const odjezd = radekZRezervace({
      ...prazdnaRezervace('odj', '2026-10-01T00:00:00.000Z'),
      prijezd: '2026-10-28',
      odjezd: '2026-10-30',
      apartman: 'V3',
      jmeno: 'Odjezd',
      stav: 'odeslano',
    });
    const n = nahledDne([ok, problem, odjezd], '2026-10-30', '2026-10-29');
    expect(n.prijezdy).toBe(2);
    expect(n.odjezdy).toBe(1);
    expect(n.problem).toBe(true);
    expect(n.problemy).toEqual(['cas']);
    // V1 a V2 přespí 30. 10. (odjezd až potom). V3 už odjel. Volné 3 z 5.
    expect(n.volne).toBe(3);
    expect(nahledDne([ok], '2026-10-30', '2026-10-29').problem).toBe(false);
    expect(nahledDne([ok], '2026-10-30', '2026-10-29').volne).toBe(4);
  });

  it('závažnost problému: check-in před časem před branou před hotovým', () => {
    const checkin = radekZRezervace({
      ...prazdnaRezervace('c', '2026-10-01T00:00:00.000Z'),
      stav: 'bez_checkinu',
      prijezd: '2026-10-30',
      odjezd: '2026-10-31',
    });
    const cas = radekZRezervace({
      ...prazdnaRezervace('t', '2026-10-01T00:00:00.000Z'),
      stav: 'odeslano',
      prijezd: '2026-10-30',
      odjezd: '2026-10-31',
      casPrijezdu: null,
    });
    const brana = radekZRezervace({
      ...prazdnaRezervace('b', '2026-10-01T00:00:00.000Z'),
      stav: 'odeslano',
      prijezd: '2026-10-30',
      odjezd: '2026-10-31',
      casPrijezdu: '15:00',
      zpusobPrijezdu: 'auto',
      telefonBrana: null,
      spz: null,
      spzPujcene: false,
    });
    const ok = radekZRezervace({
      ...prazdnaRezervace('o', '2026-10-01T00:00:00.000Z'),
      stav: 'odeslano',
      prijezd: '2026-10-30',
      odjezd: '2026-10-31',
      casPrijezdu: '16:00',
      zpusobPrijezdu: 'pesky',
    });
    expect(zavaznostProblemuPrijezdu(checkin)).toBe(0);
    expect(zavaznostProblemuPrijezdu(cas)).toBe(1);
    expect(zavaznostProblemuPrijezdu(brana)).toBe(2);
    expect(zavaznostProblemuPrijezdu(ok)).toBe(3);
  });

  it('u neodeslané rezervace se neptá a odeslání nabídne', () => {
    expect(nabidnoutOdeslani('neodeslano')).toBe(true);
    expect(nabidnoutOdeslani('vraceno')).toBe(true);
    expect(nabidnoutOdeslani('bez_checkinu')).toBe(true);
    expect(dotazPredOdeslanimZnovu('neodeslano')).toBeNull();
  });

  it('stejné číslo z check-inu a z rezervace ukáže jednou', () => {
    const rec = {
      ...prazdnaRezervace('1', '2026-10-01T00:00:00.000Z'),
      telefon: '+420777123456',
      telefonWa: '420777123456',
      telefonRezervace: '+420777123456',
      telefonRezervaceWa: '420777123456',
    };
    const t = telefonyPrehledu(rec);
    expect(t.text).toBe('+420 777 123 456');
    expect(t.jinyText).toBeNull();
  });

  it('jiné číslo z rezervace zůstane pod hlavním', () => {
    const rec = {
      ...prazdnaRezervace('1', '2026-10-01T00:00:00.000Z'),
      telefon: '+420777111222',
      telefonWa: '420777111222',
      telefonRezervace: '+420777123456',
      telefonRezervaceWa: '420777123456',
    };
    const t = telefonyPrehledu(rec);
    expect(t.text).toBe('+420 777 111 222');
    expect(t.jinyText).toBe('+420 777 123 456');
    expect(t.jinyWa).toBe('420777123456');
  });

  it('číslo bez předvolby se v přehledu doplní podle země', () => {
    const t = telefonyPrehledu({
      ...prazdnaRezervace('1', '2026-10-01T00:00:00.000Z'),
      narodnost: 'DEU',
      telefon: '1701234567',
      telefonWa: null,
    });
    expect(t.text).toBe('+49 1701234567');
    expect(t.wa).toBe('491701234567');
    expect(t.nejisty).toBe(false);
  });
});
