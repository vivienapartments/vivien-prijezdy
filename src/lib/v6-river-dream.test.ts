import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { aptRecord, maPiny, visibleKroky, visibleSekce } from './guide-data';
import { buildGuestEmail } from './email-host';
import { lokalita, V6_NAV_AUTEM, V6_NAV_PESKY, V6_NAV_ZASTAVKA } from './lokalita';
import navTexty from '@/data/navigace-texty.json';
import { textShrnutiZaklad } from './shrnuti';
import { stayRules } from './texts';
import { GUIDE_LANGS } from './types';
import { pravidloProApt } from './v6-pravidla';
import { aptFromCzechName, parseVivienData } from './vivien-data';

const JAZYKY = [...GUIDE_LANGS];

describe('River Dream', () => {
  it('mail z Better Hotelu s River Dream je V6', () => {
    const r = parseVivienData(`VIVIEN-DATA v1
REZERVACE: 120269999
APARTMAN: River Dream
PRIJEZD: 1.6.2026
ODJEZD: 3.6.2026
EMAIL: host@example.com
NARODNOST: CZE
ACCESS_PIN: 4321
KONEC`);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.apartman).toBe('V6');
    expect(aptFromCzechName('River Dream')).toBe('V6');
  });

  it('autem má parkování 151 a nemá bránu, pěšky nemá parkování', () => {
    const auto = visibleSekce('V6', 'auto').map((s) => s.id);
    const pesky = visibleSekce('V6', 'pesky').map((s) => s.id);
    expect(auto).toContain('parkovani-v6');
    expect(auto).toContain('z-parkovani-v6');
    expect(auto.indexOf('cesta-do-bytu-v6')).toBe(auto.indexOf('z-parkovani-v6') + 1);
    expect(auto).not.toContain('prijezd-k-domu-v6');
    expect(auto).not.toContain('brana-parkoviste');
    expect(auto).not.toContain('pesky-v6');
    expect(pesky).toContain('pesky-v6');
    expect(pesky.indexOf('cesta-do-bytu-v6')).toBe(pesky.indexOf('pesky-v6') + 1);
    expect(pesky).not.toContain('prijezd-k-domu-v6');
    expect(pesky).not.toContain('parkovani-v6');
    expect(pesky).not.toContain('z-parkovani-v6');
    const parkovani = visibleSekce('V6', 'auto').find((s) => s.id === 'parkovani-v6');
    expect(parkovani?.kroky?.some((k) => (k.text?.cs || '').includes('151'))).toBe(true);
  });

  it('V1 až V5 nemají sekce V6', () => {
    for (const apt of ['V1', 'V2', 'V3', 'V4', 'V5'] as const) {
      const ids = visibleSekce(apt, 'auto').map((s) => s.id);
      expect(ids.some((id) => id.endsWith('-v6'))).toBe(false);
      expect(ids).toContain('brana-parkoviste');
      expect(ids).toContain('prijezd-k-domu');
    }
  });

  it('shrnutí V6 autem nemluví o bráně', () => {
    const text = textShrnutiZaklad(
      {
        casPrijezdu: '16:00',
        zpusobPrijezdu: 'auto',
        telefonBrana: null,
        apartman: 'V6',
        jazyk: 'cs',
      },
      'cs',
    );
    expect(text).toContain('16:00');
    expect(text.toLowerCase()).not.toContain('brán');
    expect(text).not.toContain('151');
  });

  it('texty cesty mají všech 14 jazyků a fotky jsou na místě', () => {
    const cesty = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'V6-CESTY-TEXTY.json'), 'utf8'),
    ) as Record<string, unknown>;
    for (const [klic, hodnota] of Object.entries(cesty)) {
      if (klic.startsWith('_')) continue;
      expect(hodnota && typeof hodnota === 'object').toBe(true);
      for (const lang of JAZYKY) {
        const veta = (hodnota as Record<string, string>)[lang];
        expect(veta && veta.trim().length > 0).toBe(true);
      }
    }
    const sekce = cesty._sekce as Record<string, [string, string][]>;
    for (const kroky of Object.values(sekce)) {
      for (const [soubor] of kroky) {
        const webp = soubor.replace(/\.jpg$/i, '.webp');
        expect(fs.existsSync(path.join(process.cwd(), 'public', 'pruvodce', 'v6', webp))).toBe(true);
      }
    }
  });

  it('V6 nemá kartu PINů a má vlastní tři pravidla', () => {
    expect(maPiny('V6')).toBe(false);
    expect(aptRecord('V6').piny).toBe(false);
    expect(maPiny('V1')).toBe(true);
    expect(aptRecord('V1').piny).toBeUndefined();
    const kola = stayRules.find((r) => r.title.cs === 'Kola');
    const klid = stayRules.find((r) => r.title.cs === 'Klid večer');
    const kour = stayRules.find((r) => r.title.cs === 'Kouření');
    expect(kola && klid && kour?.vic).toBeTruthy();
    if (!kola || !klid || !kour?.vic) return;
    expect(pravidloProApt(kola, 'V1').text?.cs).toBe(kola.text?.cs);
    expect(pravidloProApt(kola, 'V6').text?.cs).toContain('kolárna');
    expect(pravidloProApt(klid, 'V6').text?.cs).toContain('21:00');
    expect(pravidloProApt(kour, 'V6').vic?.nadpis.cs).toBe('Kde se kouří');
    expect(pravidloProApt(kour, 'V6').vic?.text.cs).not.toContain('na zahradě');
    for (const lang of JAZYKY) {
      expect(pravidloProApt(kola, 'V6').text?.[lang]?.trim().length).toBeGreaterThan(0);
    }
  });

  it('V6 pěšky má zastávku Koh-i-noor a vchod bez barvy', () => {
    const pesky = visibleSekce('V6', 'pesky').find((s) => s.id === 'pesky-v6');
    const texty = (pesky?.kroky ?? []).map((k) => k.text?.cs || '').join('\n');
    expect(texty).toContain('Koh-i-noor – Vodárna');
    expect(texty).not.toContain('U Vodárny');
    expect(texty).not.toContain('tmavé');
    expect(texty).not.toContain('domluvený');
    const vchod = visibleSekce('V6', 'auto')
      .find((s) => s.id === 'z-parkovani-v6')
      ?.kroky?.find((k) => k.id.startsWith('b2_vchod'));
    expect(vchod?.text?.cs).toBe('Vchod: dveře vlevo vedle schránek.');
    const patro = visibleSekce('V6', 'auto').find((s) => s.id === 'cesta-do-bytu-v6');
    const patroPesky = visibleSekce('V6', 'pesky').find((s) => s.id === 'cesta-do-bytu-v6');
    expect(patro?.nadpis.cs).toBe('Cesta do bytu');
    expect(patro?.kroky?.[0]?.text?.cs).toContain('1. patře');
    expect(patro?.kroky?.[0]?.text?.cs).toContain('naproti schodišti');
    expect(patroPesky?.kroky?.[0]?.text?.cs).toBe(patro?.kroky?.[0]?.text?.cs);
    expect(patroPesky?.kroky?.[0]?.text?.uk).toContain('другому поверсі');
    expect(texty).not.toContain('1. patře');
    expect(
      visibleSekce('V6', 'auto')
        .find((s) => s.id === 'z-parkovani-v6')
        ?.kroky?.some((k) => k.id === 'b3_byt_patro'),
    ).toBe(false);
    for (const lang of JAZYKY) {
      expect(patro?.kroky?.[0]?.text?.[lang]?.trim().length).toBeGreaterThan(0);
      expect(patro?.nadpis[lang]?.trim().length).toBeGreaterThan(0);
    }
    const uvod = visibleSekce('V6', 'auto')
      .find((s) => s.id === 'parkovani-v6')
      ?.kroky?.find((k) => k.id === 'uvod');
    expect(uvod?.text?.cs).toContain('modrá cedule P');
    expect(V6_NAV_ZASTAVKA).toContain('travelmode=transit');
    expect(V6_NAV_ZASTAVKA).toContain('KOH-I-NOOR+-+U+Vod');
    expect(V6_NAV_PESKY).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=48.969502,14.467549&travelmode=walking',
    );
    const kontakt = visibleSekce('V6', 'auto').find((s) => s.id === 'kontakt');
    const kroky = kontakt ? visibleKroky(kontakt, 'V6') : [];
    const radek = kroky.find((k) => k.id === 'kontakt');
    expect(visibleSekce('V6', 'auto').some((s) => s.id === 'televize-v6')).toBe(true);
    expect(visibleSekce('V6', 'auto').some((s) => s.id === 'televize')).toBe(false);
    expect(radek?.text?.cs).toContain('Rodina VIVIEN');
    expect(radek?.text?.cs).not.toContain('Nikol');
    expect(radek?.text?.cs).not.toContain('Edita');
  });

  it('navigace k domu V6 míří na souřadnice z 87C', () => {
    const misto = lokalita('V6');
    expect(misto.brana).toBe(false);
    expect(misto.navigaceDum).toContain('48.969502,14.467549');
    expect(misto.navigaceParkovani).toBe(V6_NAV_AUTEM);
    expect(V6_NAV_AUTEM).toContain('waypoints=48.972002,14.465709');
    expect(lokalita('V1').brana).toBe(true);
    expect(navTexty.tip_v6_autem.cs).toContain('zákaz vjezdu');
    expect(navTexty.nav_zastavka_kratke.de).toBe('Navigation zur Haltestelle starten');
    expect(navTexty.v6_pesky_bus_nadpis.cs).toBe('Autobusem na zastávku');
  });

  it('mail V6 nemá větu o PINech a River Dream je jen jednou', () => {
    const vstup = {
      lang: 'cs' as const,
      prijezd: '2026-12-20',
      odjezd: '2026-12-22',
      noci: 2,
      osob: 2,
      osloveni: null,
      jmeno: 'Anna',
      guideUrl: 'http://127.0.0.1:3000/x',
      intendedTo: 'host@example.com',
    };
    const v6 = buildGuestEmail({ ...vstup, apt: 'V6' });
    expect(v6.html).toContain('cestu k nám a parkování');
    expect(v6.html).not.toContain('bránu');
    expect(v6.html).toContain('pět apartmánů');
    expect(v6.html).toContain('malá rodinná firma');
    expect(v6.html).toContain('Způsob předání na Volejbalistů ještě není daný.');
    expect(v6.html).not.toContain('předáme osobně');
    expect(v6.html).not.toContain('pak dostanete PINy');
    expect(v6.html).not.toContain('vstupní PINy');
    expect(v6.html.match(/River Dream/g)).toEqual(['River Dream']);
    expect(v6.html).toContain('Rodina VIVIEN');
    expect(v6.html).not.toContain('Nikol');
    expect(v6.html).not.toContain('Edita');
    expect(v6.text).not.toContain('vstupní PINy');
    const v1 = buildGuestEmail({ ...vstup, apt: 'V1' });
    expect(v1.html).toContain('parkování i bránu');
    expect(v1.html).toContain('šestý apartmán, River Dream');
    expect(v1.html).toContain('vivien-river-dream-ceske-budejovice1');
    expect(v6.html).not.toContain('šestý apartmán');
    expect(v6.html).not.toContain('booking.com/hotel');
    expect(v1.html).toContain('malý rodinný dům');
    expect(v1.html).toContain('vstupní PINy');
    expect(v1.html).toContain('Rodina VIVIEN');
    expect(v1.html).not.toContain('Nikol');
    expect(v1.html).toContain('Jemná harmonie');
  });
});
