import { NextRequest, NextResponse } from 'next/server';
import {
  denPlno,
  dosahVolnychNoci,
  minCenaVolnych,
  parsujCenyXlsx,
  parsujObsazenostXlsx,
  rozpoznajXlsx,
  sloucitKalendar,
  ymdPosun,
  type KalendarDenni,
} from '@/lib/kalendar-denni';
import {
  nactiCenyZIbe,
  nactiIbeAutoStav,
  overRozmeziIbe,
} from '@/lib/kalendar-ibe-ceny';
import {
  nactiIcalUloziste,
  obnovIcalObsazenost,
  pocetIcalNoci90,
} from '@/lib/kalendar-ical';
import { nactiUlozenyKalendar, sestavKalendarProHosta, ulozKalendar } from '@/lib/kalendar-uloziste';
import { nactiKalendarUvolneni, pridejUvolneni } from '@/lib/kalendar-uvolneni';
import { nazevApartmanuCs } from '@/lib/klub-termin-format';
import { prehledPrihlasen } from '@/lib/prehled-session';
import { createProcessStore } from '@/lib/store';
import { APT_IDS, type AptId } from '@/lib/types';
import { ymdDnesPraha } from '@/lib/poptavka';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const noStore = { 'Cache-Control': 'no-store' };

function chyba(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status, headers: noStore });
}

/** Ostrá jen po přihlášení. Lokálně (dev) stejně jako firmy, ať jde vyzkoušet bez cookie. */
async function smiKalendar(): Promise<boolean> {
  if (await prehledPrihlasen()) return true;
  return process.env.NODE_ENV !== 'production';
}

/** Náhled po měsících + rozdíly (tabulka vs průvodce jen z uloženého + rezervace). */
function nahledMesice(dny: KalendarDenni, bezApt: Record<string, number>, odYmd: string) {
  const poMesicich: Record<
    string,
    { od: number | null; do: number | null; plnych: number; dni: number }
  > = {};
  for (const [ymd, den] of Object.entries(dny)) {
    const mes = ymd.slice(0, 7);
    if (!poMesicich[mes]) poMesicich[mes] = { od: null, do: null, plnych: 0, dni: 0 };
    const m = poMesicich[mes];
    m.dni += 1;
    if (denPlno(den, bezApt[ymd] || 0)) m.plnych += 1;
    for (const id of APT_IDS) {
      const c = den[id]?.cena;
      if (c == null) continue;
      if (m.od == null || c < m.od) m.od = c;
      if (m.do == null || c > m.do) m.do = c;
    }
  }
  // Bez uložených cen pořád ukaž 4 měsíce dopředu (telefonát: klik na den).
  const [yy, mm] = odYmd.split('-').map(Number);
  for (let i = 0; i < 4; i++) {
    const d = new Date(Date.UTC(yy, mm - 1 + i, 1));
    const mes = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    if (!poMesicich[mes]) {
      const daysInMonth = new Date(d.getUTCFullYear(), d.getUTCMonth() + 1, 0).getDate();
      poMesicich[mes] = { od: null, do: null, plnych: 0, dni: daysInMonth };
    }
  }
  return Object.entries(poMesicich)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mesic, v]) => ({ mesic, ...v }));
}

/** Jednotlivé dny jednoho měsíce (cena od / plno) pro rozbalení v přehledu. */
function dnyMesice(dny: KalendarDenni, bezApt: Record<string, number>, mesic: string) {
  const [y, m] = mesic.split('-').map(Number);
  if (!y || !m) return [];
  const daysInMonth = new Date(y, m, 0).getDate();
  const out: { ymd: string; plno: boolean; cenaOd: number | null }[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const ymd = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const den = dny[ymd];
    const ba = bezApt[ymd] || 0;
    out.push({
      ymd,
      plno: denPlno(den, ba),
      cenaOd: minCenaVolnych(den),
    });
  }
  return out;
}

