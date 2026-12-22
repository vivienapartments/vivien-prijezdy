import fs from 'fs';
import os from 'os';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { casVPraze } from './brana';
import { zapisMajitele } from './rucni-pole';
import { FileProcessStore, prazdnaRezervace } from './store';
import { createToken } from './token';
import { ulozVstupHosta } from './vstup-ulozit';
import { zmenaCasuUzavrena } from './zmena-casu';

const SECRET = 'test-secret-at-least-32-bytes-long!!';
process.env.PRUVODCE_TOKEN_SECRET = SECRET;

const DEN = '2027-03-10';

function storeTmp(): FileProcessStore {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zmena-casu-'));
  return new FileProcessStore(path.join(dir, 'store.json'));
}

function tokenPro(id: string): string {
  return createToken({ r: id, a: 'V1', p: DEN, d: '2027-03-12', l: 'cs' }, SECRET);
}

async function hostSCasem(id: string, patch: Record<string, unknown> = {}) {
  const store = storeTmp();
  await store.setRezervace(id, {
    ...prazdnaRezervace(id, '2027-03-01T00:00:00.000Z'),
    apartman: 'V1',
    prijezd: DEN,
    odjezd: '2027-03-12',
    jazyk: 'cs',
    stav: 'odeslano',
    casPrijezdu: '16:00',
    casZadalHost: true,
    zpusobPrijezdu: 'pesky',
    souhlasPravidel: { kdy: '2027-03-01T00:00:00.000Z', jazyk: 'cs', verze: 'x' },
    ...patch,
  });
  return store;
}

describe('uzávěrka změny času setkání', () => {
  it('v 14:59 změna projde, v 15:00 a později se odmítne na později i na dřív', async () => {
    const id = '120260101';
    const store = await hostSCasem(id);
    const token = tokenPro(id);
    const driv = await ulozVstupHosta(store, token, { akce: 'cas', cas: '16:30' }, casVPraze(DEN, 14, 59));
    expect(driv.ok).toBe(true);
    expect((await store.getRezervace(id))?.casPrijezdu).toBe('16:30');

    const store2 = await hostSCasem('120260102');
    const pozdeji = await ulozVstupHosta(
      store2,
      tokenPro('120260102'),
      { akce: 'cas', cas: '17:00' },
      casVPraze(DEN, 15, 0),
    );
    expect(pozdeji).toEqual({ ok: false, duvod: 'pozde-zmena' });
    expect((await store2.getRezervace('120260102'))?.casPrijezdu).toBe('16:00');

    const store3 = await hostSCasem('120260103');
    const drivNez = await ulozVstupHosta(
      store3,
      tokenPro('120260103'),
      { akce: 'dokoncit', cas: '15:30', zpusob: 'pesky', souhlas: true, jazyk: 'cs' },
      casVPraze(DEN, 15, 10),
    );
    expect(drivNez).toEqual({ ok: false, duvod: 'pozde-zmena' });
    expect((await store3.getRezervace('120260103'))?.casPrijezdu).toBe('16:00');
  });

  it('jiný den, bez uloženého času a po předání se neomezuje', async () => {
    const jinyDen = await hostSCasem('120260104');
    const vcera = await ulozVstupHosta(
      jinyDen,
      tokenPro('120260104'),
      { akce: 'cas', cas: '17:00' },
      casVPraze('2027-03-09', 15, 30),
    );
    expect(vcera.ok).toBe(true);

    const bezCasu = storeTmp();
    await bezCasu.setRezervace('120260105', {
      ...prazdnaRezervace('120260105', '2027-03-01T00:00:00.000Z'),
      apartman: 'V1',
      prijezd: DEN,
      odjezd: '2027-03-12',
      jazyk: 'cs',
      stav: 'odeslano',
    });
    const prvni = await ulozVstupHosta(
      bezCasu,
      tokenPro('120260105'),
      { akce: 'dokoncit', cas: '16:00', zpusob: 'pesky', souhlas: true, jazyk: 'cs' },
      casVPraze(DEN, 15, 30),
    );
    expect(prvni.ok).toBe(true);

    const predano = await hostSCasem('120260106', { predano: '2027-03-10T16:05:00.000Z' });
    const poPredani = await ulozVstupHosta(
      predano,
      tokenPro('120260106'),
      { akce: 'cas', cas: '17:00' },
      casVPraze(DEN, 15, 30),
    );
    expect(poPredani.ok).toBe(true);
  });

  it('žádost o dřívější příjezd se v uzávěrce odmítne', async () => {
    const store = await hostSCasem('120260107');
    const vysledek = await ulozVstupHosta(
      store,
      tokenPro('120260107'),
      { akce: 'okno', casPrijezd: '11:30' },
      casVPraze(DEN, 15, 0),
    );
    expect(vysledek).toEqual({ ok: false, duvod: 'pozde-zmena' });
  });

  it('majitel v přehledu mění čas i po uzávěrce', async () => {
    const store = await hostSCasem('120260108');
    const rec = await store.getRezervace('120260108');
    expect(rec).toBeTruthy();
    expect(zmenaCasuUzavrena(rec!, casVPraze(DEN, 15, 30))).toBe(true);
    const dalsi = zapisMajitele(
      rec!,
      'casPrijezdu',
      { casPrijezdu: '17:00', casZadalHost: false },
      'Čas příjezdu 16:00 → 17:00',
    );
    await store.setRezervace('120260108', dalsi);
    expect((await store.getRezervace('120260108'))?.casPrijezdu).toBe('17:00');
  });
});
