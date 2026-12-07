import fs from 'fs';
import os from 'os';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { nactiFirmu, ulozFirmu, type FirmaZaznam } from './firmy';
import { parsujEmailOdClauda } from './firmy-email-navrh';
import { cilAPredmet, emailOdeslat, kartaZalozit, pripravMailKarty, spustNastroj } from './firmy-konektor';
import { klubKlic } from './klub-klic';
import { FileProcessStore } from './store';

function store(): FileProcessStore {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'konektor-'));
  return new FileProcessStore(path.join(dir, 'store.json'));
}

function firma(cast: Partial<FirmaZaznam> = {}): FirmaZaznam {
  return {
    ref: 'T-09',
    vlna: 1,
    poradi: 1,
    typ: 'obj',
    nazev: 'Zkušební s.r.o.',
    kontaktOsoba: 'Jan Novák',
    telefon: '',
    telefon2: '',
    email: 'jan@zkusebni.cz',
    misto: 'České Budějovice',
    ico: '',
    potencial: '',
    kdoByJezdil: '',
    segment: 'servis',
    kodDoporuceni: '',
    email_sablona: 'B',
    email_osloveni: 'pane Nováku',
    email_firma: '',
    email_nabidka: '',
    coONichVime: 'Jezdí technici.',
    hovorRekli: 'Řekli, že přijedou.',
    hovorSlibujeme: 'Držíme apartmán, když bude volný.',
    cekaSchvaleni: false,
    pozvankaKlic: '',
    zdroje: ['hovor'],
    hovor: { datum: '2026-12-07', vysledek: 'zajem', souhlas: true, krok: '', termin: '', skym: 'Nikol', poznamky: '' },
    karta: null,
    rucni: {},
    ...cast,
  };
}

const BLOK = `=== VIVIEN EMAIL v7 ===
SABLONA: objednatel
NADPIS: Vaše zázemí v Českých Budějovicích
OSLOVENI: Dobrý den, pane Nováku,
ODSTAVEC1: Řekli, že přijedou.
ODSTAVEC2: Držíme apartmán, když bude volný.
DOHODY: sleva5, faktura
ZAVER: Ozvěte se, až budete znát termín.
VYHODY: 17, 5, 11, 2, 19, 15
=== KONEC ===`;