/** Detail jedné noci: který apartmán je volný (pro telefonát v přehledu). */
function detailDne(dny: KalendarDenni, bezApt: Record<string, number>, ymd: string) {
  const den = dny[ymd];
  const ba = bezApt[ymd] || 0;
  const apty = APT_IDS.map((id) => {
    const bunka = den?.[id];
    const obsazeno = Boolean(bunka?.obsazeno);
    const cena = typeof bunka?.cena === 'number' && bunka.cena > 0 ? bunka.cena : null;
    const noci = obsazeno ? 0 : dosahVolnychNoci(dny, ymd, id);
    /** Den odjezdu = první den po poslední volné noci. */
    const volnoDo = noci > 0 ? ymdPosun(ymd, noci) : null;
    return {
      id,
      nazev: nazevApartmanuCs(id),
      obsazeno,
      bezPrijezdu: Boolean(bunka?.bezPrijezdu),
      cena,
      volno: !obsazeno,
      noci,
      volnoOd: obsazeno ? null : ymd,
      volnoDo,
      /** true = dorazili jsme na strop 60 nocí, může být volno i dál */
      volnoAspon: !obsazeno && noci >= 60,
    };
  });
  const volnych = apty.filter((a) => a.volno).length;
  return {
    ymd,
    plno: denPlno(den, ba),
    bezApt: ba,
    volnych,
    apty,
  };
}

export async function GET(req: NextRequest) {
  if (!(await smiKalendar())) return chyba(401, 'Nepřihlášen.');
  try {
    const store = createProcessStore();
    const { dny, meta, bezAptPoDnech } = await sestavKalendarProHosta(store);
    const stariObs =
      meta.obsazenostNahrano &&
      Date.now() - Date.parse(meta.obsazenostNahrano) > 3 * 24 * 60 * 60 * 1000;
    const denYmd = req.nextUrl.searchParams.get('den');
    if (denYmd && /^\d{4}-\d{2}-\d{2}$/.test(denYmd)) {
      return NextResponse.json(
        {
          ok: true,
          den: detailDne(dny, bezAptPoDnech, denYmd),
        },
        { headers: noStore },
      );
    }
    const mesic = req.nextUrl.searchParams.get('mesic');
    if (mesic && /^\d{4}-\d{2}$/.test(mesic)) {
      return NextResponse.json(
        {
          ok: true,
          mesic,
          dny: dnyMesice(dny, bezAptPoDnech, mesic),
        },
        { headers: noStore },
      );
    }
    const ical = await nactiIcalUloziste(store);
    const ibeAuto = await nactiIbeAutoStav(store);
    const dnes = ymdDnesPraha();
    return NextResponse.json(
      {
        ok: true,
        meta,
        stariObsazenost: Boolean(stariObs),
        mesice: nahledMesice(dny, bezAptPoDnech, dnes),
        pocetDni: Object.keys(dny).length,
        ical: {
          nacteno: ical.nacteno,
          noci90: pocetIcalNoci90(ical, dnes),
        },
        ibeAuto: {
          nacteno: ibeAuto.nacteno,
          nactenoCeny: ibeAuto.nactenoCeny,
          zmeneno: ibeAuto.zmeneno,
          nove: ibeAuto.nove,
          chyba: ibeAuto.chyba,
        },
      },
      { headers: noStore },
    );
  } catch (e) {
    return chyba(500, e instanceof Error ? e.message : 'chyba');
  }
}

