import nodemailer from 'nodemailer';
import { druhZeSubjectu, jeInterniPredmet, parsujInterni, puvodInterniOk, vetaChybi, type InterniUdaje } from './bh-interni';
import { parseBounce, stejneMessageId } from './bounce';
import { duvod, jeBlokujici, jeVyhrada, problemEmailu, type Duvod } from './chyby';
import { nightsBetween } from './dates';
import { jazykZPredvolby, normalizujTelefon } from './telefon';
import { hlavickaMaAdresu, jeMailMajitele, overTypPrimaOdesilatel, verifyEmailOrigin } from './email-origin';
import { SCHRANKA_PLNY_BEH_MIN, SCHRANKA_SPAM_MIN } from './constants';
import {
  fetchInboxMailsOdUid,
  fetchRecentInboxMails,
  nactiMetaSchranky,
  type InboxMail,
  type SchrankaMeta,
} from './inbox-mail';
import { jeZdrojBooking, poplatekProRezervaci } from './poplatek';
import { rozhodniZdroj, zdrojZEmailu } from './zdroj-rezervace';
import {
  cisloZeSubjectu,
  jeCisloRezervaceBh,
  jePotvrzeniPredmet,
  jeSpatneJmenoPotvrzeni,
  cisloZVyzvy,
  jeVyzvaCheckinu,
  odkazCheckinuZVyzvy,
  parsujPotvrzeni,
} from './potvrzeni-rezervace';
import { posliPruvodce } from './posli-pruvodce';
import { upozorniPoOdeslaniPruvodce } from './pruvodce-wa';
import { maRucni, vynechRucni } from './rucni-pole';
import { poNoveRezervaci, stornujOsobniDoporuceniRezervace } from './doporuceni';
import { stornujDoporuceniNavazanaNaRezervaci } from './doporucitel-karta';
import { poPosunuTerminu } from './okno-pobytu';
import { doplnRezervaci, type DoplnekRezervace } from './rezervace-rucne';
import { doplnUdajeZMinulehoPobytu } from './staly-host';
import { doplnKontaktZPoptavky } from './kontakt-z-poptavky';
import {
  createProcessStore,
  prazdnaRezervace,
  type ProcessStore,
  type RezervaceRecord,
  type RezervaceStav,
  type SchrankaStav,
} from './store';
import { isDepartureExpired } from './token';
import { upozorniMajitele } from './upozorneni';
import { upozorniNovouRezervaciV6 } from './v6-nova-rezervace';
import { inspectVivienMail, type MailInspection } from './vivien-data';

async function zkusDoporuceniPoNove(store: ProcessStore, prev: RezervaceRecord | null, id: string): Promise<void> {
  try {
    const rec = await store.getRezervace(id);
    if (!rec) return;
    await upozorniNovouRezervaciV6(store, prev, rec);
    if (prev) return;
    const { telegram } = await poNoveRezervaci(store, rec);
    if (telegram) await upozorniMajitele(store, telegram, '/prehled', { telegram: 'zadost' });
  } catch (err) {
    console.error('doporuceni: sparovani', err instanceof Error ? err.message : err);
  }
}

/**
 * Karta VIVIEN Klubu hned při vzniku / doplnění rezervace (všechny zdroje).
 * Tiše: nic hostovi neposílá. Jen založí nebo propojí existující kartu.
 */
async function zkusKlientKartuPoRezervaci(store: ProcessStore, id: string): Promise<void> {
  try {
    const { zajistiKartuPoNoveRezervaci } = await import('./klub-utrata');
    const rec = await store.getRezervace(id);
    if (!rec) return;
    await zajistiKartuPoNoveRezervaci(store, rec);
  } catch (err) {
    console.error('klub: karta po rezervaci', err instanceof Error ? err.message : err);
  }
}

