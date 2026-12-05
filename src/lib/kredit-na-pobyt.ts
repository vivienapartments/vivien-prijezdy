/**
 * Uložení kreditu k poptávce. Výpočet a věty jsou v kredit-na-pobyt-text.ts.
 */

import { nactiKlientPodleId, ulozKlientKartu } from './klient-karta';
import { klubZapnut } from './klub-klic';
import { nactiKlubPoptavkaKontext } from './klub-poptavka-kontext';
import { odpocetKreditu, rezervujNaKarte, spotrebujNaKarte, uvolniNaKarte } from './kredit-na-pobyt-text';
import type { PoptavkaZaznam } from './poptavka';
import type { ProcessStore } from './store';

export {
  kUhradePoKreditu,
  maSeOdecistKredit,
  odpocetKreditu,
  rezervujNaKarte,
  spotrebujNaKarte,
  uvolniNaKarte,
  vetaKUhrade,
  vetaKreditPristiPobyt,
  vetaKredituNaCene,
  vetaUplatnenKredit,
} from './kredit-na-pobyt-text';
export type { KreditStav } from './kredit-na-pobyt-text';

function cenaPoSleveZaznamu(z: PoptavkaZaznam): number {
  if (typeof z.cenaSeSlevouKc === 'number' && z.cenaSeSlevouKc > 0) return Math.round(z.cenaSeSlevouKc);
  if (typeof z.cenaKc === 'number' && z.cenaKc > 0) return Math.round(z.cenaKc);
  return 0;
}

export async function rezervujKreditOdesilatele(
  store: ProcessStore,
  z: PoptavkaZaznam,
): Promise<PoptavkaZaznam> {
  if (!klubZapnut()) return z;
  if (z.kreditStav === 'rezervovano' || z.kreditStav === 'spotrebovano') return z;
  const klub = await nactiKlubPoptavkaKontext(store, {
    zdroj: z.zdroj,
    rezervace: z.rezervace,
    email: z.email,
    telefon: z.telefon,
  });
  if (!klub.klientId || klub.kreditKc <= 0) return z;
  const chce = odpocetKreditu(cenaPoSleveZaznamu(z), klub.kreditKc);
  if (chce <= 0) return z;
  const karta = await nactiKlientPodleId(store, klub.klientId);
  if (!karta) return z;
  const vzato = rezervujNaKarte(karta, chce);
  if (vzato <= 0) return z;
  await ulozKlientKartu(store, karta);
  return {
    ...z,
    kreditKc: vzato,
    kreditKlientId: karta.id,
    kreditStav: 'rezervovano',
  };
}

export async function uvolniKreditPoptavky(
  store: ProcessStore,
  z: PoptavkaZaznam,
): Promise<PoptavkaZaznam> {
  if (z.kreditStav !== 'rezervovano' || !(z.kreditKc && z.kreditKc > 0) || !z.kreditKlientId) {
    if (z.kreditStav === 'rezervovano') {
      return { ...z, kreditKc: 0, kreditStav: 'uvolneno' };
    }
    return z;
  }
  const karta = await nactiKlientPodleId(store, z.kreditKlientId);
  if (karta) {
    uvolniNaKarte(karta, z.kreditKc);
    await ulozKlientKartu(store, karta);
  }
  return { ...z, kreditKc: 0, kreditStav: 'uvolneno' };
}

export async function spotrebujKreditPoptavky(
  store: ProcessStore,
  z: PoptavkaZaznam,
): Promise<PoptavkaZaznam> {
  if (z.kreditStav !== 'rezervovano' || !(z.kreditKc && z.kreditKc > 0) || !z.kreditKlientId) {
    return z;
  }
  const karta = await nactiKlientPodleId(store, z.kreditKlientId);
  if (!karta) return z;
  spotrebujNaKarte(karta, z.kreditKc);
  await ulozKlientKartu(store, karta);
  return { ...z, kreditStav: 'spotrebovano' };
}

/** Majitel může částku snížit nebo vynulovat. Výš než cena po slevě to nejde. */
export async function nastavVysiKreditu(
  store: ProcessStore,
  z: PoptavkaZaznam,
  chceKc: number,
  cenaPoSleve: number,
): Promise<PoptavkaZaznam> {
  if (z.kreditStav === 'spotrebovano') return z;
  const strop = cenaPoSleve > 0 ? Math.min(Math.max(0, Math.round(chceKc)), Math.round(cenaPoSleve)) : Math.max(0, Math.round(chceKc));
  const ted = z.kreditStav === 'rezervovano' ? Math.max(0, Math.round(z.kreditKc || 0)) : 0;
  if (!z.kreditKlientId) {
    return { ...z, kreditKc: 0, kreditStav: 'vypnuto' };
  }
  const karta = await nactiKlientPodleId(store, z.kreditKlientId);
  if (!karta) return z;
  let skutecne = ted;
  if (strop < ted) {
    uvolniNaKarte(karta, ted - strop);
    skutecne = strop;
  } else if (strop > ted) {
    const pridano = rezervujNaKarte(karta, strop - ted);
    skutecne = ted + pridano;
  }
  await ulozKlientKartu(store, karta);
  return {
    ...z,
    kreditKc: skutecne,
    kreditKlientId: karta.id,
    kreditStav: skutecne > 0 ? 'rezervovano' : 'vypnuto',
  };
}

/** Zrušená rezervace vrátí rezervovaný kredit na kartu. */
export async function uvolniKreditPodleRezervace(
  store: ProcessStore,
  rezervaceId: string,
  poptavkaId: string | null,
): Promise<void> {
  const seznam = await store.listPoptavky();
  let zmena = false;
  for (let i = 0; i < seznam.length; i += 1) {
    const z = seznam[i];
    if (z.kreditStav !== 'rezervovano') continue;
    const sedi =
      (rezervaceId && z.rezervace === rezervaceId) || (poptavkaId && z.id === poptavkaId);
    if (!sedi) continue;
    seznam[i] = await uvolniKreditPoptavky(store, z);
    zmena = true;
  }
  if (zmena) await store.ulozPoptavky(seznam);
}
