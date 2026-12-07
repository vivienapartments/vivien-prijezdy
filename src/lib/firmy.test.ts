import fs from 'fs';
import os from 'os';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { zalozKartuMajitel, nactiKartuPodleKodu } from './doporucitel-karta';
import { htmlEmailFirmy, textEmailFirmy } from './firmy-email';
import {
  duvodProcNeposlat,
  firmaZImportu,
  kodJeObsazeny,
  maAktivniKartu,
  nahledImportu,
  nactiFirmu,
  promítniKontaktDoKarty,
  slouciFirmu,
  smazNeboPozastavKartu,
  ulozFirmu,
  uplatniUpravu,
  zalozKartuFirmy,
  zapisImport,
} from './firmy';
import { nactiKlientPodleId, nactiKlientPodleKodu, nactiKlientPodleTajnehoKlice, ulozKlientKartu, zalozKlientKartu } from './klient-karta';
import { overOdchoziHostovi } from './odchozi-host';
import { FileProcessStore } from './store';

function tmpStore(): FileProcessStore {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'firmy-'));
  return new FileProcessStore(path.join(dir, 'store.json'));
}

function radek(cast: Record<string, unknown>) {
  return {
    ref: 'T-01',
    vlna: 1,
    poradi: 1,
    typ: 'obj',
    nazev: 'Zkušební s.r.o.',
    kontaktOsoba: 'Jan Novák',
    telefon: '',
    telefon2: '',
    email: 'jan@zkusebni.cz',
    misto: 'České Budějovice',
    ico: '12345678',
    potencial: 'A',
    kdoByJezdil: 'Technici',
    segment: 'servis',
    kodDoporuceni: null,
    email_sablona: 'B',
    email_osloveni: 'pane Nováku',
    email_firma: 'Zkušební',
    email_nabidka: 'Rádi držíme stejný apartmán.',
    coONichVime: '',
    zdroje: [],
    hovor: null,
    ...cast,
  };
}

describe('firmy import', () => {
  it('přidá novou firmu', async () => {
    const store = tmpStore();
    const vys = await zapisImport(store, [radek({})]);
    expect(vys.nove).toBe(1);
    const f = await nactiFirmu(store, 'T-01');
    expect(f?.nazev).toBe('Zkušební s.r.o.');
    expect(f?.email).toBe('jan@zkusebni.cz');
  });

  it('u firmy bez ruční úpravy doplní prázdné pole a aktualizuje název', async () => {
    const store = tmpStore();
    await zapisImport(store, [radek({ telefon: '', nazev: 'Stará' })]);
    const stav = await nactiFirmu(store, 'T-01');
    expect(stav).toBeTruthy();
    const sl = slouciFirmu(
      stav!,
      firmaZImportu(radek({ telefon: '+420 777 111 222', nazev: 'Nová firma' }))!,
    );
    expect(sl.doplni).toContain('telefon');
    expect(sl.doplni).toContain('nazev');
    expect(sl.firma.telefon).toBe('+420 777 111 222');
    const sTextem = { ...stav!, hovorRekli: 'Náš text', hovorSlibujeme: 'Náš slib', rucni: { hovorText: true } };
    const drzi = slouciFirmu(sTextem, firmaZImportu(radek({ hovorRekli: 'Cizí', hovorSlibujeme: 'Cizí' }))!);
    expect(drzi.firma.hovorRekli).toBe('Náš text');
    expect(drzi.ponecha).toContain('hovorText');
    expect(sl.firma.nazev).toBe('Nová firma');
    const nahled = nahledImportu([stav!], [radek({ telefon: '+420 777 111 222', nazev: 'Nová firma' })]);
    expect(nahled[0].stav).toBe('doplneno');
  });

  it('ruční telefon a souhlas import nepřepíše', async () => {
    const store = tmpStore();
    await zapisImport(store, [radek({ telefon: '111', hovor: { vysledek: 'mozna', souhlas: false, poznamky: '' } })]);
    const stav = await nactiFirmu(store, 'T-01');
    const upraveno = uplatniUpravu(stav!, { telefon: '222', souhlas: true });
    await ulozFirmu(store, upraveno);
    const vys = await zapisImport(store, [
      radek({
        telefon: '999',
        nazev: 'Zkušební s.r.o.',
        hovor: { vysledek: 'ne', souhlas: false, poznamky: 'import' },
      }),
    ]);
    expect(vys.polozky[0].ponecha).toContain('telefon');
    expect(vys.polozky[0].ponecha).toContain('souhlas');
    const po = await nactiFirmu(store, 'T-01');
    expect(po?.telefon).toBe('222');
    expect(po?.hovor?.souhlas).toBe(true);
  });
});

