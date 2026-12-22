import { describe, expect, it } from 'vitest';
import { GUIDE_LANGS } from './types';
import {
  CHECKIN_1_BEZ_PINU,
  CHECKIN_1_VETA,
  CHECKIN_2_BEZ_PINU,
  NEDOJEZD_BEZ_PINU_PARKOVANI,
  ODKAZ_UNIVERZALNI,
  ZPRAVA_BRANA_1,
  ZPRAVA_BRANA_2,
  ZPRAVA_BRANA_3,
  ZPRAVA_CHECKIN_1,
  ZPRAVA_CHECKIN_2,
  ZPRAVA_CHECKIN_3,
  ZPRAVA_CHECKIN_NEDOJEZD,
  ZPRAVA_DEN_CAS,
  ZPRAVA_ODJEZD,
  ZPRAVA_PRUVODCE_1,
  ZPRAVA_PRUVODCE_2,
  ZPRAVA_PRUVODCE_3,
  ZPRAVA_PRUVODCE_1_V6,
  ZPRAVA_PRUVODCE_2_V6,
  ZPRAVA_PRUVODCE_3_V6,
  NEOTEVREL_V6,
  ZPRAVA_PRUVODCE_EMAIL,
  ZPRAVA_PRUVODCE_EMAIL_BEZ,
} from './zpravy-stupne';
import {
  textCheckinu,
  textDneNerozbalen,
  textDneSCasem,
  textNeotevrel,
  textNerozbalen,
  textPruvodce3,
  textZpravy,
  zpravaBrany,
  zpravaCheckinu,
  zpravaCheckinNedojezdu,
  zpravaHostovi,
  zpravaPruvodce3,
  zpravaPruvodceEmail,
  zpravyMenu,
} from './whatsapp-zprava';

const TABULKY = [
  ZPRAVA_CHECKIN_1,
  ZPRAVA_CHECKIN_2,
  ZPRAVA_CHECKIN_3,
  ZPRAVA_CHECKIN_NEDOJEZD,
  ZPRAVA_PRUVODCE_1,
  ZPRAVA_PRUVODCE_2,
  ZPRAVA_PRUVODCE_3,
  ZPRAVA_PRUVODCE_1_V6,
  ZPRAVA_PRUVODCE_2_V6,
  ZPRAVA_PRUVODCE_3_V6,
  NEOTEVREL_V6,
  ZPRAVA_PRUVODCE_EMAIL,
  ZPRAVA_PRUVODCE_EMAIL_BEZ,
  ZPRAVA_DEN_CAS,
  ZPRAVA_BRANA_1,
  ZPRAVA_BRANA_2,
  ZPRAVA_BRANA_3,
  ZPRAVA_ODJEZD,
  ODKAZ_UNIVERZALNI,
];

