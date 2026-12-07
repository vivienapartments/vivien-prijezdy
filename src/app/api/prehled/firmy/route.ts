import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { nactiPozvanku, ulozNavrhPozvanky, zalozPozvanku } from '@/lib/doporucitel-karta';
import {
  htmlEmailFirmy,
  htmlKartyPoSchvaleni,
  predmetEmailFirmy,
  predmetKartyFirmy,
  skupinaFirmy,
  textEmailFirmy,
  textKartyPoSchvaleni,
  urlObrazkuKarty,
} from '@/lib/firmy-email';
import { htmlEmailNavrhu, parsujEmailOdClauda, textEmailNavrhu, zakladOstrehoMailu } from '@/lib/firmy-email-navrh';
import { zapisHistorii } from '@/lib/firmy';
import { jeRelayEmail } from '@/lib/staly-host';
import {
  cistyEmail,
  duvodProcNeposlat,
  firmaProExport,
  maAktivniKartu,
  nahledImportu,
  nactiFirmu,
  promítniKontaktDoKarty,
  rozdelJmeno,
  seznamFirem,
  smazNeboPozastavKartu,
  ulozFirmu,
  uplatniUpravu,
  zalozKartuFirmy,
  zapisImport,
  type FirmaZaznam,
} from '@/lib/firmy';
import { overOdchoziHostovi } from '@/lib/odchozi-host';
import { cilAPredmet } from '@/lib/firmy-konektor';
import { odhlasKonektor } from '@/lib/konektor-auth';
import { prehledPrihlasen } from '@/lib/prehled-session';
import { createProcessStore } from '@/lib/store';
import { adresaKlub } from '@/lib/verejna-adresa';

export const runtime = 'nodejs';
const noStore = { 'Cache-Control': 'no-store' };

function chyba(status: number, text: string) {
  return NextResponse.json({ ok: false, chyba: text }, { status, headers: noStore });
}

async function smi(): Promise<boolean> {
  if (await prehledPrihlasen()) return true;
  return process.env.NODE_ENV !== 'production';
}

function zaklad(req: Request): string {
  try {
    const u = new URL(req.url);
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return u.origin;
  } catch {
    /* veřejná */
  }
  return adresaKlub();
}

function souborImportu(): unknown[] | null {
  const cesta = path.join(process.cwd(), '.data', 'import', 'firmy-import-2026-11-30.json');
  if (!fs.existsSync(cesta)) return null;
  const raw = JSON.parse(fs.readFileSync(cesta, 'utf8')) as { firmy?: unknown[] };
  return Array.isArray(raw.firmy) ? raw.firmy : null;
}

function poleFirem(body: Record<string, unknown>): unknown[] | null {
  if (Array.isArray(body.firmy)) return body.firmy;
  if (body.zeSouboru === true) return souborImportu();
  return null;
}

export async function GET(req: Request) {
  if (!(await smi())) return chyba(401, 'Nejste přihlášeni.');
  const store = createProcessStore();
  const firmy = await seznamFirem(store);
  const u = new URL(req.url);
  if (u.searchParams.get('export') === '1') {
    const telo = {
      vytvoreno: new Date().toISOString().slice(0, 10),
      pocet: firmy.length,
      firmy: firmy.map(firmaProExport),
    };
    return new NextResponse(JSON.stringify(telo, null, 1), {
      headers: {
        ...noStore,
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="firmy-export.json"',
      },
    });
  }
  return NextResponse.json(
    {
      ok: true,
      pocet: firmy.length,
      firmy,
    },
    { headers: noStore },
  );
}

