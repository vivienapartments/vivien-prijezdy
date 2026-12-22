import {
  hranicePozdnihoOdjezdu,
  jeCasDrive,
  jeCasPozde,
  minutyCasu,
  poZmeneCasuOdjezdu,
  poZmeneCasuPrijezdu,
  zadostOdjezdu,
  zadostPrijezdu,
  zrusitZadost,
} from './okno-pobytu';
import { jeCasOdjezduPovoleny, textHostUlozil, zobrazCas } from './odjezd';
import { odlozitPushCasuOdjezdu, polePoCasuOdjezdu, zpravaPrijatiOdjezdu } from './odjezd-potvrzeni';
import { verzeAktualni } from './pravidla-verze';
import { popisekCasu } from './priplatek-prijezd';
import { maRucni } from './rucni-pole';
import type { ProcessStore, RezervaceRecord } from './store';
import { textTelefonu } from './telefon';
import { denPlatnostiPruvodce, isDepartureExpired, parseSignedToken } from './token';
import { zmenaCasuUzavrena } from './zmena-casu';
import { GUIDE_LANGS } from './types';
import { odkazKarty, type UkolUpozorneni } from './prehled-odkaz';
import { popisHosta, poznamenejUpozorneni, upozorniMajitele, type TelegramDruh } from './upozorneni';
import {
  jeCasHosta,
  normalizujSpz,
  smiUlozit,
  telefonProBranu,
  urovenZRezervace,
  type VysledekUlozeni,
} from './vstup-pruvodce';
import {
  jeCasJenIndividualni,
  podaniZadostiPozdni,
  vyzadujeZadostPozdni,
  zrusZadostPozdniPriBezplatnem,
} from './zadost-pozni-prijezd';

function jazykSouhlasu(raw: string | undefined): string {
  return raw && (GUIDE_LANGS as readonly string[]).includes(raw) ? raw : 'cs';
}

/** Zaškrtnutí se uloží jen když přijde. Stejná verze si nechá původní čas. */
function doplnSouhlas(
  rec: RezervaceRecord,
  souhlas: boolean | undefined,
  jazyk: string | undefined,
): { patch: Partial<RezervaceRecord>; veta: string | null } {
  if (typeof souhlas !== 'boolean') return { patch: {}, veta: null };
  if (souhlas) {
    const verze = verzeAktualni();
    if (rec.souhlasPravidel?.verze === verze) return { patch: {}, veta: null };
    return {
      patch: { souhlasPravidel: { kdy: new Date().toISOString(), jazyk: jazykSouhlasu(jazyk), verze } },
      veta: 'Host souhlasí s pravidly příjezdu',
    };
  }
  if (!rec.souhlasPravidel) return { patch: {}, veta: null };
  return { patch: { souhlasPravidel: null }, veta: 'Host zrušil souhlas s pravidly' };
}

function poznamenej(rec: RezervaceRecord, co: string, patch: Partial<RezervaceRecord>): RezervaceRecord {
  const cas = new Date().toISOString();
  const znacky = [...(rec.hostUlozeni || []), cas].slice(-20);
  return {
    ...rec,
    ...patch,
    hostUlozeni: znacky,
    posledniPokus: cas,
    historie: [...rec.historie, { cas, co }].slice(-40),
  };
}

function ukolZTelegram(telegram?: TelegramDruh | null): UkolUpozorneni | null {
  if (telegram === 'brana') return 'brana';
  if (telegram === 'cas-prijezdu') return 'potvrzeni';
  if (telegram === 'cas-odjezdu') return 'odjezd';
  if (telegram === 'doklady') return 'doklady';
  return null;
}

async function ohlas(
  store: ProcessStore,
  id: string,
  text: string,
  telegram?: TelegramDruh | null,
): Promise<void> {
  try {
    const jak = await upozorniMajitele(store, text, odkazKarty(id, ukolZTelegram(telegram)), telegram ? { telegram } : undefined);
    await poznamenejUpozorneni(store, id, jak);
  } catch {
    /* upozornění nesmí shodit uložení hosta */
  }
}

