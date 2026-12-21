import { describe, expect, it } from 'vitest';
import { createToken } from './token';
import { FileProcessStore, prazdnaRezervace, type RezervaceRecord } from './store';
import { casPrijezduNeniVolny, casyPrijezduProHosta, skupinyPrijezduProHosta, type HostSlouceni } from './sluceni-casu';
import { ulozVstupHosta } from './vstup-ulozit';
import fs from 'fs';
import os from 'os';
import path from 'path';

const SECRET = 'test-secret-at-least-32-bytes-long!!';
process.env.PRUVODCE_TOKEN_SECRET = SECRET;

function host(cast: Partial<HostSlouceni> & { rezervace: string }): HostSlouceni {
  return {
    apartman: 'V1',
    prijezd: '2027-03-10',
    casPrijezdu: null,
    stav: 'odeslano',
    nedojezdKdy: null,
    predano: null,
    ...cast,
  };
}

function rozsah(od: string, dokud: string): string[] {
  const ven: string[] = [];
  const [h1, m1] = od.split(':').map(Number);
  const [h2, m2] = dokud.split(':').map(Number);
  for (let m = h1 * 60 + m1; m <= h2 * 60 + m2; m += 15) {
    ven.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return ven;
}

describe('slouceni casu prijezdu', () => {
  const ja = host({ rezervace: 'ja' });

  it('bez vybraneho casu necha nabidku jako dnes', () => {
    expect(casyPrijezduProHosta(ja, [ja, host({ rezervace: 'b' })])).toBeNull();
    expect(skupinyPrijezduProHosta(ja, [ja, host({ rezervace: 'b' })])).toBeNull();
  });

  it('od druheho hosta rozdeli doporucene a dalsi casy', () => {
    const skupiny = skupinyPrijezduProHosta(ja, [ja, host({ rezervace: 'a', casPrijezdu: '17:00' })]);
    expect(skupiny?.doporucene).toEqual(['16:45', '17:00', '17:15']);
    expect(skupiny?.dalsi).toEqual([...rozsah('14:00', '15:15'), ...rozsah('18:45', '20:00')]);
  });

  it('vybrano 17:00 a 19:00 schova mrtve zony a necha poradi od 14:00', () => {
    const nabidka = casyPrijezduProHosta(ja, [
      ja,
      host({ rezervace: 'a', casPrijezdu: '17:00' }),
      host({ rezervace: 'b', apartman: 'V2', casPrijezdu: '19:00' }),
    ]);
    expect(nabidka).toEqual([
      ...rozsah('14:00', '15:15'),
      '16:45',
      '17:00',
      '17:15',
      '18:45',
      '19:00',
      '19:15',
    ]);
    for (const cas of [...rozsah('15:30', '16:30'), ...rozsah('17:30', '18:30'), ...rozsah('19:30', '20:00')]) {
      expect(nabidka).not.toContain(cas);
    }
  });

  it('cas v okne nevytvori novou zonu', () => {
    const nabidka = casyPrijezduProHosta(ja, [
      ja,
      host({ rezervace: 'a', casPrijezdu: '17:00' }),
      host({ rezervace: 'b', casPrijezdu: '17:15' }),
    ]);
    expect(nabidka).toContain('16:45');
    expect(nabidka).toContain('17:00');
    expect(nabidka).toContain('17:15');
    expect(nabidka?.[0]).toBe('14:00');
    expect(nabidka).toContain('18:45');
    expect(nabidka).not.toContain('17:30');
  });

  it('V6 se nepocita s Nadrazni', () => {
    const v6 = host({ rezervace: 'v6', apartman: 'V6' });
    expect(
      casyPrijezduProHosta(v6, [v6, host({ rezervace: 'v1', casPrijezdu: '17:00' })]),
    ).toBeNull();
    expect(
      casyPrijezduProHosta(ja, [ja, host({ rezervace: 'v6', apartman: 'V6', casPrijezdu: '17:00' })]),
    ).toBeNull();
  });

  it('zrusene, nedojezd a predane se nepocitaji', () => {
    expect(
      casyPrijezduProHosta(ja, [
        ja,
        host({ rezervace: 'z', casPrijezdu: '17:00', stav: 'zruseno' }),
        host({ rezervace: 'n', casPrijezdu: '17:00', nedojezdKdy: '2027-03-10T12:00:00.000Z' }),
        host({ rezervace: 'p', casPrijezdu: '17:00', predano: '2027-03-10T15:00:00.000Z' }),
      ]),
    ).toBeNull();
  });

  it('rucni cas majitele se pocita', () => {
    const nabidka = casyPrijezduProHosta(ja, [ja, host({ rezervace: 'r', casPrijezdu: '17:00' })]);
    expect(nabidka).toEqual([
      ...rozsah('14:00', '15:15'),
      '16:45',
      '17:00',
      '17:15',
      ...rozsah('18:45', '20:00'),
    ]);
  });

  it('vlastni ulozeny cas zustane ve vyberu', () => {
    const sam = host({ rezervace: 'ja', casPrijezdu: '16:00' });
    const nabidka = casyPrijezduProHosta(sam, [sam, host({ rezervace: 'a', casPrijezdu: '17:00' })]);
    expect(nabidka).toContain('16:00');
    expect(nabidka).toEqual([...(nabidka || [])].sort());
  });

  it('soubeh odmitne cas v mrtve zone a pusti dalsi i 20:30', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sluceni-'));
    const store = new FileProcessStore(path.join(dir, 'store.json'));
    const zaklad = (id: string, cast: Partial<RezervaceRecord>): RezervaceRecord => ({
      ...prazdnaRezervace(id, '2027-03-01T00:00:00.000Z'),
      apartman: 'V1',
      prijezd: '2027-03-10',
      odjezd: '2027-03-12',
      jazyk: 'cs',
      stav: 'odeslano',
      ...cast,
    });
    await store.setRezervace('a', zaklad('a', { casPrijezdu: '17:00' }));
    await store.setRezervace('ja', zaklad('ja', { apartman: 'V2' }));
    const token = createToken({ r: 'ja', a: 'V2', p: '2027-03-10', d: '2027-03-12', l: 'cs' }, SECRET);
    const spatne = await ulozVstupHosta(store, token, {
      akce: 'dokoncit',
      cas: '16:00',
      zpusob: 'pesky',
      souhlas: true,
    });
    expect(spatne).toMatchObject({ ok: false, duvod: 'cas-neni-volny' });
    const dobre = await ulozVstupHosta(store, token, {
      akce: 'dokoncit',
      cas: '17:15',
      zpusob: 'pesky',
      souhlas: true,
    });
    expect(dobre.ok).toBe(true);
    await store.setRezervace('ja', zaklad('ja', { apartman: 'V2', casPrijezdu: null }));
    const pozde = await ulozVstupHosta(store, token, {
      akce: 'dokoncit',
      cas: '20:30',
      zpusob: 'pesky',
      souhlas: true,
    });
    expect(pozde.ok).toBe(true);
    expect(casPrijezduNeniVolny(host({ rezervace: 'ja', apartman: 'V2' }), [host({ rezervace: 'a', casPrijezdu: '17:00' })], '16:00')).toBe(true);
  });
});