/** Jednou načtený seznam. Při zápisu doplní prázdná pole z pevné shody stálého hosta. */
function storeSDoplnenim(store: ProcessStore, cache: RezervaceRecord[]): ProcessStore {
  return new Proxy(store, {
    get(target, prop, receiver) {
      if (prop === 'setRezervace') {
        return async (id: string, rec: RezervaceRecord) => {
          const cas = rec.posledniPokus || new Date().toISOString();
          const hotovo = doplnUdajeZMinulehoPobytu(rec, cache, cas);
          await target.setRezervace(id, hotovo);
          const i = cache.findIndex((r) => r.rezervace === id);
          if (i >= 0) cache[i] = hotovo;
          else cache.push(hotovo);
        };
      }
      const v = Reflect.get(target, prop, receiver);
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
}

export type ProcessItem = {
  rezervace?: string;
  status: string;
  reason?: string;
};

export type ProcessSummary = {
  scanned: number;
  sent: number;
  skipped: number;
  rejected: number;
  duplicate: number;
  errors: number;
  items: ProcessItem[];
};

/** Co udělat se schránkou. Jen pro logiku běhu, bez IMAP. */
export type DruhBehuSchranky = 'plny' | 'rychly';

export function rozhodniBehSchranky(
  stav: SchrankaStav | null,
  meta: SchrankaMeta,
  now = new Date(),
): DruhBehuSchranky {
  if (!stav) return 'plny';
  if (stav.uidValidity !== meta.uidValidity) return 'plny';
  if (!stav.plnyBehKdy) return 'plny';
  const plnyMs = Date.parse(stav.plnyBehKdy);
  if (!Number.isFinite(plnyMs) || now.getTime() - plnyMs >= SCHRANKA_PLNY_BEH_MIN * 60 * 1000) {
    return 'plny';
  }
  return 'rychly';
}

export function jeCasNaSpam(stav: SchrankaStav | null, now = new Date()): boolean {
  if (!stav?.spamKdy) return true;
  const t = Date.parse(stav.spamKdy);
  if (!Number.isFinite(t)) return true;
  return now.getTime() - t >= SCHRANKA_SPAM_MIN * 60 * 1000;
}

export function maxUidMailu(mails: InboxMail[], fallback: number): number {
  let max = fallback;
  for (const m of mails) {
    if (typeof m.uid === 'number' && m.uid > max) max = m.uid;
  }
  return max;
}

function baseUrl(): string {
  return (process.env.PRUVODCE_BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
}

function bodyForParse(mail: InboxMail): string {
  if (mail.html && /VIVIEN-DATA/i.test(mail.html)) return mail.html;
  if (mail.text && /VIVIEN-DATA/i.test(mail.text)) return mail.text;
  return mail.html || mail.text || '';
}

function testRezim(): boolean {
  return (process.env.TEST_REZIM ?? '1') !== '0';
}

async function alertMajitel(subject: string, text: string): Promise<void> {
  const majitel = process.env.MAJITEL_EMAIL?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_HESLO?.trim();
  if (!majitel || !user || !pass || pass.startsWith('SEM_NAPIS')) return;

  const transporter = nodemailer.createTransport({
    host: 'smtp.seznam.cz',
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `VIVIEN Apartments <${user}>`,
    to: majitel,
    subject,
    text,
  });
}

function denMesic(ymd: string | null): string {
  if (!ymd) return 'bez data';
  const [, m, d] = ymd.split('-');
  if (!m || !d) return 'bez data';
  return `${Number(d)}.${Number(m)}.`;
}

function predmetNeodesel(rec: RezervaceRecord): string {
  const apt = rec.apartman || 'bez apartmánu';
  const base = `Průvodce NEODEŠEL – #${rec.rezervace}, ${apt}, ${denMesic(rec.prijezd)}`;
  return testRezim() ? `[TEST] ${base}` : base;
}

async function upozorniJednou(rec: RezervaceRecord): Promise<RezervaceRecord> {
  if (rec.stav !== 'neodeslano' && rec.stav !== 'vraceno') return rec;
  const nove = rec.duvody.filter((d) => jeBlokujici(d.kod) && !rec.upozorneneKody.includes(d.kod));
  if (!nove.length) return rec;
  const text = [...nove.map((d) => d.veta), '', `Přehled: ${baseUrl()}/prehled#${rec.rezervace}`].join('\n');
  await alertMajitel(predmetNeodesel(rec), text);
  return { ...rec, upozorneneKody: [...rec.upozorneneKody, ...nove.map((d) => d.kod)] };
}

/** Krátce pro majitele. Bez e-mailu hosta a bez PINu. */
function hlaseniNedoveryhodne(rec: RezervaceRecord, mail: InboxMail, reason: string): string {
  const od = (mail.from || '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'neznámý';
  const predmet = (mail.subject || '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'bez předmětu';
  const kdo = (rec.jmeno || '').trim() || 'bez jména';
  const apt = (rec.apartman || '').trim();
  const kde = apt ? `${kdo}, ${apt}` : kdo;
  const proc = (reason || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  return [
    `Přišel e-mail, kterému nevěřím. Karta #${rec.rezervace}, ${kde}.`,
    `Odesílatel: ${od}`,
    `Předmět: ${predmet}`,
    proc,
    'Podívej se, co to je.',
  ]
    .filter(Boolean)
    .join('\n');
}

function sloucit(
  id: string,
  prev: RezervaceRecord | null,
  data: Partial<RezervaceRecord>,
  cas: string,
  co: string,
): RezervaceRecord {
  const base = prev ?? prazdnaRezervace(id, cas);
  return {
    ...base,
    ...data,
    rezervace: id,
    posledniPokus: cas,
    upozorneneKody: data.upozorneneKody ?? base.upozorneneKody,
    smtpPokusy: data.smtpPokusy ?? base.smtpPokusy,
    historie: [...base.historie, { cas, co }].slice(-40),
  };
}

const NAZVY_ZMENY: Partial<Record<keyof RezervaceRecord, string>> = {
  jmeno: 'jméno',
  apartman: 'apartmán',
  prijezd: 'příjezd',
  odjezd: 'odjezd',
  noci: 'noci',
  osob: 'osoby',
  emailHosta: 'e-mail',
  narodnost: 'národnost',
  jazyk: 'jazyk',
  accessPin: 'PIN',
  vytvoreno: 'vytvořeno',
  zdroj: 'zdroj',
  telefon: 'telefon',
  poplatek: 'poplatek',
  cenaPobytu: 'cena pobytu',
  saldoKc: 'saldo',
  kupon: 'kupon',
  fakturaPro: 'příjemce dokladu',
  zalozilBh: 'založil',
  checkinUrl: 'odkaz check-in',
};

/** Check-in zapíše jen pole, která v mailu jsou. Co majitel uložil ručně, zůstane. */
function udajeZMailu(ins: MailInspection, prev?: RezervaceRecord | null): Partial<RezervaceRecord> {
  const data: Partial<RezervaceRecord> = {};
  function poloz<K extends keyof RezervaceRecord>(klic: K, hodnota: RezervaceRecord[K] | null | undefined) {
    if (hodnota == null || hodnota === '') return;
    data[klic] = hodnota;
  }
  poloz('apartman', ins.apartman);
  poloz('prijezd', ins.prijezd);
  poloz('odjezd', ins.odjezd);
  poloz('noci', ins.noci);
  poloz('osob', ins.osob);
  poloz('jazyk', ins.jazyk);
  poloz('jmeno', ins.jmeno);
  poloz('krestni', ins.krestni);
  poloz('narodnost', ins.narodnost);
  poloz('emailHosta', ins.email);
  poloz('accessPin', ins.accessPin);
  poloz('adresaHosta', ins.adresaHosta);
  poloz('cenaPobytu', ins.cenaPobytu);
  if (ins.saldoKc != null) data.saldoKc = ins.saldoKc;
  poloz('kupon', ins.kupon);
  poloz('fakturaPro', ins.fakturaPro);
  poloz('zalozilBh', ins.zalozilBh);
  poloz('checkinUrl', ins.checkinUrl);
  if (ins.cenaMena && !prev?.mena) poloz('mena', ins.cenaMena);
  if (ins.vytvoreno) poloz('vytvoreno', ins.vytvoreno);
  if (ins.zdroj) {
    poloz('zdroj', ins.zdroj);
    if (ins.typPrima || /přím/i.test(ins.zdroj) || jeZdrojBooking(ins.zdroj) || /airbnb/i.test(ins.zdroj)) {
      data.zdrojCeka = false;
    }
  } else if (!prev?.zdroj && !maRucni(prev, 'zdroj')) {
    const zeMailu = zdrojZEmailu(ins.email);
    if (zeMailu) {
      data.zdroj = zeMailu;
      data.zdrojCeka = false;
    }
  }
  const zdrojPoplatku = (data.zdroj as string | null | undefined) || ins.zdroj || prev?.zdroj;
  if (
    ins.vytvoreno ||
    ins.zdroj ||
    (jeZdrojBooking(zdrojPoplatku) && (ins.rezervace || prev?.rezervace))
  ) {
    poloz(
      'poplatek',
      poplatekProRezervaci({
        vytvoreno: ins.vytvoreno || prev?.vytvoreno,
        zdroj: zdrojPoplatku,
        rezervace: ins.rezervace || prev?.rezervace,
      }),
    );
  }
  if (ins.telefon) {
    const stare = prev?.telefon;
    if (stare && stare !== ins.telefon && !prev?.telefonRezervace) {
      data.telefonRezervace = stare;
      data.telefonRezervaceWa = prev?.telefonWa ?? null;
      data.telefonRezervacePuvodni = prev?.telefonPuvodni ?? null;
    } else if (prev?.telefonRezervacePuvodni && ins.narodnost && !data.telefonRezervace) {
      const tel = normalizujTelefon(prev.telefonRezervacePuvodni, ins.narodnost);
      if (tel) {
        data.telefonRezervace = tel.ulozeny;
        data.telefonRezervaceWa = tel.wa;
      }
    }
    data.telefon = ins.telefon;
    data.telefonWa = ins.telefonWa;
    data.telefonPuvodni = ins.telefonPuvodni;
  } else if (prev?.telefonRezervacePuvodni && ins.narodnost) {
    const tel = normalizujTelefon(prev.telefonRezervacePuvodni, ins.narodnost);
    if (tel) {
      data.telefonRezervace = tel.ulozeny;
      data.telefonRezervaceWa = tel.wa;
    }
  }
  return vynechRucni(prev, data, 'check-in');
}

function maCoUlozit(prev: RezervaceRecord | null, data: Partial<RezervaceRecord>): boolean {
  return coSeZmenilo(prev, data).length > 0 || Boolean(data.navrhy);
}

export function coSeZmenilo(prev: RezervaceRecord | null, data: Partial<RezervaceRecord>): string[] {
  if (!prev) return [];
  const out: string[] = [];
  for (const klic of Object.keys(NAZVY_ZMENY) as (keyof RezervaceRecord)[]) {
    const nove = data[klic];
    if (nove == null || nove === '') continue;
    if (prev[klic] !== nove) out.push(NAZVY_ZMENY[klic]!);
  }
  return out;
}

function vetaDoplneni(zmeny: string[], pokracovani: string): string {
  if (!zmeny.length) return pokracovani;
  return `Doplněno z check-inu: ${zmeny.join(', ')}. ${pokracovani}`;
}

function duvodyMailu(ins: MailInspection): Duvod[] {
  return [...ins.duvody];
}

/** Odesílatel nebo příjemce je info@. Velká písmena v adrese nevadí. */
function jeOdInfo(mail: InboxMail): boolean {
  const majitel = process.env.MAJITEL_PREPOSILA_Z?.trim() || '';
  return jeMailMajitele(mail.from, majitel) || hlavickaMaAdresu(mail.to || '', majitel);
}

/** Potvrzení nebo výzva z info@, kterou je ještě potřeba založit nebo opravit. Hostovi se nic neposílá. */
async function potvrzeniBezRadku(mail: InboxMail, store: ProcessStore): Promise<boolean> {
  const odOdesilatele = jeMailMajitele(mail.from, process.env.MAJITEL_PREPOSILA_Z?.trim() || '');
  const telo = `${mail.subject}\n${mail.text}\n${mail.html}`;
  const potvrzeni = jePotvrzeniPredmet(mail.subject);
  const vyzva = jeVyzvaCheckinu(mail.subject) && !/VIVIEN-DATA/i.test(telo);
  const odHotel = vyzva && jeVyzvaHotel(mail);
  if (vyzva) {
    if (!jeOdInfo(mail) && !odHotel) return false;
  } else if (!potvrzeni || !odOdesilatele) {
    return false;
  }
  const id = vyzva
    ? cisloZVyzvy(mail.subject, mail.html, mail.text)
    : cisloZeSubjectu(mail.subject);
  if (!id || !jeCisloRezervaceBh(id)) return false;
  const rec = await store.getRezervace(id);
  if (!rec) return true;
  if (!potvrzeni) return !rec.checkinUrl && Boolean(odkazCheckinuZVyzvy(mail.html, mail.text));
  if (!odOdesilatele) return false;
  if (!rec.apartman || !rec.prijezd || !rec.odjezd || !rec.jmeno) return true;
  return jeSpatneJmenoPotvrzeni(rec.jmeno, mail.subject);
}

function jeVyzvaHotel(mail: InboxMail): boolean {
  const from = mail.from.toLowerCase();
  const auth = (mail.authenticationResults || '').toLowerCase();
  const odHotel = from.includes('better-hotel.com') || from.includes('betterhotel');
  const podpis = mail.dkimBetterHotel === true || /dkim=pass[^;]*header\.d=better-hotel\.com/.test(auth);
  return odHotel && podpis;
}

/** Už zpracovaný check-in, který má novější údaje než řádek. Průvodce se z toho sám neposílá podruhé. */
async function checkinKDoplneni(mail: InboxMail, store: ProcessStore): Promise<boolean> {
  const telo = `${mail.subject}\n${mail.text}\n${mail.html}`;
  if (!/VIVIEN-DATA/i.test(telo)) return false;
  const body = bodyForParse(mail);
  const ins = inspectVivienMail(body, mail.subject);
  if (!ins.rezervace || !jeCisloRezervaceBh(ins.rezervace)) return false;
  const origin = verifyEmailOrigin({
    from: mail.from,
    authenticationResults: mail.authenticationResults,
    body,
    bhKlic: process.env.BH_KLIC?.trim() || '',
    majitelPreposilaZ: process.env.MAJITEL_PREPOSILA_Z?.trim() || '',
  });
  if (!origin.ok) return false;
  const prev = await store.getRezervace(ins.rezervace);
  if (!prev || prev.stav === 'zruseno') return false;
  return maCoUlozit(prev, udajeZMailu(ins, prev));
}

export async function processOneMail(
  mail: InboxMail,
  store: ProcessStore,
  cache?: RezervaceRecord[],
): Promise<ProcessItem> {
  const seznam = cache ?? (await store.listRezervace()).map((e) => e.record);
  store = storeSDoplnenim(store, seznam);
  const now = new Date().toISOString();

  if (await store.isMessageProcessed(mail.messageId)) {
    const potvrzeni = await potvrzeniBezRadku(mail, store);
    const checkin = !potvrzeni && (await checkinKDoplneni(mail, store));
    if (!potvrzeni && !checkin) return { status: 'already_done' };
  }

  const bounce = parseBounce(mail);
  if (bounce) {
    return zpracujBounce(mail, bounce, store, now);
  }

  if (jeInterniPredmet(mail.subject)) {
    const odMajitele = jeMailMajitele(mail.from, process.env.MAJITEL_PREPOSILA_Z?.trim() || '');
    if (odMajitele && druhZeSubjectu(mail.subject) === 'nova') {
      const u = parsujInterni(mail.subject, mail.html, mail.text);
      return zpracujOdMajitele(mail, store, now, u ? doplnekZInterni(u) : null, u?.chybi || []);
    }
    return zpracujInterni(mail, store, now);
  }

  const odMajitele = jeMailMajitele(mail.from, process.env.MAJITEL_PREPOSILA_Z?.trim() || '');
  if (jePotvrzeniPredmet(mail.subject) && odMajitele) {
    const u = parsujPotvrzeni(mail.subject, mail.html, mail.text);
    return zpracujOdMajitele(mail, store, now, u, u?.chybi || []);
  }

  const telo = `${mail.subject}\n${mail.text}\n${mail.html}`;
  if (jeVyzvaCheckinu(mail.subject) && jeOdInfo(mail) && !/VIVIEN-DATA/i.test(telo)) {
    const id = cisloZVyzvy(mail.subject, mail.html, mail.text);
    const checkinUrl = odkazCheckinuZVyzvy(mail.html, mail.text);
    return zpracujOdMajitele(
      mail,
      store,
      now,
      id ? { rezervace: id, checkinUrl } : null,
      id ? [] : ['rezervace'],
    );
  }

  if (jeVyzvaCheckinu(mail.subject) && jeVyzvaHotel(mail) && !/VIVIEN-DATA/i.test(telo)) {
    return zpracujVyzvuHotel(mail, store, now);
  }

  const body = bodyForParse(mail);
  const ins = inspectVivienMail(body, mail.subject);
  const origin = verifyEmailOrigin({
    from: mail.from,
    authenticationResults: mail.authenticationResults,
    body,
    bhKlic: process.env.BH_KLIC?.trim() || '',
    majitelPreposilaZ: process.env.MAJITEL_PREPOSILA_Z?.trim() || '',
  });

  // Ruční šablona TYP: PRIMA (BH → info@). Jistá přímá. Hostovi nic neposílá.
  if (ins.typPrima) {
    const primaOrigin = overTypPrimaOdesilatel({
      from: mail.from,
      authenticationResults: mail.authenticationResults,
      body,
      bhKlic: process.env.BH_KLIC?.trim() || '',
      majitelPreposilaZ: process.env.MAJITEL_PREPOSILA_Z?.trim() || '',
    });
    const duvod =
      !ins.rezervace
        ? 'TYP: PRIMA bez čísla rezervace'
        : !jeCisloRezervaceBh(ins.rezervace)
          ? 'není host'
          : !primaOrigin.ok
            ? primaOrigin.reason
            : null;
    if (duvod) {
      try {
        await upozorniMajitele(
          store,
          `Šablona přímá odmítnuta: ${duvod}${ins.rezervace ? ` · #${ins.rezervace}` : ''}`,
          '/prehled',
          { telegram: 'automat' },
        );
      } catch {
        /* neblokuj */
      }
      await store.markMessage({
        messageId: mail.messageId,
        uid: mail.uid,
        processedAt: now,
        rezervace: ins.rezervace || undefined,
        status: 'rejected',
        reason: duvod,
      });
      return {
        status: 'rejected',
        reason: duvod,
        rezervace: ins.rezervace || undefined,
      };
    }
    return zpracujDataPrima(mail, store, now, ins);
  }

  // Dotaz hosta často má v předmětu # a číslo. Bez bloku check-inu to není rezervace.
  if (!/VIVIEN-DATA\s+v1/i.test(`${mail.subject}\n${mail.text}\n${mail.html}`)) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'skipped_no_data',
      reason: 'není check-in',
    });
    return { status: 'skipped_no_data', reason: 'není check-in' };
  }

  if (!origin.ok) {
    if (ins.rezervace && jeCisloRezervaceBh(ins.rezervace)) {
      const prev = await store.getRezervace(ins.rezervace);
      const uzOdeslano = prev?.stav === 'odeslano' || prev?.stav === 'odeslano_s_vyhradou';
      if (!uzOdeslano) {
        const poprve = !prev?.upozorneneKody.includes('nedoveryhodny_odesilatel');
        const duvody = [duvod('nedoveryhodny_odesilatel'), ...duvodyMailu(ins)];
        let rec = sloucit(ins.rezervace, prev, {
          ...udajeZMailu(ins, prev),
          stav: 'neodeslano',
          duvody,
        }, now, 'E-mail odmítnut, odesílatel není důvěryhodný');
        rec = await upozorniJednou(rec);
        await store.setRezervace(ins.rezervace, rec);
        await upozorniNovouRezervaciV6(store, prev, rec);
        if (poprve) {
          try {
            await upozorniMajitele(
              store,
              hlaseniNedoveryhodne(rec, mail, origin.reason),
              `/prehled#${ins.rezervace}`,
              { telegram: 'automat' },
            );
          } catch {
            /* Upozornění nesmí shodit zpracování mailu. */
          }
        }
      }
    }
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: ins.rezervace ?? undefined,
      status: 'rejected',
      reason: origin.reason,
    });
    return { status: 'rejected', reason: origin.reason, rezervace: ins.rezervace ?? undefined };
  }

  if (!ins.rezervace) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'skipped_no_data',
      reason: 'bez čísla rezervace',
    });
    return { status: 'skipped_no_data', reason: 'bez čísla rezervace' };
  }

  if (!jeCisloRezervaceBh(ins.rezervace)) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'skipped_no_data',
      reason: 'není host',
    });
    return { status: 'skipped_no_data', reason: 'není host' };
  }

  const id = ins.rezervace;
  const prev = await store.getRezervace(id);
  if (prev?.stav === 'zruseno') {
    // Nejdřív označit mail, ať cron každou minutu znovu neposílá upozornění.
    if (mail.messageId) {
      await store.markMessage({
        messageId: mail.messageId,
        uid: mail.uid,
        processedAt: now,
        rezervace: id,
        status: 'skipped_no_data',
        reason: 'zruseno',
      });
    }
    const uzVime = prev.historie.some((h) => /check-in u zrušené/i.test(h.co));
    if (!uzVime) {
      const rec = sloucit(id, prev, {}, now, 'Přišel check-in u zrušené rezervace, průvodce se neposlal');
      await store.setRezervace(id, rec);
      const predmet = testRezim()
        ? `[TEST] U zrušené rezervace #${id} přišel check-in`
        : `U zrušené rezervace #${id} přišel check-in`;
      try {
        await alertMajitel(predmet, 'Průvodce se neposlal.');
      } catch {
        /* Upozornění nesmí znovu spustit zpracování mailu. */
      }
    }
    return { rezervace: id, status: 'zruseno', reason: 'zruseno' };
  }
  if (prev?.stav === 'odeslano' || prev?.stav === 'odeslano_s_vyhradou') {
    const data = udajeZMailu(ins, prev);
    const zmeny = coSeZmenilo(prev, data);
    if (maCoUlozit(prev, data)) {
      const veta = zmeny.length
        ? `Doplněno z check-inu: ${zmeny.join(', ')}`
        : 'Check-in uvedl jinou hodnotu, ruční údaj zůstal';
      const rec = sloucit(id, prev, data, now, veta);
      await store.setRezervace(id, rec);
    }
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: id,
      status: 'duplicate',
      reason: 'Rezervace už odeslána',
    });
    return { rezervace: id, status: zmeny.length ? 'doplneno' : 'duplicate' };
  }

  const duvody = duvodyMailu(ins);
  const data = udajeZMailu(ins, prev);
  const zmeny = coSeZmenilo(prev, data);

  if (ins.odjezd && isDepartureExpired(ins.odjezd)) {
    const rec = sloucit(id, prev, { ...data, duvody, stav: prev?.stav ?? 'neodeslano' }, now, vetaDoplneni(zmeny, 'Odjezd už prošel'));
    await store.setRezervace(id, rec);
    await zkusDoporuceniPoNove(store, prev, id);
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: id,
      status: 'skipped_no_data',
      reason: 'Odjezd už prošel',
    });
    return { rezervace: id, status: 'skipped_past', reason: 'Odjezd už prošel' };
  }

  const blokujici = duvody.filter((d) => jeBlokujici(d.kod));
  if (blokujici.length) {
    let rec = sloucit(id, prev, { ...data, stav: 'neodeslano', duvody }, now, vetaDoplneni(zmeny, 'Průvodce neodešel'));
    rec = await upozorniJednou(rec);
    await store.setRezervace(id, rec);
    await zkusDoporuceniPoNove(store, prev, id);
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: id,
      status: 'skipped_no_data',
      reason: blokujici[0].veta,
    });
    return { rezervace: id, status: 'neodeslano', reason: blokujici[0].kod };
  }

  const koncept = sloucit(id, prev, { ...data, duvody, stav: 'neodeslano' }, now, vetaDoplneni(zmeny, 'Pokus o odeslání'));
  try {
    const sent = await posliPruvodce(koncept, ins.krestni);
    const stav: RezervaceStav = duvody.some((d) => jeVyhrada(d.kod)) ? 'odeslano_s_vyhradou' : 'odeslano';
    const rec = sloucit(
      id,
      prev,
      {
        ...data,
        stav,
        duvody: duvody.filter((d) => jeVyhrada(d.kod)),
        odeslaneMessageId: sent.messageId || prev?.odeslaneMessageId || null,
        smtpPokusy: 0,
      },
      now,
      vetaDoplneni(zmeny, stav === 'odeslano_s_vyhradou' ? 'Průvodce odeslán s výhradou' : 'Průvodce odeslán'),
    );
    await store.setRezervace(id, rec);
    await zkusDoporuceniPoNove(store, prev, id);
    await upozorniPoOdeslaniPruvodce(store, rec);
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: id,
      status: 'sent',
    });
    return { rezervace: id, status: 'sent' };
  } catch {
    const pokusy = (prev?.smtpPokusy ?? 0) + 1;
    const smtp = duvod('smtp_chyba');
    let rec = sloucit(
      id,
      prev,
      {
        ...data,
        stav: 'neodeslano',
        duvody: [...duvody.filter((d) => d.kod !== 'smtp_chyba'), smtp],
        smtpPokusy: pokusy,
      },
      now,
      `Odeslání selhalo, pokus ${pokusy} ze 3`,
    );
    rec = await upozorniJednou(rec);
    await store.setRezervace(id, rec);
    if (pokusy >= 3) {
      await store.markMessage({
        messageId: mail.messageId,
        uid: mail.uid,
        processedAt: now,
        rezervace: id,
        status: 'error',
        reason: smtp.veta,
      });
    }
    return { rezervace: id, status: 'error', reason: 'smtp_chyba' };
  }
}

