import { describe, expect, it } from 'vitest';
import { buildGuestEmail } from '@/lib/email-host';
import { kodyProHosta } from '@/lib/kody-pruvodce';
import {
  aplikujPotvrzeni,
  poPosunuTerminu,
  textKolizePotvrzeni,
  casyDrive,
  casyPozde,
  cenaDrive,
  cenaPozde,
  jeBlokPokus,
  nejdrivePoOdjezdu,
  nejpozdejiPredPrijezdem,
  odkazSekce,
  poUklidu,
  sediPrijmeni,
  stavApartmanuProHosta,
  textStavu,
  vety,
  vyhodnotObjednavku,
  nahledObjednavky,
  poZmeneCasuOdjezdu,
  poZmeneCasuPrijezdu,
  casOdjezduProMezeru,
  zadostOdjezdu,
  zadostPrijezdu,
  zapisPokus,
} from '@/lib/okno-pobytu';
import { jeCasOdjezduPovoleny, jeSlotOdjezdu, polozkyZRezervace } from '@/lib/odjezd';
import { GUIDE_LANGS } from '@/lib/types';
import { odjezdNejpozdejiDalsiHost, odjezdVlastniChyba } from '@/lib/vstup-texty';
import { priplatekProCas } from '@/lib/priplatek-prijezd';
import { prazdnaRezervace, type RezervaceRecord } from '@/lib/store';

function zaklad(id: string, patch: Partial<RezervaceRecord> = {}): RezervaceRecord {
  return { ...prazdnaRezervace(id, '2026-10-01T08:00:00.000Z'), apartman: 'V3', jmeno: 'Jan Novák', stav: 'odeslano', ...patch };
}