describe('návrh mailu a konektor', () => {
  it('chybný blok neuloží nic', () => {
    const vys = parsujEmailOdClauda(BLOK.replace('ODSTAVEC1: Řekli, že přijedou.\n', ''));
    expect(vys.ok).toBe(false);
    if (!vys.ok) expect(vys.chyba).toContain('ODSTAVEC1');
  });

  it('každý nástroj vrátí odpověď a karta podruhé je tatáž', async () => {
    delete process.env.KONEKTOR_ODESLAT;
    const s = store();
    await ulozFirmu(s, firma());
    const base = 'http://localhost:3011';
    const hledat = await spustNastroj(s, 'firmy_hledat', { text: 'Zkušební' }, base);
    expect(hledat.ok).toBe(true);
    const detail = await spustNastroj(s, 'firma_detail', { id: 'T-09' }, base);
    expect(detail.ok).toBe(true);
    const hovor = await spustNastroj(
      s,
      'hovor_zapsat',
      { id: 'T-09', souhlas: true, typ: 'objednatel', co_rekli: 'Přijedou.', co_slibujeme: 'Apartmán.', osloveni: 'pane Nováku' },
      base,
    );
    expect(hovor.ok).toBe(true);
    const prvni = await kartaZalozit(s, 'T-09', 'objednatel', base);
    const druha = await kartaZalozit(s, 'T-09', 'objednatel', base);
    expect(prvni.ok && druha.ok).toBe(true);
    if (prvni.ok && druha.ok) {
      expect(druha.data.uzByla).toBe(true);
      expect(druha.data.kod).toBe(prvni.data.kod);
    }
    const balik = await spustNastroj(s, 'balik_vyhod', {}, base);
    expect(balik.ok).toBe(true);
    if (balik.ok) expect((balik.data.vyhody as unknown[]).length).toBe(30);
    const ulozeno = await spustNastroj(s, 'email_navrh_ulozit', { id: 'T-09', blok: BLOK }, base);
    expect(ulozeno.ok).toBe(true);
    const nahled = await spustNastroj(s, 'email_nahled', { id: 'T-09' }, base);
    expect(nahled.ok).toBe(true);
    const bez = await emailOdeslat(s, 'T-09', 'ano', base);
    expect(bez.ok).toBe(false);
    const odeslano = await spustNastroj(s, 'email_odeslat', { id: 'T-09', potvrzeni: 'pošli' }, base);
    expect(odeslano.ok).toBe(true);
    if (odeslano.ok) {
      expect(odeslano.data.cil).toBe('info@vivienapartments.cz');
      expect(odeslano.data.odeslanoSkutecne).toBe(false);
    }
  });

  it('booking adresu odmítne a dvacáté první odeslání taky', async () => {
    const s = store();
    await ulozFirmu(s, firma({ email: 'host@guest.booking.com', emailNavrh: parsovany() }));
    await kartaZalozit(s, 'T-09', 'objednatel', 'http://localhost:3011');
    const booking = await emailOdeslat(s, 'T-09', 'pošli', 'http://localhost:3011');
    expect(booking.ok).toBe(false);
    if (!booking.ok) expect(booking.chyba).toMatch(/booking/i);

    await ulozFirmu(s, firma({ emailNavrh: parsovany() }));
    await kartaZalozit(s, 'T-09', 'objednatel', 'http://localhost:3011');
    const den = new Date().toISOString().slice(0, 10);
    await s.setKv(klubKlic(`firma:konektor-limit:${den}`), '20');
    const limit = await emailOdeslat(s, 'T-09', 'pošli', 'http://localhost:3011');
    expect(limit.ok).toBe(false);
    if (!limit.ok) expect(limit.chyba).toMatch(/20/);
    const ulozena = await nactiFirmu(s, 'T-09');
    expect(ulozena?.karta?.odeslano).toBeFalsy();
  });

  it('mail karty se složí z výhod prvního mailu a neodešle se', async () => {
    delete process.env.KONEKTOR_ODESLAT;
    const s = store();
    await ulozFirmu(s, firma({ typ: 'dop', emailNavrh: parsovany() }));
    await kartaZalozit(s, 'T-09', 'doporucitel', 'http://localhost:3011');
    const mail = await pripravMailKarty(s, 'T-09', 'http://localhost:3011');
    expect(mail.ok).toBe(true);
    if (mail.ok) {
      expect(String(mail.data.html)).toContain('https://club.vivienapartments.cz/poptavka?od=');
      expect(String(mail.data.html)).toContain('Parkování zdarma');
      expect(String(mail.data.html)).toContain('https://club.vivienapartments.cz/email/ikony/');
      expect(mail.data.cil).toBe('info@vivienapartments.cz');
      expect(String(mail.data.predmet)).toBe('[TEST pro: jan@zkusebni.cz] Vaše partnerská karta je připravena');
      expect(mail.data.odeslano).toBe(false);
    }
    process.env.KONEKTOR_ODESLAT = '1';
    const ostre = await emailOdeslat(s, 'T-09', 'pošli', 'http://localhost:3011');
    delete process.env.KONEKTOR_ODESLAT;
    expect(ostre.ok).toBe(true);
    if (ostre.ok) {
      expect(ostre.data.cil).toBe('jan@zkusebni.cz');
      expect(String(ostre.data.predmet).startsWith('[TEST pro:')).toBe(false);
      expect(ostre.data.odeslanoSkutecne).toBe(false);
    }
  });

  it('adresa ze seznamu jde doopravdy, ostatní jen na info@', () => {
    delete process.env.KONEKTOR_ODESLAT;
    const puvodni = process.env.ZKUSEBNI_ADRESY;
    process.env.ZKUSEBNI_ADRESY = 'Pokus@Example.com, jina@example.com';
    const povolena = cilAPredmet('pokus@example.com', 'Nadpis');
    expect(povolena.cil).toBe('pokus@example.com');
    expect(povolena.predmet).toBe('Nadpis');
    const cizi = cilAPredmet('firma@nekde.cz', 'Nadpis');
    expect(cizi.cil).toBe('info@vivienapartments.cz');
    expect(cizi.predmet).toBe('[TEST pro: firma@nekde.cz] Nadpis');
    if (puvodni === undefined) delete process.env.ZKUSEBNI_ADRESY;
    else process.env.ZKUSEBNI_ADRESY = puvodni;
  });
});

function parsovany() {
  const vys = parsujEmailOdClauda(BLOK);
  if (!vys.ok) throw new Error(vys.chyba);
  return vys.navrh;
}