function udajeInterni(u: InterniUdaje, stav: RezervaceStav, prev?: RezervaceRecord | null): Partial<RezervaceRecord> {
  const data: Partial<RezervaceRecord> = { stav };
  if (u.apartman) data.apartman = u.apartman;
  if (u.prijezd) data.prijezd = u.prijezd;
  if (u.odjezd) data.odjezd = u.odjezd;
  if (u.noci) data.noci = u.noci;
  else if (u.prijezd && u.odjezd) {
    const noci = nightsBetween(u.prijezd, u.odjezd);
    if (noci) data.noci = noci;
  }
  if (u.osob) data.osob = u.osob;
  if (u.jmeno) data.jmeno = u.jmeno;
  if (u.krestni) data.krestni = u.krestni;
  if (u.email) data.emailHosta = u.email;
  if (u.telefon) {
    data.telefonRezervace = u.telefon;
    data.telefonRezervaceWa = u.telefonWa;
    data.telefonRezervacePuvodni = u.telefonPuvodni;
  }
  if (stav === 'bez_checkinu') data.jazyk = jazykZPredvolby(u.telefon);
  if (u.vytvoreno) data.vytvoreno = u.vytvoreno;
  // Zdroj: agentura / e-mail / párování poptávky řeší volající (zpracujInterni).
  if (u.zdroj) data.zdroj = u.zdroj;
  const zdrojPoplatku = u.zdroj || prev?.zdroj;
  if (
    u.vytvoreno ||
    u.zdroj ||
    (jeZdrojBooking(zdrojPoplatku) && (u.rezervace || prev?.rezervace))
  ) {
    data.poplatek = poplatekProRezervaci({
      vytvoreno: u.vytvoreno || prev?.vytvoreno,
      zdroj: zdrojPoplatku,
      rezervace: u.rezervace || prev?.rezervace,
    });
  }
  if (u.checkinUrl) data.checkinUrl = u.checkinUrl;
  if (u.cenaPobytu != null) data.cenaPobytu = u.cenaPobytu;
  if (u.cenaMena && !prev?.mena) data.mena = u.cenaMena;
  const veta = vetaChybi(u.chybi);
  if (veta && stav === 'bez_checkinu') {
    data.duvody = [duvod('neuplne', `Čeká na online check-in. ${veta}`)];
  }
  const out = vynechRucni(prev, data, 'rezervace');
  // Modifikace: termín z BH vždy přepíše kartu (i když byl dřív ruční).
  if (u.druh === 'zmena') {
    if (u.prijezd) out.prijezd = u.prijezd;
    if (u.odjezd) out.odjezd = u.odjezd;
    if (u.noci) out.noci = u.noci;
    else if (u.prijezd && u.odjezd) {
      const noci = nightsBetween(u.prijezd, u.odjezd);
      if (noci) out.noci = noci;
    }
    if (out.navrhy?.length) {
      out.navrhy = out.navrhy.filter((n) => n.pole !== 'prijezd' && n.pole !== 'odjezd' && n.pole !== 'noci');
    }
  }
  return out;
}

