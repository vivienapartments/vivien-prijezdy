import { describe, expect, it } from 'vitest';
import { prazdnaRezervace } from './store';
import { radekZRezervace } from './prehled';
import {
  akceptujKontaktyZMinula,
  doplnStaleHosty,
  doplnUdajeZMinulehoPobytu,
  nabidkaSlabeShody,
  stalyHostPro,
  textStalehoHosta,
} from './staly-host';

function karta(cast: {
  id: string;
  jmeno?: string;
  telefon?: string;
  email?: string;
  narodnost?: string;
  prijezd: string;
  odjezd?: string;
  apartman?: 'V1' | 'V2' | 'V3';
  kontakt?: string;
}) {
  return radekZRezervace({
    ...prazdnaRezervace(cast.id, '2026-01-01T00:00:00.000Z'),
    jmeno: cast.jmeno || 'Jan Novák',
    telefonRezervace: cast.telefon || null,
    telefonRezervaceWa: cast.telefon ? cast.telefon.replace(/\D/g, '') : null,
    emailHosta: cast.email || null,
    narodnost: cast.narodnost || 'CZE',
    prijezd: cast.prijezd,
    odjezd: cast.odjezd || '2026-03-05',
    apartman: cast.apartman || 'V3',
    kontaktUlozenKdy: cast.kontakt || null,
    stav: 'odeslano',
  });
}