export async function POST(req: Request) {
  if (!(await smi())) return chyba(401, 'Nejste přihlášeni.');
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return chyba(400, 'Špatný požadavek.');
  }
  const akce = String(body.akce || '').trim();
  const store = createProcessStore();

  if (akce === 'konektor-odhlasit') {
    await odhlasKonektor(store);
    return NextResponse.json(
      { ok: true, hlaska: 'Konektor je odhlášený. Příští připojení se zeptá na heslo znovu.' },
      { headers: noStore },
    );
  }

  if (akce === 'import-nahled') {
    const firmy = poleFirem(body);
    if (!firmy) return chyba(400, 'Soubor s firmami chybí.');
    const stav = await seznamFirem(store);
    const polozky = nahledImportu(stav, firmy);
    const hovoru = firmy.filter((x) => x && typeof x === 'object' && (x as { hovor?: unknown }).hovor).length;
    return NextResponse.json(
      {
        ok: true,
        pocet: firmy.length,
        hovoru,
        nove: polozky.filter((p) => p.stav === 'nova').length,
        doplnene: polozky.filter((p) => p.stav === 'doplneno').length,
        bezeZmeny: polozky.filter((p) => p.stav === 'beze-zmeny').length,
        polozky: polozky.slice(0, 40),
        firem: firmy.length,
      },
      { headers: noStore },
    );
  }

  if (akce === 'import-zapsat') {
    const firmy = poleFirem(body);
    if (!firmy) return chyba(400, 'Soubor s firmami chybí.');
    const vys = await zapisImport(store, firmy);
    const po = await seznamFirem(store);
    return NextResponse.json(
      {
        ok: true,
        nove: vys.nove,
        doplnene: vys.doplnene,
        bezeZmeny: vys.bezeZmeny,
        pocet: po.length,
      },
      { headers: noStore },
    );
  }

  const ref = String(body.ref || '').trim();
  if (!ref) return chyba(400, 'Chybí firma.');
  const firma = await nactiFirmu(store, ref);
  if (!firma) return chyba(404, 'Firma v tabulce není.');

  if (akce === 'ulozit') {
    const pole = (body.pole || {}) as Record<string, unknown>;
    const upr = uplatniUpravu(firma, pole);
    await ulozFirmu(store, upr);
    if (maAktivniKartu(upr)) await promítniKontaktDoKarty(store, upr);
    return NextResponse.json({ ok: true, firma: upr }, { headers: noStore });
  }

  if (akce === 'zalozit') {
    const vys = await zalozKartuFirmy(store, firma, zaklad(req));
    if (!vys.ok) return chyba(400, vys.duvod);
    return NextResponse.json({ ok: true, firma: vys.firma }, { headers: noStore });
  }

  if (akce === 'smazat') {
    const vys = await smazNeboPozastavKartu(store, firma);
    if (!vys.ok) return chyba(400, vys.duvod);
    return NextResponse.json(
      {
        ok: true,
        firma: vys.firma,
        pozastaveno: vys.pozastaveno,
        hlaska: vys.pozastaveno
          ? 'Karta má pobyty, kredit nebo doporučené hosty. Pozastavil jsem ji, nesmazal.'
          : 'Karta je smazaná. Firma v tabulce zůstala.',
      },
      { headers: noStore },
    );
  }

  if (akce === 'email-vlozit') {
    const pars = parsujEmailOdClauda(String(body.blok || ''));
    if (!pars.ok) return chyba(400, pars.chyba);
    const navrh = pars.navrh;
    if (firma.typ === 'dop' && navrh.sablona !== 'doporucitel1') {
      return chyba(400, 'Doporučitel dostane šablonu doporucitel1.');
    }
    if (firma.typ !== 'dop' && navrh.sablona !== 'objednatel') {
      return chyba(400, 'Objednatel dostane šablonu objednatel.');
    }
    const dalsi = zapisHistorii(
      {
        ...firma,
        hovorRekli: navrh.odstavec1,
        hovorSlibujeme: navrh.odstavec2,
        dohody: navrh.dohody,
        emailNavrh: navrh,
        rucni: { ...firma.rucni, hovorText: true },
      },
      'Claude: uložil návrh e-mailu',
    );
    await ulozFirmu(store, dalsi);
    return NextResponse.json({ ok: true, firma: dalsi }, { headers: noStore });
  }

  if ((akce === 'email-nahled' || akce === 'odeslat') && String(body.verze || '7') !== '6') {
    return await mailV7(store, firma, akce, zaklad(req));
  }

  if (akce === 'email-nahled' || akce === 'odeslat' || akce === 'email-karta') {
    const duvod = duvodProcNeposlat(firma);
    if (duvod && akce !== 'email-karta') return chyba(400, duvod);
    const base = zaklad(req);
    let pracovni = firma;
    if (firma.typ !== 'dop' && !maAktivniKartu(firma)) {
      const zal = await zalozKartuFirmy(store, firma, base);
      if (!zal.ok) return chyba(400, zal.duvod);
      pracovni = zal.firma;
    }
    const pripraveno = await pripravOdkaz(store, pracovni, base);
    pracovni = pripraveno.firma;
    const odkaz = pripraveno.odkaz;
    const obrazek = urlObrazkuKarty(base, {
      firma: pracovni.nazev,
      radek1: pracovni.typ === 'dop' ? 'doporučení · kód' : 'sleva na další pobyt',
      radek2: pracovni.typ === 'dop' ? pracovni.kodDoporuceni || ' ' : '5 %',
    });
    let text = String(body.text || '').trim();
    let html = '';
    const skutecnyPredmet =
      akce === 'email-karta'
        ? predmetKartyFirmy(false, pracovni.nazev)
        : predmetEmailFirmy(pracovni, false);
    const kam = cilAPredmet(cistyEmail(firma.email), skutecnyPredmet);
    const predmet = kam.predmet;
    const testMode = kam.cil !== cistyEmail(firma.email).toLowerCase();
    if (akce === 'email-karta') {
      text = text || textKartyPoSchvaleni(pracovni.email_osloveni, pracovni.karta?.odkaz || odkaz, skupinaFirmy(pracovni));
      html = htmlKartyPoSchvaleni({
        osloveni: pracovni.email_osloveni,
        odkaz: pracovni.karta?.odkaz || odkaz,
        skupina: skupinaFirmy(pracovni),
        obrazekKarty: obrazek,
        base,
      });
    } else {
      if (!text) text = textEmailFirmy(pracovni, odkaz);
      html = htmlEmailFirmy({
        firma: pracovni,
        odkaz,
        odkazKarty: pracovni.karta?.odkaz || '',
        obrazekKarty: pracovni.typ === 'dop' ? '' : obrazek,
        base,
      });
    }
    if (akce !== 'odeslat') {
      return NextResponse.json({ ok: true, predmet, text, html, firma: pracovni }, { headers: noStore });
    }
    const cilFirma = cistyEmail(firma.email);
    const brana = await overOdchoziHostovi({
      kanal: 'email',
      druh: 'doporuceni',
      emailCil: cilFirma,
      text,
      html,
      tichy: true,
    });
    if (!brana.ok) return chyba(400, brana.duvod || 'Tuto adresu poslat nejde.');
    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_HESLO?.trim();
    if (!user || !pass || pass.startsWith('SEM_NAPIS')) {
      return chyba(400, 'Pošta není nastavená, e-mail jsem neodeslal.');
    }
    const cil = kam.cil;
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.seznam.cz',
        port: 465,
        secure: true,
        auth: { user, pass },
      });
      await transporter.sendMail({
        from: `VIVIEN Apartments <${user}>`,
        to: cil,
        subject: predmet,
        text: brana.text || text,
        html: brana.html || html,
      });
    } catch {
      return chyba(500, 'E-mail se nepodařilo odeslat.');
    }
    const dalsi = {
      ...pracovni,
      rucni: { ...pracovni.rucni, karta: true },
      karta: pracovni.karta
        ? {
            ...pracovni.karta,
            odeslano: { kdy: new Date().toISOString(), kam: cil },
          }
        : pracovni.karta,
    };
    await ulozFirmu(store, dalsi);
    return NextResponse.json(
      { ok: true, firma: dalsi, odeslanoNa: cil, testMode },
      { headers: noStore },
    );
  }

  return chyba(400, 'Neznámá akce.');
}