function historieInterni(u: InterniUdaje, stav: RezervaceStav, odeslano: boolean): string {
  if (u.druh === 'zruseni') return 'Rezervace zrušena';
  if (odeslano) return 'Rezervace se změnila, průvodce má staré údaje';
  if (u.druh === 'zmena') return 'Rezervace se změnila';
  if (stav === 'bez_checkinu') return 'Nová rezervace, čeká na check-in';
  return 'Nová rezervace, údaje doplněny';
}

function doplnekZInterni(u: InterniUdaje): DoplnekRezervace {
  return {
    rezervace: u.rezervace || '',
    jmeno: u.jmeno,
    telefon: u.telefonPuvodni || u.telefon,
    email: u.email,
    apartman: u.apartman,
    prijezd: u.prijezd,
    odjezd: u.odjezd,
    osob: u.osob,
    noci: u.noci,
    zdroj: u.zdroj,
    checkinUrl: u.checkinUrl,
  };
}

/**
 * Ruční šablona „přímá“ z BH (TYP: PRIMA) na info@.
 * Stejná rezervace může přijít i přes běžný VIVIEN-DATA → jen doplnění, bez duplicity.
 * Hostovi se kvůli tomuto mailu nic neposílá.
 */
async function zpracujDataPrima(
  mail: InboxMail,
  store: ProcessStore,
  now: string,
  ins: MailInspection,
): Promise<ProcessItem> {
  const id = ins.rezervace!;
  const prev = await store.getRezervace(id);
  const data = udajeZMailu(ins, prev);
  if (!maRucni(prev, 'zdroj')) {
    // Jistá přímá (pojistka booking/airbnb/expedia už v inspect).
    data.zdroj = data.zdroj || ins.zdroj || 'přímá';
    data.zdrojCeka = false;
    data.poplatek = poplatekProRezervaci({
      vytvoreno: ins.vytvoreno || prev?.vytvoreno,
      zdroj: data.zdroj || prev?.zdroj,
      rezervace: id,
    });
  }
  // Zachovej stav (neodesílej průvodce jen kvůli šabloně přímá).
  if (!prev) {
    data.stav = 'bez_checkinu';
    if (ins.checkinUrl) data.checkinNeniPotreba = false;
  }
  const zmeny = coSeZmenilo(prev, data);
  const veta = zmeny.length
    ? `Doplněno ze šablony přímá: ${zmeny.join(', ')}`
    : prev
      ? 'Šablona přímá, bez změny'
      : 'Nová přímá rezervace ze šablony (čeká na check-in)';
  if (maCoUlozit(prev, data) || !prev) {
    const final = sloucit(
      id,
      prev,
      {
        ...data,
        stav: prev?.stav || 'bez_checkinu',
      },
      now,
      veta,
    );
    await store.setRezervace(id, final);
    await zkusDoporuceniPoNove(store, prev, id);
    await zkusKlientKartuPoRezervaci(store, id);
  }
  await store.markMessage({
    messageId: mail.messageId,
    uid: mail.uid,
    processedAt: now,
    rezervace: id,
    status: 'skipped_no_data',
    reason: 'data-prima',
  });
  return { rezervace: id, status: zmeny.length || !prev ? 'doplneno' : 'duplicate' };
}

