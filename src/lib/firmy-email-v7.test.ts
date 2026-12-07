import { describe, expect, it } from 'vitest';
import { htmlDoporucitelV7, htmlKartaV7, htmlObjednatelV7 } from './firmy-email-v7';

const base = 'http://localhost:3011';

describe('mail firmy v7', () => {
  it('objednatel má kontakty první a výběr termínu až nakonec', () => {
    const html = htmlObjednatelV7({
      base,
      firma: 'NORTH MED',
      odkazTermin: `${base}/poptavka?f=NORTHMED`,
      odkazKarty: `${base}/klub?k=nahled`,
      obrazekKarty: `${base}/api/email/karta`,
    });
    const zavolat = html.indexOf('>Zavolat<');
    const sms = html.indexOf('>Napsat SMS<');
    const nebo = html.indexOf('>nebo<');
    const termin = html.indexOf('Vybrat termín');
    expect(zavolat).toBeGreaterThan(0);
    expect(sms).toBeGreaterThan(zavolat);
    expect(nebo).toBeGreaterThan(sms);
    expect(termin).toBeGreaterThan(nebo);
    expect(html).toContain('Druhý telefon');
    expect(html).not.toContain('Pravoslav');
    expect(html).not.toContain('Přehled sjednaných výhod');
    expect(html).not.toContain('#d8cbc0');
    expect(html).toContain('v koupelnách');
    expect(html).toContain('Až 300 Mb/s, i v zahradě.');
    expect(html).toContain('Parkování zdarma v uzavřeném areálu.');
    expect(html).toContain('Prohlédnout galerii našich apartmánů');
    expect(html).toContain('white-space:nowrap');
    expect(html).toContain('Jak jsme se společně domluvili');
    const bezDohod = htmlObjednatelV7({
      base,
      firma: 'NORTH MED',
      odkazTermin: `${base}/poptavka?f=NORTHMED`,
      odkazKarty: `${base}/klub?k=nahled`,
      obrazekKarty: `${base}/api/email/karta`,
      dohody: [],
    });
    expect(bezDohod).not.toContain('Jak jsme se společně domluvili');
    expect(bezDohod).toContain('Dobrý den, pane Leszko,');
  });

  it('kruhy mají stejný text a ikonu jako obrázek na clubu', () => {
    const html = htmlObjednatelV7({
      base: 'https://club.vivienapartments.cz',
      firma: 'NORTH MED',
      odkazTermin: 'https://club.vivienapartments.cz/poptavka?f=NORTHMED',
      odkazKarty: 'https://club.vivienapartments.cz/klub?k=nahled',
      obrazekKarty: 'https://club.vivienapartments.cz/api/email/karta',
      vzhled: 3,
      spodek: 4,
    });
    expect(html).toContain('Jak jsme se společně domluvili');
    expect(html).toContain('alt="Partnerská sleva 5 %"');
    expect(html).toContain('border-radius:20px;"><img src="https://club.vivienapartments.cz/email/ikony/');
    expect(html).toContain('.png"');
    expect(html).toContain('Parkování zdarma v uzavřeném areálu.');
  });

  it('doporučitel v prvním mailu nemá kartu ani výběr termínu', () => {
    const html = htmlDoporucitelV7({
      base,
      firma: 'INFORMA',
      odkazPotvrzeni: `${base}/doporucitel/pozvanka?zkouska=1`,
    });
    expect(html).toContain('Potvrdit zájem o spolupráci');
    expect(html).not.toContain('Vybrat termín');
    expect(html).not.toContain('Karta VIVIEN Club');
  });

  it('karta doporučitele má kód, ne slevu v obrázku, a sdílení pod kartou', () => {
    const html = htmlKartaV7({
      base,
      firma: 'INFORMA',
      odkazKarty: `${base}/klub?k=nahled`,
      odkazHostu: `${base}/poptavka?od=INFORMA`,
      obrazekKarty: `${base}/api/email/karta?radek1=doporu%C4%8Den%C3%AD`,
    });
    const karta = html.indexOf('alt="Karta VIVIEN Club"');
    const poslat = html.indexOf('Poslat e-mailem');
    expect(karta).toBeGreaterThan(0);
    expect(poslat).toBeGreaterThan(karta);
    expect(html).toContain('poptavka?od=INFORMA');
    expect(html).not.toContain('sleva na další pobyt');
  });
});