async function pripravOdkaz(
  store: ReturnType<typeof createProcessStore>,
  firma: FirmaZaznam,
  base: string,
): Promise<{ firma: FirmaZaznam; odkaz: string }> {
  const root = base.replace(/\/$/, '');
  if (firma.typ !== 'dop') {
    const kod = firma.kodDoporuceni || '';
    return { firma, odkaz: `${root}/poptavka?f=${encodeURIComponent(kod)}` };
  }
  let klic = firma.pozvankaKlic;
  const stavajici = klic ? await nactiPozvanku(store, klic) : null;
  if (!stavajici || stavajici.stav !== 'ceka') {
    const poz = await zalozPozvanku(store, `firma:${firma.ref}`.slice(0, 80));
    klic = poz.klic;
  }
  const jmena = rozdelJmeno(firma.kontaktOsoba || firma.nazev);
  await ulozNavrhPozvanky(store, klic, {
    typ: 'firma',
    jmeno: jmena.jmeno,
    prijmeni: jmena.prijmeni,
    email: cistyEmail(firma.email),
    telefon: firma.telefon,
    firmaNazev: firma.nazev,
    firmaIco: firma.ico,
    firmaSidlo: firma.misto,
  });
  const dalsi = { ...firma, pozvankaKlic: klic };
  await ulozFirmu(store, dalsi);
  return { firma: dalsi, odkaz: `${root}/doporucitel/pozvanka?p=${encodeURIComponent(klic)}` };
}