async function zpracujVyzvuHotel(mail: InboxMail, store: ProcessStore, now: string): Promise<ProcessItem> {
  const id = cisloZVyzvy(mail.subject, mail.html, mail.text);
  const checkinUrl = odkazCheckinuZVyzvy(mail.html, mail.text);
  if (id && !jeCisloRezervaceBh(id)) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'skipped_no_data',
      reason: 'není host',
    });
    return { status: 'skipped_no_data', reason: 'není host' };
  }
  if (!id || !checkinUrl) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: id || undefined,
      status: 'skipped_no_data',
      reason: 'výzva bez odkazu',
    });
    return { rezervace: id || undefined, status: 'skipped_no_data', reason: 'výzva bez odkazu' };
  }
  const prev = await store.getRezervace(id);
  if (!prev) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: id,
      status: 'skipped_no_data',
      reason: 'výzva čeká na řádek',
    });
    return { rezervace: id, status: 'skipped_no_data', reason: 'výzva čeká na řádek' };
  }
  if (prev.checkinUrl) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: id,
      status: 'skipped_no_data',
      reason: 'odkaz už je',
    });
    return { rezervace: id, status: 'duplicate', reason: 'odkaz už je' };
  }
  const vysledek = await doplnRezervaci(store, { rezervace: id, checkinUrl }, {
    stitek: 'info',
    historie: 'Doplněn odkaz na check-in',
    chybi: [],
  });
  await store.markMessage({
    messageId: mail.messageId,
    uid: mail.uid,
    processedAt: now,
    rezervace: id,
    status: vysledek.ok ? 'skipped_no_data' : 'rejected',
    reason: vysledek.ok ? 'odkaz z Better Hotelu' : vysledek.error,
  });
  return {
    rezervace: id,
    status: vysledek.ok ? 'doplneno' : 'rejected',
    reason: vysledek.ok ? undefined : vysledek.error,
  };
}