describe('zprávy stupně', () => {
  it('žádný jazyk nemá prázdný text', () => {
    for (const tab of TABULKY) {
      for (const lang of GUIDE_LANGS) {
        expect(tab[lang]?.trim().length).toBeGreaterThan(10);
      }
    }
  });

  it('ve hotové zprávě nezůstane zástupný symbol', () => {
    for (const lang of GUIDE_LANGS) {
      expect(zpravaCheckinu(lang, 'Booking')).not.toContain('{');
      expect(zpravaCheckinu(lang, 'Booking', 'https://example.com/c')).not.toContain('{');
      expect(zpravaCheckinNedojezdu(lang)).not.toContain('{');
      expect(zpravaBrany(lang, 2)).not.toContain('{');
      expect(zpravaPruvodce3(lang, null)).not.toContain('{');
      expect(zpravaPruvodceEmail(lang, 'https://example.com/p', 'Jana')).not.toContain('{');
      expect(zpravaPruvodceEmail(lang, 'https://example.com/p', null)).not.toContain('{');
    }
  });

  it('první check-in u River Dream jmenuje sérii, u ostatních zůstane VIVIEN Apartments', () => {
    for (const lang of GUIDE_LANGS) {
      const river = zpravaCheckinu(lang, 'Booking', null, 1, 'V6');
      const ostatni = zpravaCheckinu(lang, 'Booking', null, 1, 'V1');
      expect(ZPRAVA_CHECKIN_1[lang]).toContain(CHECKIN_1_VETA[lang].apartmany);
      expect(river).toContain(CHECKIN_1_VETA[lang].river);
      expect(river).not.toContain(CHECKIN_1_VETA[lang].apartmany);
      expect(ostatni).toContain(CHECKIN_1_VETA[lang].apartmany);
      expect(ostatni).not.toContain('River Dream');
    }
  });

  it('po e-mailu varianta B s křestním jménem', () => {
    const t = zpravaPruvodceEmail('cs', 'https://example.com/p', 'Jana');
    expect(t).toContain('Jana, váš průvodce k příjezdu je připravený');
    expect(t).toContain('https://example.com/p');
  });

  it('byt bez PINů dostane zprávy bez PINů, V1 zůstane původní', () => {
    for (const lang of GUIDE_LANGS) {
      expect(textZpravy(lang, 'V6')).toBe(ZPRAVA_PRUVODCE_1_V6[lang]);
      expect(textNerozbalen(lang, ['cas'], 'V6')).toBe(ZPRAVA_PRUVODCE_1_V6[lang]);
      expect(textDneNerozbalen(lang, ['cas'], 'V6')).toBe(ZPRAVA_PRUVODCE_2_V6[lang]);
      expect(textPruvodce3(lang, 'V6')).toBe(ZPRAVA_PRUVODCE_3_V6[lang]);
      expect(textNeotevrel(lang, 'V6')).toBe(NEOTEVREL_V6[lang]);
      expect(textZpravy(lang, 'V6')).not.toMatch(/PIN/i);
      expect(textDneNerozbalen(lang, ['cas'], 'V6')).not.toMatch(/PIN/i);
      expect(textPruvodce3(lang, 'V6')).not.toMatch(/PIN/i);
      expect(textNeotevrel(lang, 'V6')).not.toMatch(/PIN/i);
      expect(textZpravy(lang, 'V1')).toBe(ZPRAVA_PRUVODCE_1[lang]);
      expect(textNerozbalen(lang, ['cas'], 'V1')).toBe(ZPRAVA_PRUVODCE_1[lang]);
      expect(textDneNerozbalen(lang, ['cas'], 'V1')).toBe(ZPRAVA_PRUVODCE_2[lang]);
      expect(textPruvodce3(lang, 'V1')).toBe(ZPRAVA_PRUVODCE_3[lang]);
      expect(textZpravy(lang)).toBe(ZPRAVA_PRUVODCE_1[lang]);
    }
    expect(textZpravy('cs', 'V1')).toContain('PINy aktivujeme až při osobním předání');
    expect(textZpravy('cs', 'V6')).toContain('Klíče vám předáme osobně u domu.');
    expect(textZpravy('cs', 'V6')).not.toContain('PIN');
    expect(zpravaHostovi('cs', 'https://example.com/p', 1, 'V6')).toContain(ZPRAVA_PRUVODCE_1_V6.cs);
    expect(zpravaPruvodce3('en', null, 'V6')).toContain(ZPRAVA_PRUVODCE_3_V6.en);
    const menuV6 = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      pruvodce: 'https://pruvodce.example/host',
      otevrenoPocet: 0,
      casPrijezdu: null,
      prijezd: '2026-12-30',
      dnes: '2026-12-22',
      apartman: 'V6',
    });
    const menuV1 = zpravyMenu({
      stav: 'odeslano',
      lang: 'cs',
      pruvodce: 'https://pruvodce.example/host',
      otevrenoPocet: 0,
      casPrijezdu: null,
      prijezd: '2026-12-30',
      dnes: '2026-12-22',
      apartman: 'V1',
    });
    expect(menuV6.find((z) => z.id === 'neotevrel')?.text).toContain('Klíče vám předáme osobně u domu.');
    expect(menuV6.find((z) => z.id === 'neotevrel')?.text).not.toMatch(/PIN|brán/i);
    expect(menuV6.find((z) => z.id === 'nerozbalen')?.text).not.toMatch(/PIN|brán/i);
    expect(menuV6.find((z) => z.id === 'denNerozbalen')?.text).not.toMatch(/PIN|brán/i);
    expect(menuV6.find((z) => z.id === 'pruvodce3')?.text).not.toMatch(/PIN|brán/i);
    expect(menuV6.some((z) => z.id === 'brana' || z.id === 'brana2' || z.id === 'brana3')).toBe(false);
    expect(menuV1.find((z) => z.id === 'neotevrel')?.text).toContain('PINy aktivujeme až při osobním předání');
    expect(menuV1.find((z) => z.id === 'denNerozbalen')?.text).toContain('vstupní PINy');
  });

  it('check-in se ptá na setkání u domu, V6 bez PINů a bez brány, V1 s PINy', () => {
    for (const lang of GUIDE_LANGS) {
      const v1a = textCheckinu(lang, 'Booking', null, 1, 'V1');
      const v6a = textCheckinu(lang, 'Booking', null, 1, 'V6');
      const v1b = textCheckinu(lang, 'Booking', null, 2, 'V1');
      const v6b = textCheckinu(lang, 'Booking', null, 2, 'V6');
      const v1c = textCheckinu(lang, 'Booking', null, 3, 'V1');
      const v6c = textCheckinu(lang, 'Booking', null, 3, 'V6');
      const v1n = zpravaCheckinNedojezdu(lang, null, 'V1');
      const v6n = zpravaCheckinNedojezdu(lang, null, 'V6');
      expect(v1a).toContain(CHECKIN_1_BEZ_PINU[lang].pin.stare.trim());
      expect(v1a).toContain(CHECKIN_1_BEZ_PINU[lang].brana.stare);
      expect(v6a).toContain(CHECKIN_1_VETA[lang].river);
      expect(v6a).not.toContain(CHECKIN_1_BEZ_PINU[lang].pin.stare.trim());
      expect(v6a).not.toContain(CHECKIN_1_BEZ_PINU[lang].brana.stare);
      expect(v6a).not.toMatch(/PIN/i);
      expect(v1b).toContain(CHECKIN_2_BEZ_PINU[lang].stare);
      expect(v6b).toContain(CHECKIN_2_BEZ_PINU[lang].nove);
      expect(v6b).not.toContain(CHECKIN_2_BEZ_PINU[lang].stare);
      expect(v6b).not.toMatch(/PIN/i);
      expect(v1c).toBe(v6c);
      expect(v1n).toContain(NEDOJEZD_BEZ_PINU_PARKOVANI[lang].stare);
      expect(v6n).not.toContain(NEDOJEZD_BEZ_PINU_PARKOVANI[lang].stare);
      expect(v6n).not.toMatch(/PIN/i);
      expect(ZPRAVA_CHECKIN_2[lang]).toContain(
        lang === 'cs' ? 'v kolik se u domu potkáme' : CHECKIN_2_MEETING[lang],
      );
      expect(ZPRAVA_CHECKIN_3[lang]).toContain(
        lang === 'cs' ? 'v kolik se u domu potkáme' : CHECKIN_2_MEETING[lang],
      );
      expect(ZPRAVA_CHECKIN_NEDOJEZD[lang]).toContain(
        lang === 'cs' ? 'v kolik se u domu potkáme' : NEDOJEZD_MEETING[lang],
      );
      expect(textDneSCasem(lang, '16:30', 'V1')).toBe(ZPRAVA_DEN_CAS[lang].replaceAll('{čas}', '16:30'));
      expect(textDneSCasem(lang, '16:30', 'V6')).toBe(textDneSCasem(lang, '16:30', 'V1'));
    }
    expect(textCheckinu('cs', 'Booking', null, 1, 'V1')).toContain('Později v něm najdete také přístupové PINy.');
    expect(textCheckinu('cs', 'Booking', null, 1, 'V1')).toContain('případně aktivovat parkovací bránu');
    expect(textCheckinu('cs', 'Booking', null, 1, 'V6')).toContain(
      'děkujeme, že jste si pro svůj pobyt vybrali VIVIEN River Dream ze série ubytování VIVIEN Apartments.',
    );
    expect(textCheckinu('cs', 'Booking', null, 1, 'V6')).not.toMatch(/PIN|brán/i);
    expect(textCheckinu('cs', 'Booking', null, 2, 'V1')).toContain('průvodce s PINy');
    expect(textCheckinu('cs', 'Booking', null, 2, 'V6')).toContain('průvodce k příjezdu');
    expect(textCheckinu('cs', 'Booking', null, 2, 'V6')).not.toMatch(/PIN/i);
    expect(zpravaCheckinNedojezdu('cs', null, 'V1')).toContain('zajistit parkování');
    expect(zpravaCheckinNedojezdu('cs', null, 'V6')).not.toContain('parkování');
    expect(textDneSCasem('cs', '16:30')).toContain('dnes se u domu potkáme v 16:30');
    expect(textDneSCasem('cs', '16:30')).not.toContain('příjezdu');
    const menuV6 = zpravyMenu({
      stav: 'bez_checkinu',
      lang: 'cs',
      zdroj: 'Booking',
      pruvodce: null,
      checkinUrl: 'https://example.com/c',
      otevrenoPocet: 0,
      casPrijezdu: null,
      prijezd: '2026-12-30',
      dnes: '2026-12-22',
      apartman: 'V6',
    });
    const menuV1 = zpravyMenu({
      stav: 'bez_checkinu',
      lang: 'cs',
      zdroj: 'Booking',
      pruvodce: null,
      checkinUrl: 'https://example.com/c',
      otevrenoPocet: 0,
      casPrijezdu: null,
      prijezd: '2026-12-30',
      dnes: '2026-12-22',
      apartman: 'V1',
    });
    expect(menuV6.find((z) => z.id === 'checkin')?.text).not.toMatch(/PIN|brán/i);
    expect(menuV6.find((z) => z.id === 'checkin2')?.text).not.toMatch(/PIN/i);
    expect(menuV1.find((z) => z.id === 'checkin')?.text).toContain('přístupové PINy');
    expect(menuV1.find((z) => z.id === 'checkin')?.text).toContain('parkovací bránu');
    expect(menuV1.find((z) => z.id === 'checkin2')?.text).toContain('průvodce s PINy');
  });
});

const CHECKIN_2_MEETING: Record<string, string> = {
  en: 'what time we meet at the house',
  de: 'um wie viel Uhr wir uns am Haus treffen',
  pl: 'o której spotkamy się przy domu',
  uk: 'о котрій ми зустрінемося біля будинку',
  'zh-Hant': '在門口見面的時間',
  sv: 'vilken tid vi ses vid huset',
  es: 'a qué hora nos vemos en la casa',
  fr: 'l’heure de notre rendez-vous à la maison',
  it: 'a che ora ci vediamo alla casa',
  pt: 'a que horas nos encontramos na casa',
  hu: 'hánykor találkozunk a háznál',
  da: 'hvornår vi mødes ved huset',
  fi: 'mihin aikaan tapaamme talolla',
};

const NEDOJEZD_MEETING: Record<string, string> = {
  ...CHECKIN_2_MEETING,
};