async function mailV7(
  store: ReturnType<typeof createProcessStore>,
  firma: FirmaZaznam,
  akce: string,
  baseNahledu: string,
) {
  const duvod = duvodProcNeposlat(firma);
  if (duvod) return chyba(400, duvod);
  if (!firma.emailNavrh) return chyba(400, 'chybí text od Clauda');
  if (firma.typ !== 'dop' && !maAktivniKartu(firma)) return chyba(400, 'Nejdřív založte kartu.');
  const email = cistyEmail(firma.email);
  if (jeRelayEmail(email)) return chyba(400, 'Adresa booking, airbnb nebo expedia se nepoužívá.');
  const base = akce === 'odeslat' ? zakladOstrehoMailu('https://club.vivienapartments.cz') : baseNahledu;
  let pracovni = firma;
  let odkaz = '';
  if (firma.typ === 'dop') {
    const pripraveno = await pripravOdkaz(store, firma, base);
    pracovni = pripraveno.firma;
    odkaz = pripraveno.odkaz;
  } else {
    odkaz = `${base.replace(/\/$/, '')}/poptavka?f=${encodeURIComponent(firma.kodDoporuceni)}`;
  }
  const obrazek = urlObrazkuKarty(base, {
    firma: pracovni.nazev,
    radek1: pracovni.typ === 'dop' ? 'doporučení · kód' : 'sleva na další pobyt',
    radek2: pracovni.typ === 'dop' ? pracovni.kodDoporuceni || ' ' : '5 %',
  });
  const html = htmlEmailNavrhu({
    firma: pracovni,
    navrh: pracovni.emailNavrh || firma.emailNavrh,
    base,
    odkaz,
    odkazKarty: pracovni.karta?.odkaz || '',
    obrazekKarty: obrazek,
  });
  const text = textEmailNavrhu(pracovni, pracovni.emailNavrh || firma.emailNavrh, odkaz);
  const kam = cilAPredmet(email, firma.emailNavrh.nadpis);
  const predmet = kam.predmet;
  const testMode = kam.cil !== email.trim().toLowerCase();
  if (akce !== 'odeslat') {
    return NextResponse.json({ ok: true, predmet, text, html, firma: pracovni }, { headers: noStore });
  }
  const brana = await overOdchoziHostovi({
    kanal: 'email',
    druh: 'doporuceni',
    emailCil: email,
    text,
    html,
    tichy: true,
  });
  if (!brana.ok) return chyba(400, brana.duvod || 'Tuto adresu poslat nejde.');
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_HESLO?.trim();
  if (!user || !pass || pass.startsWith('SEM_NAPIS')) {
    return chyba(400, 'Pošta není nastavená, e-mail jsem neodeslal.');
  }
  const cil = kam.cil;
  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.seznam.cz',
      port: 465,
      secure: true,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: `VIVIEN Apartments <${user}>`,
      to: cil,
      subject: predmet,
      text: brana.text || text,
      html: brana.html || html,
    });
  } catch {
    return chyba(500, 'E-mail se nepodařilo odeslat.');
  }
  const dalsi = zapisHistorii(
    {
      ...pracovni,
      karta: pracovni.karta ? { ...pracovni.karta, odeslano: { kdy: new Date().toISOString(), kam: cil } } : pracovni.karta,
    },
    'Odeslán e-mail v7',
  );
  await ulozFirmu(store, dalsi);
  return NextResponse.json({ ok: true, firma: dalsi, odeslanoNa: cil, testMode }, { headers: noStore });
}
