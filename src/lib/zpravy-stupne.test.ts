import { describe, expect, it } from 'vitest';
import { GUIDE_LANGS } from './types';
import {
  CHECKIN_1_VETA,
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
  ZPRAVA_PRUVODCE_EMAIL,
  ZPRAVA_PRUVODCE_EMAIL_BEZ,
} from './zpravy-stupne';
import {
  zpravaBrany,
  zpravaCheckinu,
  zpravaCheckinNedojezdu,
  zpravaPruvodce3,
  zpravaPruvodceEmail,
} from './whatsapp-zprava';

const TABULKY = [
  ZPRAVA_CHECKIN_1,
  ZPRAVA_CHECKIN_2,
  ZPRAVA_CHECKIN_3,
  ZPRAVA_CHECKIN_NEDOJEZD,
  ZPRAVA_PRUVODCE_1,
  ZPRAVA_PRUVODCE_2,
  ZPRAVA_PRUVODCE_3,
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
});