export async function ulozVstupHosta(
  store: ProcessStore,
  token: string,
  telo: {
    akce?: string;
    cas?: string;
    zpusob?: string;
    telefon?: string;
    spz?: string;
    pujcene?: boolean;
    souhlas?: boolean;
    jazyk?: string;
    casPrijezd?: string;
    casOdjezd?: string;
    zrusit?: string;
    od?: string;
    kanal?: string;
  },
  now = new Date(),
): Promise<VysledekUlozeni> {
  let overeni;
  try {
    overeni = parseSignedToken(token);
  } catch {
    return { ok: false, duvod: 'token' };
  }
  if (!overeni.ok) return { ok: false, duvod: 'token' };
  const id = overeni.payload.r;
  const rec = await store.getRezervace(id);
  if (
    isDepartureExpired(denPlatnostiPruvodce(overeni.payload.d, rec?.odjezd))
  ) {
    return { ok: false, duvod: 'token' };
  }
  if (!rec || rec.stav === 'zruseno' || rec.nedojezdKdy) return { ok: false, duvod: 'chybi' };
  if (!smiUlozit(rec.hostUlozeni || [])) return { ok: false, duvod: 'limit' };

  const spalit = async () => {
    const cas = new Date().toISOString();
    await store.setRezervace(id, {
      ...rec,
      hostUlozeni: [...(rec.hostUlozeni || []), cas].slice(-20),
      posledniPokus: cas,
    });
  };

  const vsechny = async () => (await store.listRezervace()).map((e) => e.record);
  const zmenaUzavrena = () =>
    zmenaCasuUzavrena({ prijezd: rec.prijezd, casPrijezdu: rec.casPrijezdu, predano: rec.predano }, now);

  const odmitniPozdniOdjezd = async (cas: string) => {
    await spalit();
    const nejpozdeji = hranicePozdnihoOdjezdu(rec, await vsechny());
    const minCas = minutyCasu(cas);
    const minMax = minutyCasu(nejpozdeji);
    if (minCas != null && minMax != null && minCas > minMax) {
      return { ok: false as const, duvod: 'dalsi-host' as const, nejpozdeji };
    }
    return { ok: false as const, duvod: 'cas' as const };
  };

  /** Host si zvolil jazyk (když jsme ho nevěděli). */
  if (telo.akce === 'jazyk') {
    const jazyk = (telo.jazyk || '').trim();
    if (!GUIDE_LANGS.includes(jazyk as (typeof GUIDE_LANGS)[number])) {
      return { ok: false, duvod: 'cas' };
    }
    if (rec.jazyk === jazyk) {
      return { ok: true, uroven: urovenZRezervace(rec) };
    }
    const casUlozeni = new Date().toISOString();
    const zapis: RezervaceRecord = {
      ...rec,
      jazyk: jazyk as RezervaceRecord['jazyk'],
      hostUlozeni: [...(rec.hostUlozeni || []), casUlozeni].slice(-20),
    };
    await store.setRezervace(id, zapis);
    return { ok: true, uroven: urovenZRezervace(zapis) };
  }

  if (telo.akce === 'okno') {
    const vse = await vsechny();
    let pracovni = rec;
    if ((telo.casPrijezd || telo.zrusit === 'prijezd' || telo.zrusit === 'oboji') && zmenaUzavrena()) {
      await spalit();
      return { ok: false, duvod: 'pozde-zmena' };
    }
    const pushe: string[] = [];
    if (telo.zrusit === 'prijezd' || telo.zrusit === 'oboji') pracovni = zrusitZadost(pracovni, 'prijezd', now) || pracovni;
    if (telo.zrusit === 'odjezd' || telo.zrusit === 'oboji') pracovni = zrusitZadost(pracovni, 'odjezd', now) || pracovni;
    const odkud = telo.od === 'pripraveno' ? 'pripraveno' : 'pruvodce';
    if (telo.casPrijezd) {
      const v = zadostPrijezdu(pracovni, vse, telo.casPrijezd, odkud, now);
      if (!v) {
        await spalit();
        return { ok: false, duvod: 'cas' };
      }
      if (!v.bezeZmeny) {
        pracovni = v.rec;
        if (v.push) pushe.push(v.push);
      }
    }
    if (telo.casOdjezd) {
      const v = zadostOdjezdu(pracovni, vse, telo.casOdjezd, 'pruvodce', now);
      if (!v) return odmitniPozdniOdjezd(telo.casOdjezd);
      if (!v.bezeZmeny) {
        pracovni = v.rec;
        if (v.push) pushe.push(v.push);
      }
    }
    if (pracovni === rec && !pushe.length) {
      return { ok: true, uroven: urovenZRezervace(rec) };
    }
    const casUlozeni = now.toISOString();
    const zapis = { ...pracovni, hostUlozeni: [...(rec.hostUlozeni || []), casUlozeni].slice(-20) };
    await store.setRezervace(id, zapis);
    for (const text of pushe) await ohlas(store, id, text, 'zadost');
    return { ok: true, uroven: urovenZRezervace(zapis) };
  }

  if (telo.akce === 'odjezd') {
    const cas = (telo.cas || '').trim();
    if (jeCasPozde(cas)) {
      const kanalRaw = typeof telo.kanal === 'string' ? telo.kanal : null;
      const kanal =
        kanalRaw === 'whatsapp' || kanalRaw === 'pruvodce' || kanalRaw === 'sms' ? kanalRaw : null;
      if (!kanal) {
        await spalit();
        return { ok: false, duvod: 'kanal' };
      }
      const v = zadostOdjezdu(rec, await vsechny(), cas, 'pruvodce', now, kanal);
      if (!v) return odmitniPozdniOdjezd(cas);
      if (v.bezeZmeny) {
        return { ok: true, cas: rec.zadostOdjezd?.cas || cas, uroven: urovenZRezervace(rec) };
      }
      const casUlozeni = new Date().toISOString();
      const zapis = { ...v.rec, hostUlozeni: [...(rec.hostUlozeni || []), casUlozeni].slice(-20) };
      await store.setRezervace(id, zapis);
      if (v.push) await ohlas(store, id, v.push, 'cas-odjezdu');
      return {
        ok: true,
        cas: v.rec.zadostOdjezd?.cas || cas,
        uroven: urovenZRezervace(zapis),
        zadostCeka: true,
        kanal,
      };
    }
    if (!jeCasOdjezduPovoleny(cas)) {
      await spalit();
      return { ok: false, duvod: 'cas' };
    }
    // Stejný čas znovu: žádné další upozornění ani historie.
    if (rec.casOdjezdu === cas && !maRucni(rec, 'casOdjezdu')) {
      return { ok: true, cas, uroven: urovenZRezervace(rec) };
    }
    if (maRucni(rec, 'casOdjezdu') && rec.casOdjezdu && rec.casOdjezdu !== cas) {
      const zapis = poznamenej(rec, 'Host zadal jiný odjezd, ruční čas zůstal', {});
      await store.setRezervace(id, zapis);
      await ohlas(store, id, `${popisHosta(rec)} napsal odjezd ${zobrazCas(cas)}, váš čas zůstává`, 'cas-odjezdu');
      return { ok: true, cas: rec.casOdjezdu, uroven: urovenZRezervace(rec) };
    }
    // Ruční čas už je stejný jako hostův pokus: nic neposílat.
    if (maRucni(rec, 'casOdjezdu') && rec.casOdjezdu === cas) {
      return { ok: true, cas: rec.casOdjezdu, uroven: urovenZRezervace(rec) };
    }
    const bylo = rec.casOdjezdu ? zobrazCas(rec.casOdjezdu) : 'žádný';
    const nove = zobrazCas(cas);
    const ted = now;
    const uprava = poZmeneCasuOdjezdu(rec, cas, ted);
    const pushText = uprava?.push || textHostUlozil(rec, cas);
    const odlozit = !uprava?.push && odlozitPushCasuOdjezdu({ odjezd: rec.odjezd, casOdjezdu: cas }, ted);
    const zapis = poznamenej(rec, uprava?.historie || `Čas odjezdu ${bylo} → ${nove}`, {
      casOdjezdu: cas,
      casOdjezduZadalHost: true,
      ...(uprava?.patch || { zadostOdjezd: null }),
      ...polePoCasuOdjezdu(cas, rec.casOdjezdu, ted),
      casOdjezduPushCeka: odlozit ? pushText : null,
    });
    await store.setRezervace(id, zapis);
    if (!odlozit) {
      if (uprava?.push) await ohlas(store, id, uprava.push, 'cas-odjezdu');
      else await ohlas(store, id, pushText, 'cas-odjezdu');
    }
    return {
      ok: true,
      cas,
      uroven: urovenZRezervace(zapis),
      zpravaOdjezdu: {
        ...zpravaPrijatiOdjezdu(nove, ted, true, rec.jazyk),
        id: 'odjezd-prijati' as const,
        nova: true as const,
      },
    };
  }

  if (telo.akce === 'dokoncit') {
    const cas = (telo.cas || '').trim();
    if (!jeCasHosta(cas)) {
      await spalit();
      return { ok: false, duvod: 'cas' };
    }
    if (rec.casPrijezdu && rec.casPrijezdu !== cas && zmenaUzavrena()) {
      await spalit();
      return { ok: false, duvod: 'pozde-zmena' };
    }
    const { casPrijezduNeniVolny, casyPrijezduProHosta, hostSlouceniZ, skupinyPrijezduProHosta } = await import('./sluceni-casu');
    const vsichniSlouceni = (await vsechny()).map(hostSlouceniZ);
    if (casPrijezduNeniVolny(hostSlouceniZ(rec), vsichniSlouceni, cas)) {
      return {
        ok: false,
        duvod: 'cas-neni-volny',
        casyPrijezdu: casyPrijezduProHosta(hostSlouceniZ(rec), vsichniSlouceni),
        skupinyCasu: skupinyPrijezduProHosta(hostSlouceniZ(rec), vsichniSlouceni),
      };
    }
    const zpusob = telo.zpusob === 'auto' || telo.zpusob === 'pesky' ? telo.zpusob : null;
    if (!zpusob) {
      await spalit();
      return { ok: false, duvod: 'zpusob' };
    }
    if (telo.souhlas !== true) {
      await spalit();
      return { ok: false, duvod: 'souhlas' };
    }
    let telefonBrana: string | null = null;
    let telefonHosta: string | null = null;
    let spz: string | null = null;
    let pujcene = false;
    if (zpusob === 'auto' && rec.apartman !== 'V6') {
      const tel = telefonProBranu(telo.telefon || '');
      if (!tel.ok) {
        await spalit();
        return { ok: false, duvod: 'telefon' };
      }
      pujcene = Boolean(telo.pujcene);
      if (!pujcene) {
        const v = normalizujSpz(telo.spz || '');
        if (!v.ok) {
          await spalit();
          return { ok: false, duvod: 'spz' };
        }
        spz = v.spz;
      }
      telefonHosta = tel.ulozeny;
      telefonBrana = maRucni(rec, 'telefonBrana') ? rec.telefonBrana : tel.ulozeny;
    }
    const navrhBrany =
      maRucni(rec, 'telefonBrana') && telefonHosta && telefonHosta !== rec.telefonBrana
        ? [
            ...(rec.navrhy || []).filter((n) => n.pole !== 'telefonBrana'),
            { pole: 'telefonBrana' as const, od: 'host' as const, hodnota: telefonHosta },
          ]
        : null;
    if (jeCasJenIndividualni(cas)) {
      await spalit();
      return { ok: false, duvod: 'cas' };
    }
    if (jeCasDrive(cas)) {
      const v = zadostPrijezdu(rec, await vsechny(), cas, 'pruvodce', now);
      if (!v) {
        await spalit();
        return { ok: false, duvod: 'cas' };
      }
      const souhlas = doplnSouhlas(v.rec, true, telo.jazyk);
      const casUlozeni = new Date().toISOString();
      const zapis = {
        ...v.rec,
        ...souhlas.patch,
        navrhy: navrhBrany || rec.navrhy,
        zpusobPrijezdu: zpusob as 'auto' | 'pesky' | null,
        telefonBrana,
        spz,
        spzPujcene: pujcene,
        zadostPozdniPrijezd: null,
        hostUlozeni: [...(rec.hostUlozeni || []), casUlozeni].slice(-20),
        historie: souhlas.veta ? [...v.rec.historie, { cas: casUlozeni, co: souhlas.veta }].slice(-40) : v.rec.historie,
      };
      await store.setRezervace(id, zapis);
      if (!v.bezeZmeny && v.push) await ohlas(store, id, v.push, 'zadost');
      // Hostovi v průvodci ukazujeme čas z žádosti, dokud čeká na schválení.
      return {
        ok: true,
        cas: zapis.zadostPrijezd?.cas || zapis.casPrijezdu || undefined,
        uroven: urovenZRezervace(zapis),
      };
    }
    const novy = popisekCasu(cas);
    const souhlas = doplnSouhlas(rec, true, telo.jazyk);
    const rucniCas = maRucni(rec, 'casPrijezdu') && rec.casPrijezdu !== cas;
    const navrhy = rucniCas
      ? [...(rec.navrhy || []).filter((n) => n.pole !== 'casPrijezdu'), { pole: 'casPrijezdu' as const, od: 'host' as const, hodnota: cas }]
      : (rec.navrhy || []).filter((n) => n.pole !== 'casPrijezdu');
    if (navrhBrany) telefonBrana = rec.telefonBrana;
    const zmenaTelefonu = Boolean(rec.telefonBrana && telefonBrana && rec.telefonBrana !== telefonBrana);
    const uprava = rucniCas ? null : poZmeneCasuPrijezdu(rec, cas, now);
    /** Pozdní příjezd žádáme i při ručním čase majitele (žádost čeká, ruční čas držíme). */
    const pozdni = vyzadujeZadostPozdni(cas) ? podaniZadostiPozdni(rec, cas) : null;
    const bezplatny = !pozdni ? zrusZadostPozdniPriBezplatnem(rec, cas) : null;
    const pozniPatch = pozdni?.patch
      ? rucniCas
        ? { ...pozdni.patch, casPrijezdu: rec.casPrijezdu, casZadalHost: rec.casZadalHost }
        : pozdni.patch
      : null;
    const zapis = poznamenej(
      rec,
      rucniCas && !pozdni
        ? 'Host zadal jiný čas, ruční čas zůstal'
        : pozdni?.historie || uprava?.historie || `Příjezd ${popisekCasu(rec.casPrijezdu || 'žádný')} → ${novy}`,
      {
        casPrijezdu: rucniCas ? rec.casPrijezdu : pozniPatch?.casPrijezdu ?? cas,
        casZadalHost: rucniCas ? rec.casZadalHost : true,
        zpusobPrijezdu: zpusob,
        telefonBrana,
        spz,
        spzPujcene: pujcene,
        branaRegistrovano: zmenaTelefonu ? null : rec.branaRegistrovano,
        zpravaBranaOdeslana: zmenaTelefonu ? null : rec.zpravaBranaOdeslana,
        zpravaBranaPrectena: zmenaTelefonu ? null : rec.zpravaBranaPrectena,
        ...(uprava?.patch || { zadostPrijezd: null }),
        ...(pozniPatch || bezplatny || {}),
        navrhy: navrhBrany
          ? [...navrhy.filter((n) => n.pole !== 'telefonBrana'), ...navrhBrany.filter((n) => n.pole === 'telefonBrana')]
          : navrhy,
        ...souhlas.patch,
      },
    );
    if (souhlas.veta) zapis.historie = [...zapis.historie, { cas: zapis.posledniPokus, co: souhlas.veta }].slice(-40);
    await store.setRezervace(id, zapis);
    {
      const dilky: string[] = [];
      let telegram: TelegramDruh = 'cas-prijezdu';
      if (pozdni?.push) {
        dilky.push(pozdni.push.replace(/^[^:]+:\s*/, ''));
        telegram = 'zadost';
        if (rucniCas) dilky.push('váš ruční čas zatím zůstává');
      } else if (rucniCas) dilky.push(`host napsal ${novy}, váš čas zůstává`);
      else if (uprava?.push) {
        const host = popisHosta(rec);
        dilky.push(uprava.push.startsWith(host) ? uprava.push.slice(host.length).replace(/^:\s*/, '') : uprava.push);
        telegram = 'zadost';
      } else if ((rec.casPrijezdu || '') !== cas) dilky.push(`příjezd kolem ${novy}`);
      if (telefonBrana && telefonBrana !== rec.telefonBrana) {
        dilky.push(`zaregistrujte v bráně ${textTelefonu(telefonBrana)}`);
        telegram = 'brana';
      }
      /** SPZ se do Telegramu / push neposílá (zbytečné). Zůstane na kartě. */
      if (dilky.length) await ohlas(store, id, `${popisHosta(rec)}: ${dilky.join(' · ')}`, telegram);
    }
    return { ok: true, uroven: urovenZRezervace(await store.getRezervace(id)) };
  }

  if (telo.akce === 'cas') {
    const cas = (telo.cas || '').trim();
    if (!jeCasHosta(cas)) {
      await spalit();
      return { ok: false, duvod: 'cas' };
    }
    if (rec.casPrijezdu && rec.casPrijezdu !== cas && zmenaUzavrena()) {
      await spalit();
      return { ok: false, duvod: 'pozde-zmena' };
    }
    const { casPrijezduNeniVolny, casyPrijezduProHosta, hostSlouceniZ, skupinyPrijezduProHosta } = await import('./sluceni-casu');
    const vsichniSlouceni = (await vsechny()).map(hostSlouceniZ);
    if (casPrijezduNeniVolny(hostSlouceniZ(rec), vsichniSlouceni, cas)) {
      return {
        ok: false,
        duvod: 'cas-neni-volny',
        casyPrijezdu: casyPrijezduProHosta(hostSlouceniZ(rec), vsichniSlouceni),
        skupinyCasu: skupinyPrijezduProHosta(hostSlouceniZ(rec), vsichniSlouceni),
      };
    }
    const stary = rec.casPrijezdu || 'žádný';
    const novy = popisekCasu(cas);
    const bylo = popisekCasu(stary);
    const souhlas = doplnSouhlas(rec, telo.souhlas, telo.jazyk);
    if (maRucni(rec, 'casPrijezdu') && rec.casPrijezdu !== cas) {
      const navrhy = [
        ...(rec.navrhy || []).filter((n) => n.pole !== 'casPrijezdu'),
        { pole: 'casPrijezdu' as const, od: 'host' as const, hodnota: cas },
      ];
      const zapis = poznamenej(rec, 'Host zadal jiný čas, ruční čas zůstal', { navrhy, ...souhlas.patch });
      if (souhlas.veta) zapis.historie = [...zapis.historie, { cas: zapis.posledniPokus, co: souhlas.veta }].slice(-40);
      await store.setRezervace(id, zapis);
      await ohlas(store, id, `${popisHosta(rec)}: host napsal ${novy}, váš čas zůstává`, 'cas-prijezdu');
      return { ok: true, uroven: urovenZRezervace(rec) };
    }
    const upravaCas = poZmeneCasuPrijezdu(rec, cas, now);
    const zapis = poznamenej(
      rec,
      upravaCas?.historie || `Čas příjezdu ${bylo} → ${novy}`,
      {
        casPrijezdu: cas,
        casZadalHost: true,
        ...(upravaCas?.patch || (!jeCasDrive(cas) ? { zadostPrijezd: null } : {})),
        ...souhlas.patch,
      },
    );
    if (souhlas.veta) zapis.historie = [...zapis.historie, { cas: zapis.posledniPokus, co: souhlas.veta }].slice(-40);
    await store.setRezervace(id, zapis);
    if (upravaCas?.push) await ohlas(store, id, upravaCas.push, 'zadost');
    else await ohlas(store, id, `${popisHosta(rec)}: příjezd kolem ${novy}`, 'cas-prijezdu');
    return { ok: true, uroven: urovenZRezervace({ ...rec, casPrijezdu: cas, casZadalHost: true }) };
  }

  if (telo.akce === 'souhlas') {
    const souhlas = doplnSouhlas(rec, telo.souhlas, telo.jazyk);
    if (!souhlas.veta) return { ok: true, uroven: urovenZRezervace(rec) };
    await store.setRezervace(id, poznamenej(rec, souhlas.veta, souhlas.patch));
    return { ok: true, uroven: urovenZRezervace(rec) };
  }

  if (telo.akce === 'prijezd') {
    const zpusob = telo.zpusob === 'auto' || telo.zpusob === 'pesky' ? telo.zpusob : null;
    if (!zpusob) return { ok: false, duvod: 'zpusob' };
    if (zpusob === 'pesky') {
      await store.setRezervace(
        id,
        poznamenej(rec, 'Host přijede pěšky', {
          zpusobPrijezdu: 'pesky',
          telefonBrana: null,
          spz: null,
          spzPujcene: false,
          branaRegistrovano: null,
          zpravaBranaOdeslana: null,
          zpravaBranaPrectena: null,
        }),
      );
      return { ok: true, uroven: urovenZRezervace({ ...rec, zpusobPrijezdu: 'pesky' }) };
    }
    const tel = telefonProBranu(telo.telefon || '');
    if (!tel.ok) {
      await spalit();
      return { ok: false, duvod: 'telefon' };
    }
    const pujcene = Boolean(telo.pujcene);
    let spz: string | null = null;
    if (!pujcene) {
      const v = normalizujSpz(telo.spz || '');
      if (!v.ok) {
        await spalit();
        return { ok: false, duvod: 'spz' };
      }
      spz = v.spz;
    }
    const rucniBrana = maRucni(rec, 'telefonBrana');
    const navrhJine =
      rucniBrana && tel.ulozeny !== rec.telefonBrana
        ? [
            ...(rec.navrhy || []).filter((n) => n.pole !== 'telefonBrana'),
            { pole: 'telefonBrana' as const, od: 'host' as const, hodnota: tel.ulozeny },
          ]
        : rec.navrhy;
    const telefonZapis = rucniBrana ? rec.telefonBrana : tel.ulozeny;
    const zmenaTelefonu = Boolean(rec.telefonBrana && rec.telefonBrana !== telefonZapis);
    const novyTelefon = !rucniBrana && (!rec.telefonBrana || zmenaTelefonu);
    await store.setRezervace(
      id,
      poznamenej(rec, zmenaTelefonu ? 'Host změnil telefon pro bránu' : 'Host doplnil údaje k bráně', {
        zpusobPrijezdu: 'auto',
        telefonBrana: telefonZapis,
        spz,
        spzPujcene: pujcene,
        navrhy: navrhJine,
        branaRegistrovano: zmenaTelefonu ? null : rec.branaRegistrovano,
        zpravaBranaOdeslana: zmenaTelefonu ? null : rec.zpravaBranaOdeslana,
        zpravaBranaPrectena: zmenaTelefonu ? null : rec.zpravaBranaPrectena,
      }),
    );
    /** Jen telefon k bráně. Samotná SPZ se nehlásí. */
    if (novyTelefon) {
      await ohlas(
        store,
        id,
        `${popisHosta(rec)}: zaregistrujte v bráně ${textTelefonu(tel.ulozeny)}`,
        'brana',
      );
    }
    return {
      ok: true,
      uroven: urovenZRezervace({
        ...rec,
        zpusobPrijezdu: 'auto',
        telefonBrana: telefonZapis,
        spz,
        spzPujcene: pujcene,
      }),
    };
  }

  return { ok: false, duvod: 'zpusob' };
}