describe('firmy karta', () => {
  it('zapíše odkaz do řádku a kód je jedinečný vůči člověku', async () => {
    const store = tmpStore();
    const clovek = await zalozKartuMajitel(store, {
      typ: 'osoba',
      jmeno: 'Petr',
      prijmeni: 'Horak',
      email: 'petr@example.com',
    });
    const host = await zalozKlientKartu(store, {
      kod: 'HOST99',
      typ: 'host',
      jmeno: 'Anna',
      prijmeni: 'Mala',
      email: 'anna@example.com',
    });
    const otiskClovek = `${clovek.jmeno}|${clovek.tajnyKlic}|${clovek.kod}`;
    const otiskHost = `${host.jmeno}|${host.tajnyKlic}|${host.kod}`;

    await zapisImport(store, [radek({ kodDoporuceni: clovek.kod })]);
    const kolize = await nactiFirmu(store, 'T-01');
    const spatne = await zalozKartuFirmy(store, kolize!, 'http://localhost:3011');
    expect(spatne.ok).toBe(false);

    await zapisImport(store, [radek({ ref: 'T-02', kodDoporuceni: null, typ: 'dop', email_sablona: 'F' })]);
    const dop = await nactiFirmu(store, 'T-02');
    const ok = await zalozKartuFirmy(store, dop!, 'http://localhost:3011');
    expect(ok.ok).toBe(true);
    if (!ok.ok) return;
    expect(ok.firma.karta?.odkaz).toContain('/klub?k=');
    expect(ok.firma.karta?.odkaz).not.toContain('T-02');
    expect(ok.firma.karta?.tajnyKlic).not.toContain('T-02');
    expect(await kodJeObsazeny(store, ok.firma.kodDoporuceni, 'nikdo')).toBe(true);
    expect(ok.firma.kodDoporuceni).not.toBe(clovek.kod.toUpperCase());
    expect(ok.firma.kodDoporuceni).not.toBe('HOST99');

    const karta = await nactiKlientPodleKodu(store, ok.firma.kodDoporuceni);
    expect(karta?.typ).toBe('firma');
    expect(karta?.urovenId).toBe('host');
    expect(karta?.role).toContain('doporucitel');

    const osobni = await zalozKartuFirmy(
      store,
      firmaZImportu(radek({ ref: 'T-03', typ: 'host', nazev: 'Václav Černík', email_sablona: 'B' }))!,
      'http://localhost:3011',
    );
    expect(osobni.ok).toBe(true);
    if (osobni.ok) {
      const os = await nactiKlientPodleId(store, osobni.firma.karta!.klientId);
      expect(os?.typ).toBe('host');
      expect(os?.jmeno).toBe('Václav');
    }

    const clovekPo = await nactiKartuPodleKodu(store, clovek.kod);
    expect(`${clovekPo?.jmeno}|${clovekPo?.tajnyKlic}|${clovekPo?.kod}`).toBe(otiskClovek);
    const hostPo = await nactiKlientPodleKodu(store, 'HOST99');
    expect(`${hostPo?.jmeno}|${hostPo?.tajnyKlic}|${hostPo?.kod}`).toBe(otiskHost);
  });

  it('smaže odkaz a firmu nechá, s pobytem jen pozastaví', async () => {
    const store = tmpStore();
    const f = firmaZImportu(radek({ hovor: { datum: '2026-11-19', vysledek: 'zajem', souhlas: true } }))!;
    await ulozFirmu(store, f);
    const zal = await zalozKartuFirmy(store, f, 'http://localhost:3011');
    expect(zal.ok).toBe(true);
    if (!zal.ok) return;
    const tajny = zal.firma.karta!.tajnyKlic;
    const smaz = await smazNeboPozastavKartu(store, zal.firma);
    expect(smaz.ok).toBe(true);
    if (!smaz.ok) return;
    expect(smaz.pozastaveno).toBe(false);
    expect(maAktivniKartu(smaz.firma)).toBe(false);
    expect(smaz.firma.hovor?.vysledek).toBe('zajem');
    expect(await nactiKlientPodleTajnehoKlice(store, tajny)).toBeNull();
    expect(await nactiFirmu(store, 'T-01')).toBeTruthy();

    const znovu = await zalozKartuFirmy(store, smaz.firma, 'http://localhost:3011');
    expect(znovu.ok).toBe(true);
    if (!znovu.ok) return;
    const karta = await nactiKlientPodleId(store, znovu.firma.karta!.klientId);
    expect(karta).toBeTruthy();
    karta!.rezervace = ['R-1'];
    await ulozKlientKartu(store, karta!);
    const stop = await smazNeboPozastavKartu(store, znovu.firma);
    expect(stop.ok).toBe(true);
    if (!stop.ok) return;
    expect(stop.pozastaveno).toBe(true);
    expect(await nactiKlientPodleTajnehoKlice(store, znovu.firma.karta!.tajnyKlic)).not.toBeNull();
    expect((await nactiFirmu(store, 'T-01'))?.nazev).toBe('Zkušební s.r.o.');
  });

  it('změna kontaktu se propíše do karty', async () => {
    const store = tmpStore();
    const f = firmaZImportu(radek({}))!;
    await ulozFirmu(store, f);
    const zal = await zalozKartuFirmy(store, f, 'http://localhost:3011');
    expect(zal.ok).toBe(true);
    if (!zal.ok) return;
    const upr = uplatniUpravu(zal.firma, { email: 'jiny@zkusebni.cz', telefon: '+420 604 000 111' });
    await ulozFirmu(store, upr);
    await promítniKontaktDoKarty(store, upr);
    const karta = await nactiKlientPodleId(store, upr.karta!.klientId);
    expect(karta?.email).toBe('jiny@zkusebni.cz');
    expect(karta?.telefon).toContain('604');
  });
});

