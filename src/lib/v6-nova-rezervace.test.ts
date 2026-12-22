import { describe, expect, it } from 'vitest';
import { htmlTucne, textNoveRezervaceV6 } from './v6-nova-rezervace';

describe('nová rezervace River Dream', () => {
  it('složí schválený text', () => {
    expect(
      textNoveRezervaceV6({
        prijezd: '2026-12-27',
        odjezd: '2026-12-28',
        noci: 1,
        osob: 2,
        zdroj: 'Booking.com',
      }),
    ).toBe('River Dream má novou rezervaci!\n27.–28. 12. 2026, 1 noc, 2 osoby.\nBooking.');
  });

  it('do Telegramu dá text tučně', () => {
    expect(htmlTucne('River Dream má novou rezervaci!')).toBe('<b>River Dream má novou rezervaci!</b>');
  });
});
