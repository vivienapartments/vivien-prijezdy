import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { aptRecord, maPiny, visibleSekce } from './guide-data';
import { lokalita } from './lokalita';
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
    expect(auto).toContain('prijezd-k-domu-v6');
    expect(auto).not.toContain('brana-parkoviste');
    expect(auto).not.toContain('pesky-v6');
    expect(pesky).toContain('pesky-v6');
    expect(pesky).toContain('prijezd-k-domu-v6');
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

  it('navigace k domu V6 míří na souřadnice z 87C', () => {
    const misto = lokalita('V6');
    expect(misto.brana).toBe(false);
    expect(misto.navigaceDum).toContain('48.969502,14.467549');
    expect(misto.navigaceParkovani).toContain('48.969213,14.467438');
    expect(lokalita('V1').brana).toBe(true);
  });
});
