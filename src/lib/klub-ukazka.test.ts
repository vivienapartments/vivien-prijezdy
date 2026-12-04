import { describe, expect, it } from 'vitest';
import {
  jeUkazkaKlic,
  pohledZKarty,
  pokrokUrovne,
  ukazkovaKlientKarta,
} from './klub-ukazka';

describe('klub-ukazka', () => {
  it('rozpozná ukázkové klíče', () => {
    expect(jeUkazkaKlic('ukazka-host')).toBe(true);
    expect(jeUkazkaKlic('ukazka-dop')).toBe(true);
    expect(jeUkazkaKlic('ukazka-firma')).toBe(true);
    expect(jeUkazkaKlic('ukazka-booking-pred')).toBe(true);
    expect(jeUkazkaKlic('ukazka-booking-po')).toBe(true);
    expect(jeUkazkaKlic('abc')).toBe(false);
  });

  it('booking před = bez klubu, po ubytování = Náš host 5 %', () => {
    const pred = pohledZKarty(ukazkovaKlientKarta('ukazka-booking-pred'), 'https://example.com', {
      ukazka: true,
    });
    expect(pred.bookingRezim).toBe('bez-klubu');
    const karta = pohledZKarty(ukazkovaKlientKarta('ukazka-booking-karta'), 'https://example.com', {
      ukazka: true,
    });
    expect(karta.bookingRezim).toBe('po-ubytovani');
    expect(karta.slevaPct).toBe(5);
    expect(karta.urovenNazev).toBe('Náš host');
    expect(karta.pobyty[0]?.stavText).toMatch(/nepočítá/i);
  });

  it('host bydlí bez změny úrovně (Věrný 6 %)', () => {
    const k = ukazkovaKlientKarta('ukazka-host');
    const p = pohledZKarty(k, 'https://example.com', { ukazka: true, pohled: 'host' });
    expect(p.pohled).toBe('host');
    expect(p.jmenoZobrazeni).toContain('Jana');
    expect(p.slevaPct).toBe(6);
    expect(p.urovenNazev).toMatch(/Věrný/i);
    expect(p.praveBydli).toBe(true);
    expect(p.utrataCekaKc).toBe(1450);
    expect(p.nadchazejici[0]?.pruvodceUrl).toContain('/nahled');
    expect(p.pobyty.length).toBeGreaterThan(0);
    expect(p.odkazDoporuceni).toContain('od=JANA4');
    expect(p.odkazDoporuceni).toMatch(/lang=/);
  });

  it('host-up během pobytu posune ze Stříbrného na Zlatý', () => {
    const k = ukazkovaKlientKarta('ukazka-host-up');
    const p = pohledZKarty(k, 'https://example.com', { ukazka: true, pohled: 'host' });
    expect(p.utrataKc).toBe(25000);
    expect(p.utrataCekaKc).toBe(16000);
    expect(p.praveBydli).toBe(true);
    expect(jeUkazkaKlic('ukazka-host-up')).toBe(true);
    const probiha = p.pobyty.find((r) => r.barva === 'probiha');
    expect(probiha?.podnadpis || '').not.toMatch(/16\s*000|Kč/);
  });

  it('bookingRezim z opts (po kartaPredana)', () => {
    const pred = pohledZKarty(ukazkovaKlientKarta('ukazka-host'), 'https://example.com', {
      ukazka: true,
      bookingRezim: 'bez-klubu',
    });
    expect(pred.bookingRezim).toBe('bez-klubu');
    const po = pohledZKarty(ukazkovaKlientKarta('ukazka-host'), 'https://example.com', {
      ukazka: true,
      bookingRezim: 'po-ubytovani',
    });
    expect(po.bookingRezim).toBe('po-ubytovani');
    expect(po.slevaPct).toBe(5);
  });

  it('15 situací z průletu má ukázkové klíče', () => {
    const klice = [
      'ukazka-host-pred',
      'ukazka-host',
      'ukazka-host-po',
      'ukazka-host-up',
      'ukazka-host-maxi-po',
      'ukazka-novy',
      'ukazka-dop-host-pred',
      'ukazka-dop-host-bydli',
      'ukazka-dop-host-po',
      'ukazka-dop',
      'ukazka-firma-pred',
      'ukazka-firma-bydli',
      'ukazka-firma',
      'ukazka-dop-a-host',
      'ukazka-host-maxi-pred',
    ] as const;
    for (const k of klice) {
      expect(jeUkazkaKlic(k)).toBe(true);
      const p = pohledZKarty(ukazkovaKlientKarta(k), 'https://example.com', { ukazka: true });
      expect(p.jmenoZobrazeni.length).toBeGreaterThan(0);
    }
  });

  it('doporučitel nemá pobyty, má přátele a kredit', () => {
    const k = ukazkovaKlientKarta('ukazka-dop');
    const p = pohledZKarty(k, 'https://example.com/', { ukazka: true, pohled: 'doporucitel' });
    expect(p.pohled).toBe('doporucitel');
    expect(p.nadchazejici).toEqual([]);
    expect(p.pobyty).toEqual([]);
    expect(p.pratele.length).toBe(3);
    expect(p.kreditKc).toBe(690);
  });

  it('firma má fakturační údaje a firemní název úrovně', () => {
    const k = ukazkovaKlientKarta('ukazka-firma');
    const p = pohledZKarty(k, 'https://example.com', { ukazka: true, pohled: 'firma' });
    expect(p.pohled).toBe('firma');
    expect(p.jmenoZobrazeni).toContain('Stavby Jih');
    expect(p.firmaIco).toBe('12345678');
    expect(p.urovenNazev).toMatch(/Partner/i);
    expect(p.nadchazejici.length).toBe(2);
  });

  it('pokrokUrovne počítá zbývající Kč a firemní název', () => {
    const h = pokrokUrovne(23600);
    expect(h.chybiKc).toBe(25000 - 23600);
    expect(h.dalsiNazev).toMatch(/Stříbr/i);
    const f = pokrokUrovne(41500, { pohled: 'firma' });
    expect(f.dalsiNazev).toMatch(/Partner/i);
    expect(f.chybiKc).toBe(60000 - 41500);
  });
});