async function zpracujOdMajitele(
  mail: InboxMail,
  store: ProcessStore,
  now: string,
  vstup: DoplnekRezervace | null,
  chybi: string[],
): Promise<ProcessItem> {
  if (!vstup?.rezervace) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'skipped_no_data',
      reason: 'bez čísla rezervace',
    });
    return { status: 'skipped_no_data', reason: 'bez čísla rezervace' };
  }
  if (!jeCisloRezervaceBh(vstup.rezervace)) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'skipped_no_data',
      reason: 'není host',
    });
    return { status: 'skipped_no_data', reason: 'není host' };
  }
  const email = (vstup.email || '').trim();
  const cisty = email && !problemEmailu(email) ? email : null;
  const chybiVcetne = cisty || !email ? chybi : [...chybi, 'e-mail'];
  const prev = await store.getRezervace(vstup.rezervace);
  const nahradJmeno = Boolean(vstup.jmeno) && jeSpatneJmenoPotvrzeni(prev?.jmeno, mail.subject);
  const vysledek = await doplnRezervaci(
    store,
    { ...vstup, email: cisty },
    {
      stitek: 'info',
      historie: jeVyzvaCheckinu(mail.subject)
        ? prev
          ? 'Doplněn odkaz na check-in'
          : 'Přeposláno z info@'
        : prev
          ? 'Opraveno z potvrzení rezervace'
          : 'Přeposláno z info@',
      chybi: chybiVcetne,
      nahradJmeno,
    },
  );
  if (!vysledek.ok) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      rezervace: vstup.rezervace,
      status: 'rejected',
      reason: vysledek.error,
    });
    return { rezervace: vstup.rezervace, status: 'rejected', reason: vysledek.error };
  }
  await store.markMessage({
    messageId: mail.messageId,
    uid: mail.uid,
    processedAt: now,
    rezervace: vstup.rezervace,
    status: 'skipped_no_data',
    reason: 'preposlano',
  });
  return { rezervace: vstup.rezervace, status: 'bez_checkinu' };
}

async function zpracujInterni(mail: InboxMail, store: ProcessStore, now: string): Promise<ProcessItem> {
  if (
    !puvodInterniOk({
      from: mail.from,
      authenticationResults: mail.authenticationResults,
      dkimBetterHotel: mail.dkimBetterHotel,
    })
  ) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'rejected',
      reason: 'Interní e-mail bez DKIM pro better-hotel.com',
    });
    return { status: 'rejected', reason: 'bez DKIM' };
  }

  const u = parsujInterni(mail.subject, mail.html, mail.text);
  if (!u?.rezervace) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'skipped_no_data',
      reason: 'bez čísla rezervace',
    });
    return { status: 'skipped_no_data', reason: 'bez čísla rezervace' };
  }
  if (!jeCisloRezervaceBh(u.rezervace)) {
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'skipped_no_data',
      reason: 'není host',
    });
    return { status: 'skipped_no_data', reason: 'není host' };
  }

  const id = u.rezervace;
  const prev = await store.getRezervace(id);
  const odeslano = prev?.stav === 'odeslano' || prev?.stav === 'odeslano_s_vyhradou';
  let stav: RezervaceStav = 'bez_checkinu';
  if (u.druh === 'zruseni') stav = 'zruseno';
  else if (prev?.stav === 'zruseno') stav = 'zruseno';
  else if (
    prev &&
    (prev.stav === 'odeslano' || prev.stav === 'odeslano_s_vyhradou' || prev.stav === 'neodeslano' || prev.stav === 'vraceno')
  ) {
    stav = prev.stav;
  }

  const data = udajeInterni(u, stav, prev);
  if (u.druh === 'nova' || !prev?.zdroj) {
    if (!maRucni(prev, 'zdroj')) {
      let poptavky: Awaited<ReturnType<ProcessStore['listPoptavky']>> = [];
      try {
        poptavky = await store.listPoptavky();
      } catch {
        poptavky = [];
      }
      const roz = rozhodniZdroj({
        agentura: u.zdroj, // parsujInterni už mapuje agenturu → Booking/Airbnb/přímá/null
        email: u.email,
        jmeno: u.jmeno,
        prijezd: u.prijezd,
        odjezd: u.odjezd,
        telefon: u.telefon,
        zdrojUz: prev?.zdroj,
        zdrojPotvrzenRucne: maRucni(prev, 'zdroj'),
        poptavky,
      });
      // Když agentura už dala Booking, rozhodniZdroj to potvrdí přes email/agenturu.
      // Bez agentury u.zdroj je null → párování / čekání.
      if (roz.zdroj) data.zdroj = roz.zdroj;
      data.zdrojCeka = roz.zdrojCeka;
      if (roz.poptavkaId) data.poptavkaId = roz.poptavkaId;
      if (roz.telegram && !prev) {
        try {
          await upozorniMajitele(store, roz.telegram, '/prehled', { telegram: 'automat' });
        } catch {
          /* neblokuj */
        }
      }
      if (roz.zdroj || roz.zdrojCeka) {
        data.poplatek = poplatekProRezervaci({
          vytvoreno: u.vytvoreno || prev?.vytvoreno,
          zdroj: roz.zdroj || prev?.zdroj,
          rezervace: id,
        });
      }
    }
  }

  let rec = sloucit(id, prev, data, now, historieInterni(u, stav, odeslano));
  if (rec.poptavkaId) {
    let poptavkyKontaktu: Awaited<ReturnType<ProcessStore['listPoptavky']>> = [];
    try {
      poptavkyKontaktu = await store.listPoptavky();
    } catch {
      poptavkyKontaktu = [];
    }
    const popt = poptavkyKontaktu.find((p) => p.id === rec.poptavkaId) || null;
    const minula = popt?.rezervace ? await store.getRezervace(popt.rezervace) : null;
    rec = doplnKontaktZPoptavky(rec, popt, minula, now).rec;
  }

  let vetyTerminu: string[] = [];
  if (prev && u.druh === 'zmena') {
    try {
      const vsechny = (await store.listRezervace()).map((e) => e.record);
      const posun = poPosunuTerminu(
        rec,
        { prijezd: prev.prijezd, odjezd: prev.odjezd },
        vsechny,
        new Date(now),
      );
      rec = posun.rec;
      vetyTerminu = posun.vety;
    } catch {
      /* posun termínu nesmí shodit zápis rezervace */
    }
  }

  await store.setRezervace(id, rec);
  await zkusDoporuceniPoNove(store, prev, id);
  await zkusKlientKartuPoRezervaci(store, id);

  if (vetyTerminu.length) {
    try {
      await upozorniMajitele(store, `Rezervace #${id}: ${vetyTerminu.join(' ')}`, `/prehled#${id}`, {
        telegram: 'zadost',
      });
    } catch {
      /* neblokuj */
    }
  }

  if (u.druh === 'zruseni') {
    try {
      await stornujOsobniDoporuceniRezervace(store, id);
      await stornujDoporuceniNavazanaNaRezervaci(store, id, rec.poptavkaId);
      const { uvolniKreditPodleRezervace } = await import('./kredit-na-pobyt');
      await uvolniKreditPodleRezervace(store, id, rec.poptavkaId);
    } catch {
      /* storno doporučení nesmí shodit zrušení */
    }
  }

  const zmeniloSe =
    !!prev &&
    ((u.apartman && u.apartman !== prev.apartman) ||
      (u.prijezd && u.prijezd !== prev.prijezd) ||
      (u.odjezd && u.odjezd !== prev.odjezd));

  if (odeslano && zmeniloSe && u.druh !== 'zruseni') {
    const predmet = testRezim()
      ? `[TEST] Rezervace #${id} se změnila, průvodce má staré údaje`
      : `Rezervace #${id} se změnila, průvodce má staré údaje`;
    await alertMajitel(
      predmet,
      `U rezervace #${id} se změnilo datum nebo apartmán. Průvodce už odešel a odkaz v e-mailu má staré údaje. V přehledu jsou nové.`,
    );
  }

  if (u.druh === 'zruseni' && odeslano) {
    const predmet = testRezim() ? `[TEST] Rezervace #${id} je zrušená` : `Rezervace #${id} je zrušená`;
    await alertMajitel(predmet, 'Průvodce už hostovi odešel. Rezervace je zrušená.');
  }

  await store.markMessage({
    messageId: mail.messageId,
    uid: mail.uid,
    processedAt: now,
    rezervace: id,
    status: 'skipped_no_data',
    reason: stav,
  });
  return { rezervace: id, status: stav };
}

