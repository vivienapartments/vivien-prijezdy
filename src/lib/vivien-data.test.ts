import { describe, expect, it } from 'vitest';
import { t } from './i18n';
import { casPrijezduNadpis, kodyCekaji } from './texts';
import {
  cenaZTotalPrice,
  cleanGuestAddress,
  inspectVivienMail,
  jmenoProPrehled,
  langFromNarodnost,
  parseVivienData,
} from './vivien-data';

const SAMPLE = `
(RES_URL)

VIVIEN-DATA v1
REZERVACE: 120260530
APARTMAN: Pohodlí v tlumených tónech
PRIJEZD: 6.10.2026
ODJEZD: 7.10.2026
NOCI: 1
OSOB: 2
EMAIL: host@example.com
NARODNOST: CZE
OSLOVENI: Vážený pane Nováku
ZDROJ: Booking.com
ACCESS_PIN: 1234
KONEC
`;

describe('parseVivienData', () => {
  it('parsuje vzor #120260530', () => {
    const r = parseVivienData(SAMPLE);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.rezervace).toBe('120260530');
    expect(r.data.apartman).toBe('V5');
    expect(r.data.prijezd).toBe('2026-10-06');
    expect(r.data.odjezd).toBe('2026-10-07');
    expect(r.data.noci).toBe(1);
    expect(r.data.osob).toBe(2);
    expect(r.data.email).toBe('host@example.com');
    expect(r.data.jazyk).toBe('cs');
  });

  it('parsuje HTML verzi', () => {
    const html = `<html><body><p>VIVIEN-DATA v1</p>
<p>REZERVACE: 99</p>
<p>APARTMAN: Jemná harmonie</p>
<p>PRIJEZD: 1.11.2026</p>
<p>ODJEZD: 3.11.2026</p>
<p>EMAIL: <a href="mailto:a@b.cz">a@b.cz</a></p>
<p>NARODNOST: DEU</p>
<p>ACCESS_PIN: 5678</p>
<p>KONEC</p></body></html>`;
    const r = parseVivienData(html);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.apartman).toBe('V1');
    expect(r.data.jazyk).toBe('de');
    expect(r.data.noci).toBe(2);
  });

  it('parsuje HTML entity v názvu apartmánu', () => {
    const html = `VIVIEN-DATA v1
REZERVACE: 55
APARTMAN: Pohodl&#237; v tlumen&#253;ch t&#243;nech
PRIJEZD: 1.12.2026
ODJEZD: 3.12.2026
EMAIL: host@example.com
NARODNOST: CZE
ACCESS_PIN: 9012
KONEC`;
    const r = parseVivienData(html);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.apartman).toBe('V5');
  });

  it('bez PINu se data nepustí dál', () => {
    const bez = SAMPLE.replace('ACCESS_PIN: 1234\n', '');
    const r = parseVivienData(bez);
    expect(r.ok).toBe(false);
  });

  it('uloží GUEST_FULL_ADDRESS a prázdný merge field zahodí', () => {
    expect(cleanGuestAddress('(GUEST_FULL_ADDRESS)')).toBeNull();
    const s = SAMPLE.replace(
      'ACCESS_PIN: 1234\n',
      'ACCESS_PIN: 1234\nGUEST_FULL_ADDRESS: Nádražní 1, 370 01 České Budějovice\n',
    );
    const r = parseVivienData(s);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.adresaHosta).toBe('Nádražní 1, 370 01 České Budějovice');
    expect(inspectVivienMail(s).adresaHosta).toBe('Nádražní 1, 370 01 České Budějovice');
  });

  it('uloží TOTAL_PRICE jako cenu pobytu', () => {
    expect(cenaZTotalPrice('(TOTAL_PRICE)')).toBeNull();
    expect(cenaZTotalPrice('4 569,85 Kč')).toEqual({ castka: 4569.85, mena: 'CZK' });
    const s = SAMPLE.replace(
      'ACCESS_PIN: 1234\n',
      'ACCESS_PIN: 1234\nTOTAL_PRICE: 4 569,85 Kč\n',
    );
    const r = parseVivienData(s);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.cenaPobytu).toBe(4569.85);
    expect(r.data.cenaMena).toBe('CZK');
    expect(inspectVivienMail(s).cenaPobytu).toBe(4569.85);
  });

  it('jméno do tabulky je z GUEST_NAME, jinak příjmení z oslovení', () => {
    expect(jmenoProPrehled('Marie', 'Vážená paní Nováková')).toBe('Marie');
    expect(jmenoProPrehled('', 'Vážený pane Nováku')).toBe('Nováku');
    expect(jmenoProPrehled('(GUEST_NAME)', 'Vážený pane Nováku')).toBe('Nováku');
    expect(jmenoProPrehled('Marie', 'Vážený pane Nováku', 'Svobodová')).toBe('Marie Svobodová');
    expect(jmenoProPrehled('Marie', 'Vážený pane Nováku', '(GUEST_SURNAME)')).toBe('Marie');
  });

  it('DATE z BH je den vytvoření a do pozdravu nejde', () => {
    const r = inspectVivienMail(
      SAMPLE.replace('KONEC', 'DATE: 4.10.2026\nGUEST_NAME: Marie\nGUEST_SURNAME: Svobodová\nKONEC'),
    );
    expect(r.vytvoreno).toBe('2026-10-04');
    expect(r.jmeno).toBe('Marie Svobodová');
    expect(r.krestni).toBe('Marie');
    expect(inspectVivienMail(SAMPLE).vytvoreno).toBeNull();
  });

  it('GUEST_PHONE je nepovinný a české číslo se srovná', () => {
    const r = inspectVivienMail(SAMPLE.replace('KONEC', 'GUEST_PHONE: 777 111 222\nKONEC'));
    expect(r.telefon).toBe('+420777111222');
    expect(r.telefonWa).toBe('420777111222');
    expect(inspectVivienMail(SAMPLE).telefon).toBeNull();
    expect(inspectVivienMail(SAMPLE.replace('KONEC', 'GUEST_PHONE: (GUEST_PHONE)\nKONEC')).telefon).toBeNull();
  });

  it('překlep e-mailu je chyba, číslo rezervace zůstane', () => {
    const r = inspectVivienMail(
      `VIVIEN-DATA v1
REZERVACE: 42
APARTMAN: Jemná harmonie
PRIJEZD: 1.11.2026
ODJEZD: 3.11.2026
EMAIL: host@gmial.com
OSOB: 2
KONEC`,
    );
    expect(r.rezervace).toBe('42');
    expect(r.duvody.some((d) => d.kod === 'spatny_email')).toBe(true);
  });

  it('hlásí chybějící pole', () => {
    const r = parseVivienData(`VIVIEN-DATA v1\nREZERVACE: 1\nKONEC`);
    expect(r.ok).toBe(false);
  });

  it('TYP: PRIMA nastaví přímou a doplní ACC_PRICE / SALDO / CHECKIN_URL', () => {
    const r = inspectVivienMail(
      `VIVIEN-DATA v1
REZERVACE: 120261100
APARTMAN: Jemná harmonie
PRIJEZD: 1.12.2026
ODJEZD: 3.12.2026
EMAIL: host@egd.cz
OSOB: 2
ACCESS_PIN: 4321
ACC_PRICE: 4500 Kč
SALDO: 0
KUPON: VANOCE
FAKTURA_PRO: EG.D
ZALOZIL: Pravoslav
CHECKIN_URL: https://example.com/checkin/abc
TYP: PRIMA
KONEC`,
      'VIVIEN-DATA – přímá',
    );
    expect(r.typPrima).toBe(true);
    expect(r.zdroj).toBe('přímá');
    expect(r.cenaPobytu).toBe(4500);
    expect(r.saldoKc).toBe(0);
    expect(r.kupon).toBe('VANOCE');
    expect(r.fakturaPro).toBe('EG.D');
    expect(r.zalozilBh).toBe('Pravoslav');
    expect(r.checkinUrl).toBe('https://example.com/checkin/abc');
  });

  it('TYP: PRIMA s booking e-mailem zůstane Booking', () => {
    const r = inspectVivienMail(
      `VIVIEN-DATA v1
REZERVACE: 99
APARTMAN: Jemná harmonie
PRIJEZD: 1.12.2026
ODJEZD: 3.12.2026
EMAIL: x@guest.booking.com
OSOB: 2
ACCESS_PIN: 1111
TYP: PRIMA
KONEC`,
    );
    expect(r.typPrima).toBe(true);
    expect(r.zdroj).toBe('Booking');
  });

  it('ACC_PRICE / SALDO / CHECKIN_URL bez TYP: PRIMA se také přečtou', () => {
    const r = inspectVivienMail(
      `VIVIEN-DATA v1
REZERVACE: 120261101
APARTMAN: Jemná harmonie
PRIJEZD: 1.12.2026
ODJEZD: 3.12.2026
EMAIL: host@egd.cz
OSOB: 2
ACCESS_PIN: 4321
ACC_PRICE: 4500 Kč
SALDO: 500
KUPON: VANOCE
FAKTURA_PRO: EG.D
ZALOZIL: Pravoslav
CHECKIN_URL: https://example.com/checkin/xyz
KONEC`,
    );
    expect(r.typPrima).toBe(false);
    expect(r.cenaPobytu).toBe(4500);
    expect(r.saldoKc).toBe(500);
    expect(r.kupon).toBe('VANOCE');
    expect(r.fakturaPro).toBe('EG.D');
    expect(r.zalozilBh).toBe('Pravoslav');
    expect(r.checkinUrl).toBe('https://example.com/checkin/xyz');
  });

  it('mapuje národnost', () => {
    expect(langFromNarodnost('pol')).toBe('pl');
    expect(langFromNarodnost('')).toBe('en');
    expect(langFromNarodnost('XXX')).toBe('en');
  });

  it('mapuje Francii, Itálii a Mexiko', () => {
    expect(langFromNarodnost('FRA')).toBe('fr');
    expect(langFromNarodnost('ITA')).toBe('it');
    expect(langFromNarodnost('MEX')).toBe('es');
    expect(langFromNarodnost('XXX')).toBe('en');
  });

  it('mapuje Taiwan / Čínu / HK na zh-Hant i z variant BH', () => {
    expect(langFromNarodnost('TWN')).toBe('zh-Hant');
    expect(langFromNarodnost('TW')).toBe('zh-Hant');
    expect(langFromNarodnost('Taiwan')).toBe('zh-Hant');
    expect(langFromNarodnost('Taiwan, Province of China')).toBe('zh-Hant');
    expect(langFromNarodnost('HKG')).toBe('zh-Hant');
    expect(langFromNarodnost('Hong Kong')).toBe('zh-Hant');
    expect(langFromNarodnost('CHN')).toBe('zh-Hant');
    expect(langFromNarodnost('China')).toBe('zh-Hant');
    expect(langFromNarodnost('SWE')).toBe('sv');
    expect(langFromNarodnost('Sweden')).toBe('sv');
    expect(langFromNarodnost('HUN')).toBe('hu');
    expect(langFromNarodnost('Hungary')).toBe('hu');
    expect(langFromNarodnost('ESP')).toBe('es');
    expect(langFromNarodnost('Spain')).toBe('es');
    expect(langFromNarodnost('España')).toBe('es');
    expect(langFromNarodnost('DNK')).toBe('da');
    expect(langFromNarodnost('DK')).toBe('da');
    expect(langFromNarodnost('Denmark')).toBe('da');
    expect(langFromNarodnost('Danmark')).toBe('da');
    expect(langFromNarodnost('FIN')).toBe('fi');
    expect(langFromNarodnost('FI')).toBe('fi');
    expect(langFromNarodnost('Finland')).toBe('fi');
    expect(langFromNarodnost('Suomi')).toBe('fi');
  });

  it('španělský průvodce není anglický text', () => {
    expect(t(casPrijezduNadpis, 'es')).toBe('Díganos a qué hora nos vemos');
    expect(t(kodyCekaji, 'es')).not.toBe(t(kodyCekaji, 'en'));
  });

  it('dánský průvodce není anglický text', () => {
    expect(t(casPrijezduNadpis, 'da')).not.toBe(t(casPrijezduNadpis, 'en'));
    expect(t(kodyCekaji, 'da')).not.toBe(t(kodyCekaji, 'en'));
  });
});