describe('okno pobytu', () => {
  it('počítá 75 Kč za půlhodinu', () => {
    expect(cenaDrive('13:30')).toBe(75);
    expect(cenaDrive('12:00')).toBe(300);
    expect(cenaDrive('11:00')).toBe(450);
    expect(cenaPozde('10:15')).toBe(75);
    expect(cenaPozde('10:30')).toBe(75);
    expect(cenaPozde('10:45')).toBe(150);
    expect(cenaPozde('12:00')).toBe(300);
    expect(cenaPozde('13:00')).toBe(450);
    expect(cenaPozde('14:00')).toBeNull();
    expect(cenaDrive('13:45')).toBe(75);
    expect(priplatekProCas('20:15')).toBe(100);
    expect(priplatekProCas('20:30')).toBe(100);
    expect(priplatekProCas('20:45')).toBe(200);
    expect(priplatekProCas('12:00')).toBeNull();
    expect(jeSlotOdjezdu('10:30')).toBe(false);
    expect(jeSlotOdjezdu('10:00')).toBe(true);
    expect(jeSlotOdjezdu('09:30')).toBe(true);
    expect(jeSlotOdjezdu('09:15')).toBe(true);
  });

  it('nabízí příjezd až po odjezdu a úklidu', () => {
    expect(nejdrivePoOdjezdu('09:30', true)).toBe('11:00');
    expect(casyDrive(nejdrivePoOdjezdu('10:00', true))[0]).toBe('11:30');
    expect(casyDrive(nejdrivePoOdjezdu('12:00', true))).toEqual(['13:30', '13:45']);
    expect(nejdrivePoOdjezdu(null, true)).toBe('11:00');
    expect(nejdrivePoOdjezdu(null, false)).toBe('11:00');
  });

  it('pozdní odjezd končí 2 hodiny před dalším příjezdem, nejvýš ve 13:00', () => {
    expect(nejpozdejiPredPrijezdem('15:00', true)).toBe('13:00');
    expect(nejpozdejiPredPrijezdem('16:00', true)).toBe('13:00');
    expect(casyPozde(nejpozdejiPredPrijezdem('15:00', true))).toContain('13:00');
    expect(casyPozde('13:00')).toContain('13:00');
    expect(casyPozde('13:00')).toContain('12:45');
    expect(casyPozde('13:00')).not.toContain('13:30');
    expect(nejpozdejiPredPrijezdem(null, true)).toBe('13:00');
    expect(casyPozde(nejpozdejiPredPrijezdem(null, true))).toContain('11:30');
    expect(casyPozde(nejpozdejiPredPrijezdem(null, true))).toContain('13:00');
    expect(casyPozde(nejpozdejiPredPrijezdem(null, false))).toContain('13:00');
    expect(casyPozde(nejpozdejiPredPrijezdem(null, false))).not.toContain('14:00');
  });

  it('bez potvrzení nic nepřipíše a po potvrzení ano', () => {
    const ceka = zaklad('2', {
      prijezd: '2026-10-20',
      odjezd: '2026-10-22',
      zadostPrijezd: { cas: '12:00', kc: 300, stav: 'ceka', kdy: '', od: 'pruvodce', hned: true, upozorneno: false },
    });
    expect(polozkyZRezervace(ceka).some((p) => p.druh === 'drive')).toBe(false);
    const potvrzeno = aplikujPotvrzeni(ceka, 'prijezd', [ceka], new Date('2026-10-15T10:00:00.000Z'));
    expect(potvrzeno?.casPrijezdu).toBe('12:00');
    expect(polozkyZRezervace(potvrzeno as RezervaceRecord)).toContainEqual({ druh: 'drive', kc: 300 });
  });

  it('volná předchozí noc jde potvrdit hned, obsazená až po úklidu', () => {
    const host = zaklad('2', {
      prijezd: '2026-10-16',
      zadostPrijezd: { cas: '12:00', kc: 300, stav: 'ceka', kdy: '', od: 'pruvodce', hned: false, upozorneno: false },
    });
    const odjezd = zaklad('1', { apartman: 'V3', odjezd: '2026-10-16', uklizenoKdy: null });
    expect(aplikujPotvrzeni(host, 'prijezd', [host, odjezd], new Date())).toBeNull();
    expect(aplikujPotvrzeni(host, 'prijezd', [host, odjezd], new Date(), true)?.zadostPrijezd?.stav).toBe('potvrzeno');
    const uklizeno = { ...odjezd, uklizenoKdy: '2026-10-16T06:00:00.000Z' };
    expect(aplikujPotvrzeni(host, 'prijezd', [host, uklizeno], new Date())?.zadostPrijezd?.stav).toBe('potvrzeno');
    const volna = zaklad('3', {
      apartman: 'V1',
      prijezd: '2026-10-16',
      zadostPrijezd: { cas: '12:00', kc: 300, stav: 'ceka', kdy: '', od: 'pruvodce', hned: true, upozorneno: false },
    });
    expect(aplikujPotvrzeni(volna, 'prijezd', [volna], new Date())?.zadostPrijezd?.stav).toBe('potvrzeno');
  });

  it('po úklidu se zeptá a hostovi samo nic neodejde', () => {
    const odjezd = zaklad('1', { odjezd: '2026-10-16', uklizenoKdy: '2026-10-16T06:00:00.000Z' });
    const prijezd = zaklad('2', { prijezd: '2026-10-16', casPrijezdu: '16:00', jmeno: 'Jan Novák' });
    const vysledek = poUklidu(odjezd, [odjezd, prijezd], new Date('2026-10-16T08:00:00.000Z'));
    expect(vysledek.odeslanoHostovi).toBe(false);
    expect(vysledek.nabidka?.id).toBe('2');
  });

  it('příjmení sedí bez diakritiky a stránka nevrátí kódy', () => {
    expect(sediPrijmeni('Jan Novák', 'novak')).toBe(true);
    expect(sediPrijmeni('Jan Novák', 'JAN')).toBe(true);
    expect(sediPrijmeni('Jan Novák', 'Smith')).toBe(false);
    const host = zaklad('9046', {
      prijezd: '2026-10-20',
      odjezd: '2026-10-22',
      accessPin: '1234',
      emailHosta: 'tajne@example.com',
      telefon: '+420777000146',
    });
    const spatne = vyhodnotObjednavku([host], '9046', 'Smith', '2026-10-15', null, 'Vivien 3', new Date());
    const jine = vyhodnotObjednavku([host], '9046', 'Horak', '2026-10-15', null, 'Vivien 3', new Date());
    expect(spatne.ok).toBe(false);
    expect(jine.ok).toBe(false);
    if (!spatne.ok && !jine.ok) expect(vety('cs').nesedi).toBe(vety('cs').nesedi);
    const zruseno = vyhodnotObjednavku([{ ...host, stav: 'zruseno' }], '9046', 'Novak', '2026-10-15', null, 'Vivien 3', new Date());
    const poOdjezdu = vyhodnotObjednavku([{ ...host, odjezd: '2026-10-01' }], '9046', 'Novak', '2026-10-15', null, 'Vivien 3', new Date());
    expect(zruseno).toEqual({ ok: false, duvod: 'nesedi' });
    expect(poOdjezdu).toEqual({ ok: false, duvod: 'nesedi' });
    const chybi = vyhodnotObjednavku([host], '9999', 'Novak', '2026-10-15', null, '', new Date());
    expect(chybi).toEqual({ ok: false, duvod: 'chybi' });
    const ok = vyhodnotObjednavku([host], '9046', 'Novak', '2026-10-15', { prijezd: '12:00' }, 'Vivien 3', new Date('2026-10-15T10:00:00.000Z'));
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      const text = JSON.stringify(ok.nahled);
      expect(text).not.toContain('1234');
      expect(text).not.toContain('example.com');
      expect(text).not.toContain('777');
      expect(ok.rec.historie.some((h) => h.co === 'Žádost přes stránku Objednat')).toBe(true);
      expect(ok.rec.zadostPrijezd?.stav).toBe('ceka');
      expect(polozkyZRezervace(ok.rec).some((p) => p.druh === 'drive')).toBe(false);
    }
  });

  it('po pěti špatných pokusech blokuje', () => {
    let mapa: Record<string, { od: number; pocet: number }> = {};
    const now = Date.parse('2026-10-15T10:00:00.000Z');
    for (let i = 0; i < 5; i += 1) mapa = zapisPokus(mapa, 'abc', now);
    expect(jeBlokPokus(mapa, 'abc', now)).toBe(true);
    expect(jeBlokPokus(mapa, 'abc', now + 61 * 60 * 1000)).toBe(false);
  });

  it('tlačítko v e-mailu vede na výběr času příjezdu', () => {
    expect(odkazSekce('https://example.test/pruvodce')).toBe('https://example.test/pruvodce#cas-prijezdu');
    const mail = buildGuestEmail({
      lang: 'cs',
      apt: 'V1',
      prijezd: '2026-11-01',
      odjezd: '2026-11-03',
      noci: 2,
      osob: 2,
      osloveni: null,
      jmeno: 'Marie',
      guideUrl: 'https://example.test/pruvodce',
      intendedTo: 'host@example.com',
    });
    expect(mail.html).toContain('https://example.test/pruvodce#cas-prijezdu');
    expect(mail.html).toContain('Chcete přijet dřív nebo odjet později?');
    expect(mail.text).toContain('#cas-prijezdu');
  });

  it('stav apartmánu je zlatý před příjezdem a zelený po úklidu', () => {
    const ted = new Date('2026-10-20T08:00:00.000Z');
    const host = zaklad('9', { prijezd: '2026-10-21', predano: null });
    expect(stavApartmanuProHosta(host, [], ted)?.barva).toBe('zlaty');
    const den = zaklad('9', { prijezd: '2026-10-20', predano: null });
    expect(stavApartmanuProHosta(den, [], ted)?.barva).toBe('zeleny');
    expect(stavApartmanuProHosta({ ...den, predano: '2026-10-20T10:00:00.000Z' }, [], ted)).toBeNull();
  });

  it('vlastní čas odjezdu 10:40 vytvoří žádost a 9:40 je v rozsahu', () => {
    expect(jeCasOdjezduPovoleny('09:40')).toBe(true);
    expect(jeCasOdjezduPovoleny('15:00')).toBe(false);
    const v = zadostOdjezdu(zaklad('10', { odjezd: '2026-10-22' }), [], '10:40', 'pruvodce', new Date());
    expect(v?.rec.zadostOdjezd?.cas).toBe('10:40');
    expect(v?.rec.zadostOdjezd?.kc).toBe(150);
  });

  it('má texty ve všech jazycích a v rámečku nejsou kódy', () => {
    for (const lang of GUIDE_LANGS) {
      const text = textStavu(lang, 'prijezd', {
        cas: '12:00',
        kc: 300,
        stav: 'ceka',
        kdy: '',
        od: 'pruvodce',
        hned: true,
        upozorneno: false,
      });
      expect(text?.veta).toContain('12:00');
      expect(text?.veta).not.toContain('{cas}');
      expect(text?.kratce).toContain('12:00');
      expect(text?.kratce).toBeTruthy();
    }
    expect(kodyProHosta(false, 'V1', '1234', 'cs')).toBeNull();
    expect(odkazSekce('https://example.test/pruvodce')).toContain('#cas-prijezdu');
    const zadost = zadostPrijezdu(zaklad('8', { prijezd: '2026-10-20' }), [], '12:00', 'pruvodce', new Date());
    expect(zadost?.push).toContain('lze potvrdit hned');
    expect(zadost?.push).not.toContain('@');
  });

  it('stejná čekající žádost se nezapisuje znovu', () => {
    const ted = new Date('2026-10-20T08:00:00.000Z');
    const host = zaklad('9', {
      prijezd: '2026-10-20',
      zadostPrijezd: {
        cas: '12:00',
        kc: 300,
        stav: 'ceka',
        kdy: ted.toISOString(),
        od: 'pruvodce',
        hned: true,
        upozorneno: true,
      },
    });
    const znovu = zadostPrijezdu(host, [], '12:00', 'pruvodce', ted);
    expect(znovu?.bezeZmeny).toBe(true);
    expect(znovu?.push).toBe('');
    expect(znovu?.rec.historie.length).toBe(host.historie.length);

    const jiny = zadostPrijezdu(host, [], '11:00', 'pruvodce', ted);
    expect(jiny?.bezeZmeny).toBeFalsy();
    expect(jiny?.rec.zadostPrijezd?.cas).toBe('11:00');
    expect(jiny?.push).toBeTruthy();
  });

  it('posun na 14:00 zruší potvrzený příplatek, zaplacené platby zůstanou', () => {
    const ted = new Date('2026-10-20T10:00:00.000Z');
    const host = zaklad('12', {
      prijezd: '2026-10-20',
      casPrijezdu: '12:00',
      zadostPrijezd: {
        cas: '12:00',
        kc: 300,
        stav: 'potvrzeno',
        kdy: ted.toISOString(),
        od: 'pruvodce',
        hned: true,
        upozorneno: false,
      },
      platby: [{ druh: 'drive', kc: 300, jak: 'hotove', kdo: 'pravoslav', kdy: ted.toISOString() }],
    });
    expect(polozkyZRezervace(host).some((p) => p.druh === 'drive')).toBe(false);
    const uprava = poZmeneCasuPrijezdu(host, '14:00', ted);
    expect(uprava?.historie).toContain('příplatek za dřívější příjezd zrušen');
    const po = { ...host, ...uprava?.patch, casPrijezdu: '14:00' };
    expect(po.zadostPrijezd).toBeNull();
    expect(polozkyZRezervace(po).some((p) => p.druh === 'drive')).toBe(false);
    expect(po.platby?.some((p) => p.druh === 'drive' && p.kc === 300)).toBe(true);
  });

  it('pozdější dřívější čas po potvrzení přepočítá dolů, dřívější čeká', () => {
    const ted = new Date('2026-10-20T10:00:00.000Z');
    const host = zaklad('13', {
      prijezd: '2026-10-20',
      casPrijezdu: '12:00',
      zadostPrijezd: {
        cas: '12:00',
        kc: 300,
        stav: 'potvrzeno',
        kdy: ted.toISOString(),
        od: 'pruvodce',
        hned: true,
        upozorneno: false,
      },
    });
    const dolu = poZmeneCasuPrijezdu(host, '13:00', ted);
    expect(dolu?.patch.zadostPrijezd?.stav).toBe('potvrzeno');
    expect(dolu?.patch.zadostPrijezd?.kc).toBe(150);
    const drive = zadostPrijezdu(host, [], '11:00', 'pruvodce', ted);
    expect(drive?.rec.zadostPrijezd?.stav).toBe('ceka');
    expect(drive?.rec.zadostPrijezd?.drziPotvrzeni?.kc).toBe(300);
    expect(drive?.rec.casPrijezdu).toBe('12:00');
    expect(polozkyZRezervace(drive!.rec).some((p) => p.druh === 'drive' && p.kc === 300)).toBe(true);
  });

  it('odjezd na 10:00 zruší příplatek za pozdější', () => {
    const ted = new Date('2026-10-21T08:00:00.000Z');
    const host = zaklad('14', {
      odjezd: '2026-10-22',
      casOdjezdu: '11:00',
      zadostOdjezd: {
        cas: '11:00',
        kc: 150,
        stav: 'potvrzeno',
        kdy: ted.toISOString(),
        od: 'pruvodce',
        hned: true,
        upozorneno: false,
      },
    });
    const uprava = poZmeneCasuOdjezdu(host, '10:00', ted);
    expect(uprava?.patch.zadostOdjezd).toBeNull();
    expect(uprava?.historie).toContain('příplatek za pozdější odjezd zrušen');
  });

  it('po potvrzení jde čas v náhledu pořád měnit', () => {
    const host = zaklad('15', {
      prijezd: '2026-10-20',
      odjezd: '2026-10-22',
      zadostPrijezd: {
        cas: '12:00',
        kc: 300,
        stav: 'potvrzeno',
        kdy: '',
        od: 'pruvodce',
        hned: true,
        upozorneno: false,
      },
      zadostOdjezd: {
        cas: '11:00',
        kc: 150,
        stav: 'potvrzeno',
        kdy: '',
        od: 'pruvodce',
        hned: true,
        upozorneno: false,
      },
    });
    const n = nahledObjednavky(host, [host], 'V3');
    expect(n.muzeMenitPrijezd).toBe(true);
    expect(n.muzeMenitOdjezd).toBe(true);
  });

  it('kdo se zeptá dřív, má přednost', () => {
    const ted = new Date('2026-12-05T08:00:00.000Z');
    const odjezd = zaklad('1', { apartman: 'V5', odjezd: '2026-12-06', casOdjezdu: '10:00' });
    const bezCasu = zaklad('2', { apartman: 'V5', prijezd: '2026-12-06', casPrijezdu: null });
    expect(zadostOdjezdu(odjezd, [odjezd, bezCasu], '11:30', 'pruvodce', ted)?.rec.zadostOdjezd?.cas).toBe('11:30');
    expect(zadostOdjezdu(odjezd, [odjezd, bezCasu], '13:00', 'pruvodce', ted)?.rec.zadostOdjezd?.cas).toBe('13:00');

    const sCasem = zaklad('2', { apartman: 'V5', prijezd: '2026-12-06', casPrijezdu: '14:00' });
    expect(zadostOdjezdu(odjezd, [odjezd, sCasem], '12:00', 'pruvodce', ted)?.rec.zadostOdjezd?.cas).toBe('12:00');
    expect(zadostOdjezdu(odjezd, [odjezd, sCasem], '12:30', 'pruvodce', ted)).toBeNull();

    const ceka = zaklad('1', {
      apartman: 'V5',
      odjezd: '2026-12-06',
      casOdjezdu: '10:00',
      zadostOdjezd: {
        cas: '11:30',
        kc: 225,
        stav: 'ceka',
        kdy: ted.toISOString(),
        od: 'pruvodce',
        hned: true,
        upozorneno: false,
        kanal: 'whatsapp',
      },
    });
    const prijezd = zaklad('3', { apartman: 'V5', prijezd: '2026-12-06' });
    const nejdrive = nejdrivePoOdjezdu(casOdjezduProMezeru(ceka), true);
    expect(nejdrive).toBe(nejdrivePoOdjezdu('11:30', true));
    expect(zadostPrijezdu(prijezd, [ceka, prijezd], '12:00', 'pruvodce', ted)).toBeNull();
    expect(zadostPrijezdu(prijezd, [ceka, prijezd], nejdrive, 'pruvodce', ted)?.rec.zadostPrijezd?.cas).toBe(nejdrive);

    expect(odjezdVlastniChyba.cs).toContain('{max}');
    expect(odjezdVlastniChyba.cs).not.toContain('14:00');
    const veta = odjezdNejpozdejiDalsiHost.cs.replaceAll('{cas}', '12:00');
    expect(veta).toContain('12:00');
    expect(veta).not.toContain('6:00');
    for (const lang of GUIDE_LANGS) {
      expect(odjezdVlastniChyba[lang]).toContain('{max}');
      expect(odjezdVlastniChyba[lang]).not.toContain('14:00');
      expect(odjezdNejpozdejiDalsiHost[lang].replaceAll('{cas}', '12:00')).not.toContain('{cas}');
    }
  });

  it('čekající dřívější příjezd a pozdější odjezd se navzájem blokují', () => {
    const den = '2026-12-05';
    const zadost = (cas: string, kc: number) => ({
      cas,
      kc,
      stav: 'ceka' as const,
      kdy: '',
      od: 'pruvodce' as const,
      hned: false,
      upozorneno: false,
    });
    const odjezd = zaklad('A', {
      apartman: 'V1',
      jmeno: 'Petr Novák',
      odjezd: den,
      casOdjezdu: null,
      zadostOdjezd: zadost('12:00', 300),
    });
    const prijezd = zaklad('B', {
      apartman: 'V1',
      jmeno: 'Anna Malá',
      prijezd: den,
      casPrijezdu: '14:00',
      zadostPrijezd: zadost('11:00', 450),
    });
    const odjezdBezZadosti = { ...odjezd, zadostOdjezd: null };
    const prijezdBezZadosti = { ...prijezd, zadostPrijezd: null };

    expect(zadostPrijezdu(prijezdBezZadosti, [odjezdBezZadosti, prijezdBezZadosti], '11:00', 'pruvodce', new Date())).not.toBeNull();
    expect(zadostOdjezdu(odjezdBezZadosti, [odjezdBezZadosti, prijezd], '12:00', 'pruvodce', new Date())).toBeNull();
    expect(zadostPrijezdu(prijezdBezZadosti, [odjezd, prijezdBezZadosti], '11:00', 'pruvodce', new Date())).toBeNull();

    const odmitnuto = { ...odjezd, zadostOdjezd: { ...zadost('12:00', 300), stav: 'nelze' as const } };
    expect(zadostPrijezdu(prijezdBezZadosti, [odmitnuto, prijezdBezZadosti], '11:00', 'pruvodce', new Date())).not.toBeNull();

    expect(aplikujPotvrzeni(odjezd, 'odjezd', [odjezd, prijezd], new Date())).toBeNull();
    expect(textKolizePotvrzeni(odjezd, 'odjezd', [odjezd, prijezd])).toBe(
      'Host Malá (V1) přijíždí už v 11:00. Přesto potvrdit odjezd ve 12:00?',
    );
    const potvrzenyOdjezd = aplikujPotvrzeni(odjezd, 'odjezd', [odjezd, prijezd], new Date(), true);
    expect(potvrzenyOdjezd?.casOdjezdu).toBe('12:00');
    expect(potvrzenyOdjezd?.zadostOdjezd?.stav).toBe('potvrzeno');

    const uklizeno = { ...potvrzenyOdjezd!, uklizenoKdy: '2026-12-05T08:00:00.000Z' };
    expect(aplikujPotvrzeni(prijezd, 'prijezd', [uklizeno, prijezd], new Date())).toBeNull();
    expect(textKolizePotvrzeni(prijezd, 'prijezd', [uklizeno, prijezd])).toBe(
      'Host Novák (V1) odjíždí až ve 12:00. Přesto potvrdit příjezd v 11:00?',
    );
    expect(aplikujPotvrzeni(prijezd, 'prijezd', [uklizeno, prijezd], new Date(), true)?.zadostPrijezd?.stav).toBe(
      'potvrzeno',
    );
  });

  it('posun data vrátí potvrzený čas k novému sousedovi a platbu nechá', () => {
    const now = new Date('2026-12-01T08:00:00.000Z');
    const platba = { druh: 'drive' as const, kc: 450, jak: 'hotove' as const, kdo: 'pravoslav' as const, kdy: '2026-12-01' };
    const zadost = (cas: string, kc: number) => ({
      cas,
      kc,
      stav: 'potvrzeno' as const,
      kdy: '',
      od: 'pruvodce' as const,
      hned: false,
      upozorneno: false,
    });
    const soused = zaklad('S', {
      apartman: 'V1',
      jmeno: 'Petr Novák',
      prijezd: '2026-12-07',
      odjezd: '2026-12-09',
      casOdjezdu: '12:00',
    });
    const host = zaklad('H', {
      apartman: 'V1',
      jmeno: 'Anna Malá',
      prijezd: '2026-12-09',
      odjezd: '2026-12-12',
      casPrijezdu: '11:00',
      zadostPrijezd: zadost('11:00', 450),
      platby: [platba],
    });
    const nevejde = poPosunuTerminu(host, { prijezd: '2026-12-05', odjezd: '2026-12-08' }, [soused, host], now);
    expect(nevejde.rec.zadostPrijezd?.stav).toBe('nelze');
    expect(nevejde.rec.casPrijezdu).toBe('14:00');
    expect(nevejde.rec.platby).toEqual([platba]);
    expect(nevejde.vety.join(' ')).toMatch(/nevejde/);

    const volno = poPosunuTerminu(host, { prijezd: '2026-12-05', odjezd: '2026-12-08' }, [host], now);
    expect(volno.rec.zadostPrijezd?.stav).toBe('ceka');
    expect(volno.rec.casPrijezdu).toBe('14:00');
    expect(volno.rec.platby).toEqual([platba]);

    const rucni = poPosunuTerminu(
      { ...host, rucniZnacky: [{ pole: 'casPrijezdu', cas: '2026-12-01T08:00:00.000Z' }] },
      { prijezd: '2026-12-05', odjezd: '2026-12-08' },
      [host],
      now,
    );
    expect(rucni.rec.casPrijezdu).toBe('11:00');
    expect(rucni.rec.zadostPrijezd?.stav).toBe('ceka');

    const pozdni = poPosunuTerminu(
      {
        ...host,
        casPrijezdu: '20:30',
        zadostPrijezd: null,
        zadostPozdniPrijezd: { cas: '20:30', kc: 100, stav: 'potvrzeno', kdy: '' },
      },
      { prijezd: '2026-12-05', odjezd: '2026-12-08' },
      [host],
      now,
    );
    expect(pozdni.rec.zadostPozdniPrijezd?.stav).toBe('ceka');
    expect(pozdni.rec.casPrijezdu).toBe('14:00');

    const bezPriplatku = poPosunuTerminu(
      {
        ...host,
        casPrijezdu: '15:00',
        zadostPrijezd: null,
        zadostPozdniPrijezd: { cas: '15:00', kc: 0, stav: 'potvrzeno', kdy: '' },
      },
      { prijezd: '2026-12-05', odjezd: '2026-12-08' },
      [host],
      now,
    );
    expect(priplatekProCas('15:00')).toBeNull();
    expect(bezPriplatku.rec.zadostPozdniPrijezd?.stav).toBe('ceka');
    expect(bezPriplatku.rec.casPrijezdu).toBe('14:00');

    const dalsi = zaklad('D', {
      apartman: 'V1',
      jmeno: 'Eva Malá',
      prijezd: '2026-12-14',
      odjezd: '2026-12-16',
      casPrijezdu: '11:00',
    });
    const odjezd = poPosunuTerminu(
      zaklad('O', {
        apartman: 'V1',
        jmeno: 'Petr Novák',
        prijezd: '2026-12-10',
        odjezd: '2026-12-14',
        casOdjezdu: '12:00',
        zadostOdjezd: zadost('12:00', 300),
      }),
      { prijezd: '2026-12-05', odjezd: '2026-12-09' },
      [dalsi],
      now,
    );
    expect(odjezd.rec.zadostOdjezd?.stav).toBe('nelze');
    expect(odjezd.rec.casOdjezdu).toBe('10:00');
  });
});