async function zpracujBounce(
  mail: InboxMail,
  bounce: NonNullable<ReturnType<typeof parseBounce>>,
  store: ProcessStore,
  now: string,
): Promise<ProcessItem> {
  const all = await store.listRezervace();
  let found = bounce.originalMessageId
    ? all.find((row) => stejneMessageId(row.record.odeslaneMessageId, bounce.originalMessageId))
    : undefined;
  if (!found && bounce.recipient) {
    const stejne = all
      .filter((row) => (row.record.emailHosta || '').toLowerCase() === bounce.recipient)
      .sort((a, b) => (a.record.posledniPokus < b.record.posledniPokus ? 1 : -1));
    found = stejne[0];
  }

  if (!found) {
    const subject = testRezim()
      ? '[TEST] Průvodce NEODEŠEL – nedoručený e-mail'
      : 'Průvodce NEODEŠEL – nedoručený e-mail';
    await alertMajitel(subject, 'Nedoručený e-mail, nevím ke které rezervaci.');
    await store.markMessage({
      messageId: mail.messageId,
      uid: mail.uid,
      processedAt: now,
      status: 'error',
      reason: 'nedoruceno-neprirazeno',
    });
    return { status: 'error', reason: 'nedoruceno-neprirazeno' };
  }

  const id = found.id;
  let rec = sloucit(
    id,
    found.record,
    {
      stav: 'vraceno',
      duvody: [duvod('nedoruceno', bounce.diagnostika)],
    },
    now,
    'E-mail se vrátil jako nedoručitelný',
  );
  rec = await upozorniJednou(rec);
  await store.setRezervace(id, rec);
  await store.markMessage({
    messageId: mail.messageId,
    uid: mail.uid,
    processedAt: now,
    rezervace: id,
    status: 'error',
    reason: 'nedoruceno',
  });
  return { rezervace: id, status: 'vraceno', reason: 'nedoruceno' };
}

export type VypisRadku = {
  rezervace: string;
  druh: 'potvrzeni' | 'vyzva' | 'checkin';
  odInfo: boolean;
  stavMailu: string;
  duvod: string;
  stavRadku: string;
  apartman: string;
  jmeno: 'ano' | 'chybi' | 'spatne';
  odjezd: 'ano' | 'ne';
  odkaz: 'ano' | 'ne';
  jazyk: string;
  doplneno: 'ano' | 'ne';
  cil?: 'formular' | 'jiny' | 'ne';
  kam?: 'hotel' | 'mail' | 'jina';
};

function rodinaAdresy(adresa: string): 'hotel' | 'mail' | 'jina' {
  const host = new URL(adresa).hostname.toLowerCase();
  if (host.endsWith('better-hotel.com')) return 'hotel';
  if (host.includes('mailjet') || host.includes('mailgun') || host.includes('list-manage')) return 'mail';
  return 'jina';
}

async function cilOdkazu(url: string): Promise<{ cil: 'formular' | 'jiny' | 'ne'; kam: 'hotel' | 'mail' | 'jina' }> {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
      headers: { accept: 'text/html', 'user-agent': 'Mozilla/5.0' },
    });
    const kam = rodinaAdresy(res.url || url);
    if (!res.ok) return { cil: 'ne', kam };
    const typ = (res.headers.get('content-type') || '').toLowerCase();
    if (typ.startsWith('image/') || typ.includes('pdf')) return { cil: 'jiny', kam };
    const cesta = `${new URL(res.url).hostname} ${new URL(res.url).pathname}`.toLowerCase();
    const telo = (await res.text()).slice(0, 40000).toLowerCase();
    if (/check-?in|onlinecheck|formul[aá]ř|formular/.test(`${cesta}\n${telo}`)) return { cil: 'formular', kam };
    return { cil: 'jiny', kam };
  } catch {
    return { cil: 'ne', kam: 'jina' };
  }
}

/** Jen čtení. Nic nezakládá a nikomu neposílá. */
export async function vypisPotvrzeni(store?: ProcessStore, overeni = false): Promise<VypisRadku[]> {
  const s = store ?? createProcessStore();
  const user = process.env.IMAP_USER?.trim();
  const pass = process.env.IMAP_HESLO?.trim();
  if (!user || !pass) return [];
  const mails = await fetchRecentInboxMails({ user, pass, days: 2 });
  const odInfoZ = process.env.MAJITEL_PREPOSILA_Z?.trim() || '';
  const out: VypisRadku[] = [];
  const cache = new Map<string, { cil: 'formular' | 'jiny' | 'ne'; kam: 'hotel' | 'mail' | 'jina' }>();
  for (const mail of mails) {
    const telo = `${mail.subject}\n${mail.text}\n${mail.html}`;
    let druh: VypisRadku['druh'] | null = null;
    if (/VIVIEN-DATA/i.test(telo)) druh = 'checkin';
    else if (jePotvrzeniPredmet(mail.subject)) druh = 'potvrzeni';
    else if (jeVyzvaCheckinu(mail.subject)) druh = 'vyzva';
    if (!druh) continue;
    const id = cisloZeSubjectu(mail.subject) || (telo.match(/REZERVACE:\s*(\d{4,})/i) || [])[1] || '';
    const msg = mail.messageId ? await s.getMessage(mail.messageId) : null;
    const rec = id ? await s.getRezervace(id) : null;
    let vysledek: { cil: 'formular' | 'jiny' | 'ne'; kam: 'hotel' | 'mail' | 'jina' } | null = null;
    if (overeni && rec?.checkinUrl) {
      vysledek = cache.get(rec.checkinUrl) || (await cilOdkazu(rec.checkinUrl));
      cache.set(rec.checkinUrl, vysledek);
    }
    out.push({
      rezervace: id || '-',
      druh,
      odInfo: jeMailMajitele(mail.from, odInfoZ),
      stavMailu: msg?.status || 'nezpracovano',
      duvod: msg?.reason || '',
      stavRadku: rec?.stav || 'chybi',
      apartman: rec?.apartman || 'chybi',
      jmeno: !rec?.jmeno ? 'chybi' : jeSpatneJmenoPotvrzeni(rec.jmeno, mail.subject) ? 'spatne' : 'ano',
      odjezd: rec?.odjezd ? 'ano' : 'ne',
      odkaz: rec?.checkinUrl ? 'ano' : 'ne',
      jazyk: rec?.jazyk || 'chybi',
      doplneno: rec?.historie.some((h) => h.co.startsWith('Doplněno z check-inu')) ? 'ano' : 'ne',
      ...(vysledek ? { cil: vysledek.cil, kam: vysledek.kam } : {}),
    });
  }
  return out;
}