describe('stálý host', () => {
  it('shodí se podle telefonu a spočítá pobyt', () => {
    const stary = karta({
      id: '1',
      telefon: '+420604111222',
      prijezd: '2026-03-01',
      odjezd: '2026-03-03',
      apartman: 'V3',
    });
    const novy = karta({
      id: '2',
      telefon: '+420 604 111 222',
      prijezd: '2026-10-01',
      odjezd: '2026-10-03',
      apartman: 'V1',
    });
    const info = stalyHostPro(novy, [stary, novy]);
    expect(info?.shoda).toBe('pevna');
    expect(info?.poradi).toBe(2);
    expect(textStalehoHosta(info!)).toContain('Stálý host · 2. pobyt');
    expect(textStalehoHosta(info!)).toContain('naposledy 3/2026, V3');
  });

  it('relay e-maily Booking a Airbnb se neshodují', () => {
    const a = karta({
      id: '1',
      email: 'abc@guest.booking.com',
      telefon: undefined,
      jmeno: 'Eva Test',
      prijezd: '2026-01-01',
      kontakt: '2026-01-02T10:00:00.000Z',
    });
    const b = karta({
      id: '2',
      email: 'abc@guest.booking.com',
      telefon: undefined,
      jmeno: 'Eva Test',
      prijezd: '2026-06-01',
    });
    // bez telefonu a s relay emailem – jen slabá shoda jméno+národnost
    const info = stalyHostPro(b, [a, b]);
    expect(info?.shoda).toBe('slaba');
    expect(textStalehoHosta(info!)).toBe('Možná stálý host · minule V3, 1/2026');
    expect(info?.telefonZMinula).toBeNull();
    expect(info?.emailZMinula).toBeNull();
    expect(info?.kontaktZMinula).toBeNull();
  });

  it('stejný e-mail (ne relay) je pevná shoda', () => {
    const a = karta({ id: '1', email: 'host@example.com', telefon: undefined, prijezd: '2026-01-01' });
    const b = karta({ id: '2', email: 'Host@Example.com', telefon: undefined, prijezd: '2026-06-01' });
    expect(stalyHostPro(b, [a, b])?.shoda).toBe('pevna');
  });

  it('nabídne telefon a kontakt z minula', () => {
    const stary = karta({
      id: '1',
      telefon: '+420777888999',
      prijezd: '2026-03-01',
      kontakt: '2026-03-02T10:00:00.000Z',
    });
    const novy = radekZRezervace({
      ...prazdnaRezervace('2', '2026-01-01T00:00:00.000Z'),
      jmeno: 'Jan Novák',
      narodnost: 'CZE',
      emailHosta: 'host@example.com',
      prijezd: '2026-10-01',
      odjezd: '2026-10-03',
      apartman: 'V1',
      stav: 'odeslano',
    });
    // pevná shoda přes e-mail – stary nemá email, potřebuji e-mail na starém
    const starySEmailem = { ...stary, email: 'host@example.com' };
    const info = stalyHostPro(novy, [starySEmailem, novy]);
    expect(info?.telefonZMinula).toContain('777');
    expect(info?.kontaktZMinula).toBe('2026-03-02T10:00:00.000Z');
  });

  it('přenese firmu (IČO a e-mail účetní) z minulého pobytu', () => {
    const stary = {
      ...karta({
        id: '1',
        telefon: '+420604111222',
        prijezd: '2026-03-01',
        odjezd: '2026-03-03',
      }),
      faktura: {
        typ: 'cz' as const,
        ico: '27082440',
        nazev: 'Firma s.r.o.',
        email: 'ucetni@firma.cz',
        zadal: 'majitel' as const,
        kdy: '2026-03-02T10:00:00.000Z',
        hotovo: '2026-03-04T10:00:00.000Z',
      },
    };
    const novy = karta({
      id: '2',
      telefon: '+420604111222',
      prijezd: '2026-10-01',
      odjezd: '2026-10-03',
    });
    const info = stalyHostPro(novy, [stary, novy]);
    expect(info?.fakturaZMinula?.ico).toBe('27082440');
    expect(info?.fakturaZMinula?.email).toBe('ucetni@firma.cz');
    expect(info?.fakturaZMinula?.nazev).toBe('Firma s.r.o.');
  });

  it('doplnStaleHosty nepadá na prázdném seznamu', () => {
    expect(doplnStaleHosty([])).toEqual([]);
  });

  it('podle jména je Možná stálý host a nabídne kontakty, samo je nedoplní', () => {
    const stary = karta({
      id: '1',
      jmeno: 'Veronika Lancová',
      telefon: '+420777111222',
      narodnost: 'CZE',
      prijezd: '2026-11-18',
      odjezd: '2026-11-19',
    });
    const novy = radekZRezervace({
      ...prazdnaRezervace('2', '2026-01-01T00:00:00.000Z'),
      jmeno: 'Veronika Lancova',
      emailHosta: 'xyz@guest.booking.com',
      narodnost: null,
      prijezd: '2026-11-25',
      odjezd: '2026-11-27',
      apartman: 'V1',
      stav: 'neodeslano',
    });
    const info = stalyHostPro(novy, [stary, novy]);
    expect(info?.shoda).toBe('slaba');
    expect(info?.telefonZMinula).toContain('777');
    expect(nabidkaSlabeShody(info, false)).toBe(true);
    expect(textStalehoHosta(info!)).toBe('Možná stálý host · minule V3, 11/2026');
    const rec = {
      ...prazdnaRezervace('2', '2026-01-01T00:00:00.000Z'),
      jmeno: 'Veronika Lancová',
      prijezd: '2026-11-25',
      odjezd: '2026-11-27',
      stav: 'neodeslano' as const,
    };
    const staryRec = {
      ...prazdnaRezervace('1', '2026-01-01T00:00:00.000Z'),
      jmeno: 'Veronika Lancová',
      telefonRezervace: '+420777111222',
      prijezd: '2026-11-18',
      odjezd: '2026-11-19',
      stav: 'odeslano' as const,
    };
    const samo = doplnUdajeZMinulehoPobytu(rec, [staryRec, rec], '2026-11-20T00:00:00.000Z');
    expect(samo.telefonRezervace).toBeNull();
    const poAkceptu = akceptujKontaktyZMinula(rec, info!);
    expect(poAkceptu.telefonRezervace).toContain('777');
    expect(poAkceptu.telefonRezervaceWa).toBe('420777111222');
    expect(radekZRezervace(poAkceptu).telefonWa).toBe('420777111222');
    expect(poAkceptu.stav).toBe('neodeslano');
    const odmitnuto = { ...novy, telefonZMinulaOdmitnut: true };
    const poOdmitnuti = stalyHostPro(odmitnuto, [stary, odmitnuto]);
    expect(nabidkaSlabeShody(poOdmitnuti, true)).toBe(false);
    expect(poOdmitnuti?.telefonZMinula).toBeNull();
  });

  it('stejné jméno a jiná národnost se neshodí', () => {
    const a = karta({ id: '1', jmeno: 'Jan Novák', narodnost: 'CZE', prijezd: '2026-01-01' });
    const b = karta({ id: '2', jmeno: 'Jan Novák', narodnost: 'DEU', prijezd: '2026-06-01' });
    expect(stalyHostPro(b, [a, b])).toBeNull();
  });

  it('pevná shoda doplní jen prázdná pole z minulého pobytu', () => {
    const stary = {
      ...prazdnaRezervace('1', '2026-01-01T00:00:00.000Z'),
      emailHosta: 'jan@example.com',
      telefonRezervace: '+420604111222',
      telefonRezervaceWa: '420604111222',
      jazyk: 'de' as const,
      telefonBrana: '+420604999888',
      spz: '1C23456',
      branaRegistrovano: '2026-03-01T10:00:00.000Z',
      prijezd: '2026-03-01',
      odjezd: '2026-03-03',
      stav: 'odeslano' as const,
    };
    const novy = {
      ...prazdnaRezervace('2', '2026-01-01T00:00:00.000Z'),
      emailHosta: 'jan@example.com',
      prijezd: '2026-10-01',
      odjezd: '2026-10-03',
      stav: 'bez_checkinu' as const,
    };
    const hotovo = doplnUdajeZMinulehoPobytu(novy, [stary, novy], '2026-09-01T12:00:00.000Z');
    expect(hotovo.telefonRezervace).toBe('+420604111222');
    expect(hotovo.jazyk).toBe('de');
    expect(hotovo.telefonBrana).toBe('+420604999888');
    expect(hotovo.spz).toBe('1C23456');
    expect(hotovo.branaRegistrovano).toBeNull();
    expect(hotovo.historie.some((h) => h.co.startsWith('Doplněno z minulého pobytu'))).toBe(true);
    const znovu = doplnUdajeZMinulehoPobytu(hotovo, [stary, hotovo], '2026-09-02T12:00:00.000Z');
    expect(znovu.historie.filter((h) => h.co.startsWith('Doplněno z minulého pobytu'))).toHaveLength(1);
  });

  it('pevná shoda nepřepíše vyplněné pole', () => {
    const stary = {
      ...prazdnaRezervace('1', '2026-01-01T00:00:00.000Z'),
      emailHosta: 'jan@example.com',
      jazyk: 'de' as const,
      telefonBrana: '+420604999888',
      prijezd: '2026-03-01',
      odjezd: '2026-03-03',
      stav: 'odeslano' as const,
    };
    const novy = {
      ...prazdnaRezervace('2', '2026-01-01T00:00:00.000Z'),
      emailHosta: 'jan@example.com',
      jazyk: 'cs' as const,
      telefonBrana: '+420604111000',
      prijezd: '2026-10-01',
      odjezd: '2026-10-03',
      stav: 'bez_checkinu' as const,
    };
    const hotovo = doplnUdajeZMinulehoPobytu(novy, [stary, novy], '2026-09-01T12:00:00.000Z');
    expect(hotovo.jazyk).toBe('cs');
    expect(hotovo.telefonBrana).toBe('+420604111000');
  });

  it('slabá shoda nic nedoplní', () => {
    const stary = {
      ...prazdnaRezervace('1', '2026-01-01T00:00:00.000Z'),
      jmeno: 'Jan Novák',
      emailHosta: 'stary@example.com',
      jazyk: 'de' as const,
      telefonBrana: '+420604999888',
      prijezd: '2026-03-01',
      odjezd: '2026-03-03',
      stav: 'odeslano' as const,
    };
    const novy = {
      ...prazdnaRezervace('2', '2026-01-01T00:00:00.000Z'),
      jmeno: 'Jan Novák',
      emailHosta: 'novy@example.com',
      prijezd: '2026-10-01',
      odjezd: '2026-10-03',
      stav: 'bez_checkinu' as const,
    };
    const hotovo = doplnUdajeZMinulehoPobytu(novy, [stary, novy], '2026-09-01T12:00:00.000Z');
    expect(hotovo.jazyk).toBeNull();
    expect(hotovo.telefonBrana).toBeNull();
    expect(hotovo.historie.some((h) => h.co.startsWith('Doplněno z minulého pobytu'))).toBe(false);
  });

  it('poptávka z karty je pevná shoda', () => {
    const stary = karta({
      id: 'OLD',
      jmeno: 'Jan Novák',
      telefon: '+420604111222',
      prijezd: '2026-08-02',
      odjezd: '2026-08-05',
      apartman: 'V3',
    });
    const novy = {
      ...karta({
        id: 'NEW',
        jmeno: 'Jan Novák',
        prijezd: '2026-12-10',
        odjezd: '2026-12-12',
        apartman: 'V1',
      }),
      telefonText: null,
      telefonWa: null,
      pevnaZKarty: 'OLD',
    };
    const info = stalyHostPro(novy, [stary, novy]);
    expect(info?.shoda).toBe('pevna');
    expect(textStalehoHosta(info!)).toContain('2. pobyt');
    expect(info?.telefonZMinula).toContain('604');
    expect(textStalehoHosta(info!)).toContain('8/2026');
  });
});