export async function POST(req: NextRequest) {
  if (!(await smiKalendar())) return chyba(401, 'Nepřihlášen.');
  const store = createProcessStore();
  const ct = req.headers.get('content-type') || '';

  if (ct.includes('application/json')) {
    const telo = (await req.json()) as {
      cenyZapnuto?: boolean;
      icalNacist?: boolean;
      /** Načtení denních cen z veřejného IBE (náhled nebo uložení). */
      ibeCeny?: { od?: string; do?: string; ulozit?: boolean };
      /** Ruční uvolnění pro poptávku (BH může zůstat zablokovaný). */
      uvolnit?: { apt?: string; den?: string }[];
    };
    if (telo.ibeCeny) {
      const od = (telo.ibeCeny.od || '').trim();
      const doYmd = (telo.ibeCeny.do || '').trim();
      const chybaRozmezi = overRozmeziIbe(od, doYmd);
      if (chybaRozmezi) return chyba(400, chybaRozmezi);
      try {
        const { dny: puvodni, meta } = await nactiUlozenyKalendar(store);
        const vysl = await nactiCenyZIbe(od, doYmd, puvodni);
        if (!telo.ibeCeny.ulozit) {
          return NextResponse.json(
            {
              ok: true,
              nahled: true,
              nacteno: vysl.nacteno,
              dnu: vysl.dnu,
              bezCeny: vysl.bezCeny,
              zmeneno: vysl.zmeneno,
              nove: vysl.nove,
              stejne: vysl.stejne,
              ukazy: vysl.ukazy,
            },
            { headers: noStore },
          );
        }
        const dny = sloucitKalendar(puvodni, vysl.patch, 'cena');
        const novaMeta = {
          ...meta,
          cenyNahrano: new Date().toISOString(),
          zdrojCen: 'bh-api' as const,
        };
        await ulozKalendar(store, dny, novaMeta);
        return NextResponse.json(
          {
            ok: true,
            ulozeno: true,
            meta: novaMeta,
            nacteno: vysl.nacteno,
            dnu: vysl.dnu,
            bezCeny: vysl.bezCeny,
            zmeneno: vysl.zmeneno,
            nove: vysl.nove,
            stejne: vysl.stejne,
          },
          { headers: noStore },
        );
      } catch (e) {
        return chyba(502, e instanceof Error ? e.message : 'IBE se nepovedlo načíst.');
      }
    }
    if (telo.icalNacist) {
      const vysl = await obnovIcalObsazenost(store);
      const ical = await nactiIcalUloziste(store);
      return NextResponse.json(
        {
          ok: vysl.ok,
          error: vysl.chyba,
          ical: {
            nacteno: ical.nacteno,
            noci90: pocetIcalNoci90(ical, ymdDnesPraha()),
          },
        },
        { headers: noStore },
      );
    }
    if (Array.isArray(telo.uvolnit) && telo.uvolnit.length) {
      const polozky = telo.uvolnit
        .map((p) => ({
          apt: (p.apt || '').trim() as AptId,
          den: (p.den || '').trim(),
        }))
        .filter((p) => APT_IDS.includes(p.apt) && /^\d{4}-\d{2}-\d{2}$/.test(p.den));
      if (!polozky.length) return chyba(400, 'Špatné uvolnění.');
      const uvolneni = await pridejUvolneni(store, polozky);
      return NextResponse.json({ ok: true, uvolneni }, { headers: noStore });
    }
    if (typeof telo.cenyZapnuto === 'boolean') {
      const { dny, meta } = await nactiUlozenyKalendar(store);
      const dalsi = {
        ...meta,
        cenyZapnuto: telo.cenyZapnuto === false ? false : true,
      };
      await ulozKalendar(store, dny, dalsi);
      return NextResponse.json({ ok: true, meta: dalsi }, { headers: noStore });
    }
    const uvolneni = await nactiKalendarUvolneni(store);
    return NextResponse.json({ ok: true, uvolneni }, { headers: noStore });
  }

  const form = await req.formData();
  const soubor = form.get('soubor');
  if (!(soubor instanceof File)) return chyba(400, 'Chybí soubor.');
  const buf = Buffer.from(await soubor.arrayBuffer());
  const druh = rozpoznajXlsx(buf);
  if (!druh) return chyba(400, 'Soubor nepoznán. Očekávám list Denní ceny nebo obsazenost.');

  const { dny: puvodni, meta } = await nactiUlozenyKalendar(store);
  const ted = new Date().toISOString();
  let dny = puvodni;
  let novaMeta = { ...meta };

  if (druh === 'ceny') {
    const patch = parsujCenyXlsx(buf);
    dny = sloucitKalendar(puvodni, patch, 'cena');
    novaMeta = { ...novaMeta, cenyNahrano: ted, zdrojCen: 'xlsx' };
  } else {
    const patch = parsujObsazenostXlsx(buf);
    dny = sloucitKalendar(puvodni, patch, 'obsazenost');
    novaMeta = { ...novaMeta, obsazenostNahrano: ted };
  }

  await ulozKalendar(store, dny, novaMeta);
  return NextResponse.json(
    {
      ok: true,
      druh,
      meta: novaMeta,
      pocetDni: Object.keys(dny).length,
    },
    { headers: noStore },
  );
}
