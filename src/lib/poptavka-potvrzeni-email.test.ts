import { describe, expect, it } from 'vitest';
import {
  htmlZpravaPoptavkyHostovi,
  odkazPotvrzeniPoptavky,
  predmetPotvrzeniPoptavky,
  textNejdeProEmail,
  textPotvrzeniProEmail,
  textPotvrditSOdkazemNaStranku,
} from './poptavka-potvrzeni-email';

describe('poptavka-potvrzeni-email', () => {
  it('html je učesané: bez druhého loga, s boxem a podpisem', () => {
    const html = htmlZpravaPoptavkyHostovi({
      predmet: 'VIVIEN Apartments, potvrzení termínu',
      nadpis: 'Potvrzení termínu',
      text: textPotvrzeniProEmail('Jano'),
      termin: '1.–3. 12. 2026 · 2 noci',
      apartman: 'Jemná harmonie',
      cena: '4 440 Kč',
      verze: 4,
    });
    expect(html).toContain('Jemná harmonie');
    expect(html).toContain('4 440 Kč');
    expect(html).toContain('Potvrzení termínu');
    expect(html).toContain('online check-inu');
    expect(html).toContain('osobního příjezdového průvodce');
    expect(html).toContain('Nikol a rodina VIVIEN');
    expect(html).not.toContain('va-logo-192.png');
    expect(html).not.toContain('V1');
  });

  it('verze 4 má telefon', () => {
    const html = htmlZpravaPoptavkyHostovi({
      predmet: 'x',
      nadpis: 'Potvrzení termínu',
      text: 'Ahoj',
      termin: '1.–2. 1. 2027',
      apartman: 'Jemná harmonie',
      cena: '1 000 Kč',
      verze: 4,
    });
    expect(html).toContain('tel:+420604692573');
  });

  it('3A: zlaté tlačítko recenze na konci po podpisu', () => {
    const html = htmlZpravaPoptavkyHostovi({
      predmet: 'x',
      nadpis: 'Potvrzení termínu',
      text: 'Ahoj',
      termin: '1.–2. 1. 2027',
      apartman: 'Jemná harmonie',
      cena: '1 000 Kč',
      verze: 4,
    });
    expect(html).toContain('Co píší hosté, kteří u nás bydleli');
    expect(html.indexOf('Nikol a rodina VIVIEN')).toBeLessThan(
      html.indexOf('Co píší hosté, kteří u nás bydleli'),
    );
    expect(html).toContain('border-radius:28px');
  });

  it('předmět v testu má [TEST]', () => {
    expect(predmetPotvrzeniPoptavky(true).startsWith('[TEST]')).toBe(true);
    expect(predmetPotvrzeniPoptavky(false).startsWith('[TEST]')).toBe(false);
  });

  it('WhatsApp text dostane odkaz na stránku', () => {
    const url = odkazPotvrzeniPoptavky('abcToken12', 'https://example.test');
    expect(url).toBe('https://example.test/poptavka/potvrzeni/abcToken12');
    expect(textPotvrditSOdkazemNaStranku('Ahoj.', url)).toContain(url);
  });

  it('návrh termínu s tečkou nedostane druhou tečku', () => {
    const cs = textNejdeProEmail('Jano', '12.–14. 12.', 'cs');
    const de = textNejdeProEmail('Jano', '12.–14. 12.', 'de');
    const pl = textNejdeProEmail('Jano', '12.–14. 12.', 'pl');
    expect(cs).toContain('12.–14. 12.');
    expect(cs).not.toContain('12..');
    expect(de).toContain('12.–14. 12. anbieten');
    expect(de).not.toContain('12..');
    expect(pl).toContain('12.–14. 12.');
    expect(pl).not.toContain('12..');
    expect(textNejdeProEmail('Jano', '15. 3.', 'en')).toContain('15. 3.');
    expect(textNejdeProEmail('Jano', '15. 3.', 'en')).not.toContain('3..');
  });

  it('stránka potvrzení je před odkazem na recenze', () => {
    const url = 'https://example.test/poptavka/potvrzeni/tok';
    const z =
      'Dobrý den Petře, potvrzujeme pobyt.\n\nCo píší hosté, kteří u nás bydleli\nhttps://www.vivienapartments.cz/cs/recenze';
    const t = textPotvrditSOdkazemNaStranku(z, url);
    expect(t.indexOf(url)).toBeLessThan(t.indexOf('https://www.vivienapartments.cz/cs/recenze'));
  });
});