describe('firmy e-mail', () => {
  it('bez souhlasu nejde a text obsahuje odkaz', () => {
    const bez = firmaZImportu(radek({}))!;
    expect(duvodProcNeposlat(bez)).toMatch(/souhlas/i);
    const s = firmaZImportu(
      radek({
        hovor: { souhlas: true, vysledek: 'zajem' },
        hovorRekli: 'Říkal jste, že přijedete.',
        hovorSlibujeme: 'Držíme apartmán, když bude volný.',
        karta: {
          odkaz: 'http://localhost:3011/klub?k=tajnyklic',
          tajnyKlic: 'tajnyklic',
          zalozeno: '2026-11-30',
        },
      }),
    )!;
    expect(duvodProcNeposlat(s)).toBeNull();
    const odkaz = 'http://localhost:3011/poptavka?f=ZKUS';
    const text = textEmailFirmy(s, odkaz);
    const html = htmlEmailFirmy({ firma: s, odkaz, odkazKarty: s.karta!.odkaz, base: 'http://localhost:3011' });
    expect(text).toContain('děkuji za telefonát');
    expect(text).toContain(odkaz);
    expect(html).toContain('Vybrat termín');
    expect(html).toContain('VIVIEN Club');
    expect(html).not.toContain('KLUB');
    expect(html).toContain('sleva pro vaše kolegy');
    expect(html).not.toContain('text-align:justify');
    expect(html).toContain('text-align:left');
    expect(html).toMatch(/color:#e8dfc8[^>]*>Říkal jste, že přijedete\./);
    expect(html).not.toMatch(/color:#c9a84c[^>]*>Říkal jste/);
    const bezTextu = { ...s, hovorRekli: '' };
    expect(duvodProcNeposlat(bezTextu)).toMatch(/hovoru/i);
    const f = { ...s, typ: 'dop' as const, kdoByJezdil: 'účastníci kurzů' };
    expect(textEmailFirmy(f, s.karta!.odkaz)).toContain('Zkontrolovat údaje');
    expect(textEmailFirmy(f, s.karta!.odkaz)).toContain('účastníky');
  });

  it('brána zastaví booking a airbnb adresu', async () => {
    const s = firmaZImportu(radek({ hovor: { souhlas: true, vysledek: 'zajem' } }))!;
    const odkaz = 'http://localhost:3011/klub?k=tajnyklic';
    const s2 = { ...s, hovorRekli: 'A', hovorSlibujeme: 'B' };
    const text = textEmailFirmy(s2, odkaz);
    const html = htmlEmailFirmy({ firma: s2, odkaz, base: 'http://localhost:3011' });
    for (const email of ['host@guest.booking.com', 'a@airbnb.com']) {
      const v = await overOdchoziHostovi({
        kanal: 'email',
        druh: 'doporuceni',
        emailCil: email,
        text,
        html,
        tichy: true,
      });
      expect(v.ok).toBe(false);
    }
    const prima = await overOdchoziHostovi({
      kanal: 'email',
      druh: 'doporuceni',
      emailCil: 'jan@zkusebni.cz',
      text,
      html,
      tichy: true,
    });
    expect(prima.ok).toBe(true);
  });

  it('import zkušebních firem je bez hovoru a bez karty', async () => {
    const soubor = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'zkusebni-firmy.json'), 'utf8'),
    ) as { firmy: unknown[] };
    const s = tmpStore();
    const vys = await zapisImport(s, soubor.firmy);
    expect(vys.nove).toBe(2);
    const obj = await nactiFirmu(s, 'ZK-OBJ');
    const dop = await nactiFirmu(s, 'ZK-DOP');
    expect(obj?.nazev).toBe('Zkušební objednatel');
    expect(obj?.typ).toBe('obj');
    expect(obj?.kontaktOsoba).toBe('Petr Novák');
    expect(obj?.email_osloveni).toBe('pane Nováku');
    expect(obj?.email).toBe('pravostom@gmail.com');
    expect(obj?.hovor).toBeNull();
    expect(obj?.karta).toBeNull();
    expect(dop?.nazev).toBe('Zkušební doporučitel');
    expect(dop?.typ).toBe('dop');
    expect(dop?.kontaktOsoba).toBe('Petr Doporučitelský');
    expect(dop?.email_osloveni).toBe('pane Doporučitelský');
    expect(dop?.email).toBe('pravoslav.tomek@okklient.cz');
    expect(dop?.hovor).toBeNull();
    expect(dop?.karta).toBeNull();
  });
});
