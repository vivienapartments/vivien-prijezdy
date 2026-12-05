import { describe, expect, it } from 'vitest';
import { EMAIL_KREDITU_TEST, pripravKreditMail } from './kredit-zprava';

const zaklad = {
  jmeno: 'Eva',
  kamarad: 'Anna',
  castka: 300,
  platnostDo: '2028-06-30',
  jazyk: 'cs' as const,
  tajnyKlic: 'tajny',
  testMode: true,
};

describe('e-mail o kreditu', () => {
  it('v testu jde jen na info@ a předmět je označený', () => {
    const mail = pripravKreditMail({ ...zaklad, email: 'eva@seznam.cz' });
    expect(mail?.na).toBe(EMAIL_KREDITU_TEST);
    expect(mail?.predmet).toBe('[TEST pro: Eva]');
    expect(mail?.text).toContain('300 Kč');
    expect(mail?.text).toContain('Anna');
    expect(mail?.html).toContain('Otevřít kartu');
    expect(mail?.html).toContain('club.vivienapartments.cz/klub?k=tajny');
    expect(mail?.html).toContain('border-radius:8px');
  });

  it('bez e-mailu a na Booking, Airbnb a Expedii se neposílá', () => {
    expect(pripravKreditMail({ ...zaklad, email: '' })).toBeNull();
    expect(pripravKreditMail({ ...zaklad, email: 'host@guest.booking.com' })).toBeNull();
    expect(pripravKreditMail({ ...zaklad, email: 'x@airbnb.com' })).toBeNull();
    expect(pripravKreditMail({ ...zaklad, email: 'x@expedia.com' })).toBeNull();
  });

  it('ostrý mail jde doporučiteli a předmět má částku', () => {
    const ostry = pripravKreditMail({
      ...zaklad,
      email: 'eva@seznam.cz',
      testMode: false,
    });
    expect(ostry?.na).toBe('eva@seznam.cz');
    expect(ostry?.predmet).toBe('Máte kredit 300 Kč · VIVIEN Club');
    expect(ostry?.text).toContain('Platí do');
  });
});