export type SchrankaNacitac = {
  meta: (user: string, pass: string) => Promise<SchrankaMeta>;
  plny: (user: string, pass: string) => Promise<InboxMail[]>;
  odUid: (user: string, pass: string, odUid: number) => Promise<InboxMail[]>;
};

const vychoziNacitac: SchrankaNacitac = {
  meta: (user, pass) => nactiMetaSchranky({ user, pass }),
  plny: (user, pass) => fetchRecentInboxMails({ user, pass, days: 14 }),
  odUid: (user, pass, odUid) => fetchInboxMailsOdUid({ user, pass, odUid }),
};

export async function runInboxProcessing(opts: {
  store?: ProcessStore;
  mails?: InboxMail[];
  /** Test: nahradí prohlídku spamu. Chyba se zapíše a zpracování běží dál. */
  spam?: () => Promise<void>;
  /** Test / ostrý běh: čas rozhodování o plném běhu a spamu. */
  ted?: Date;
  /** Test: nahradí IMAP. */
  nacti?: SchrankaNacitac;
} = {}): Promise<ProcessSummary> {
  const store = opts.store ?? createProcessStore();
  await store.purgeExpired();
  const start = Date.now();
  const ted = opts.ted ?? new Date();
  const tedIso = ted.toISOString();

  let mails = opts.mails;
  let druh: DruhBehuSchranky = 'plny';
  let hlidejStav = false;
  let predchozi: SchrankaStav | null = null;
  let meta: SchrankaMeta | null = null;
  let stazeno = false;

  if (!mails) {
    const user = process.env.IMAP_USER?.trim();
    const pass = process.env.IMAP_HESLO?.trim();
    if (!user || !pass || pass.startsWith('SEM_NAPIS')) {
      throw new Error('IMAP_USER / IMAP_HESLO nejsou vyplněné');
    }
    const nacti = opts.nacti ?? vychoziNacitac;
    predchozi = await store.getSchrankaStav();
    meta = await nacti.meta(user, pass);
    druh = rozhodniBehSchranky(predchozi, meta, ted);
    hlidejStav = true;

    if (druh === 'plny') {
      mails = await nacti.plny(user, pass);
      stazeno = true;
    } else if (meta.uidNext - 1 <= (predchozi?.posledniUid ?? 0)) {
      mails = [];
      stazeno = false;
    } else {
      mails = await nacti.odUid(user, pass, (predchozi?.posledniUid ?? 0) + 1);
      stazeno = true;
    }
  }

  const summary: ProcessSummary = {
    scanned: mails.length,
    sent: 0,
    skipped: 0,
    rejected: 0,
    duplicate: 0,
    errors: 0,
    items: [],
  };
  let chybaMailu = false;
  const cache = (await store.listRezervace()).map((e) => e.record);

  for (const mail of mails) {
    let item: ProcessItem;
    try {
      item = await processOneMail(mail, store, cache);
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'chyba';
      const id = cisloZeSubjectu(mail.subject) || undefined;
      summary.errors += 1;
      chybaMailu = true;
      summary.items.push({ status: 'error', reason, rezervace: id });
      try {
        const now = new Date().toISOString();
        if (id) {
          const prev = await store.getRezervace(id);
          if (prev) {
            const veta = 'E-mail se nepodařilo zpracovat.';
            const duvody = prev.duvody.some((d) => d.veta === veta)
              ? prev.duvody
              : [...prev.duvody, duvod('neuplne', veta)];
            await store.setRezervace(id, sloucit(id, prev, { duvody }, now, veta));
          }
        }
        if (mail.messageId) {
          await store.markMessage({
            messageId: mail.messageId,
            uid: mail.uid,
            processedAt: now,
            rezervace: id,
            status: 'error',
            reason: reason.slice(0, 180),
          });
        }
      } catch {
        /* chyba zápisu nesmí shodit další maily */
      }
      continue;
    }
    if (item.status === 'already_done') continue;
    summary.items.push(item);
    if (item.status === 'sent') summary.sent += 1;
    else if (
      item.status === 'skipped_no_data' ||
      item.status === 'skipped_past' ||
      item.status === 'neodeslano' ||
      item.status === 'bez_checkinu' ||
      item.status === 'zruseno' ||
      item.status === 'zmena'
    ) {
      summary.skipped += 1;
    } else if (item.status === 'rejected') summary.rejected += 1;
    else if (item.status === 'duplicate') summary.duplicate += 1;
    else if (item.status === 'error' || item.status === 'vraceno') {
      summary.errors += 1;
      chybaMailu = true;
    }
  }

  let spamAno = false;
  let chybaSpamu = false;
  if (!opts.mails || opts.spam) {
    const zivySpam = !opts.mails;
    spamAno = zivySpam ? jeCasNaSpam(predchozi, ted) : Boolean(opts.spam);
    if (spamAno) {
      try {
        if (opts.spam) await opts.spam();
        else {
          const { vytahniHostyZeSpamu } = await import('./spam-schranka');
          const spam = await vytahniHostyZeSpamu(store);
          if (spam.chyby) {
            summary.errors += spam.chyby;
            chybaSpamu = true;
            summary.items.push({ status: 'error', reason: 'E-mail ve spamu se nepodařilo přesunout.' });
          }
        }
      } catch {
        summary.errors += 1;
        chybaSpamu = true;
        summary.items.push({ status: 'error', reason: 'Spam se nepodařilo projít.' });
      }
    }
  }

  if (hlidejStav && meta) {
    const posunUid = !chybaMailu && (druh === 'plny' || stazeno);
    await store.setSchrankaStav({
      uidValidity: meta.uidValidity,
      posledniUid: posunUid
        ? maxUidMailu(mails, Math.max(0, meta.uidNext - 1))
        : (predchozi?.posledniUid ?? 0),
      plnyBehKdy:
        druh === 'plny' && !chybaMailu ? tedIso : (predchozi?.plnyBehKdy ?? null),
      spamKdy: spamAno && !chybaSpamu ? tedIso : (predchozi?.spamKdy ?? null),
    });
  }

  if (hlidejStav) {
    console.log(
      `Beh: ${druh}, novych mailu ${mails.length}, spam ${spamAno ? 'ano' : 'ne'}, trvani ${Date.now() - start} ms`,
    );
  }

  return summary;
}
