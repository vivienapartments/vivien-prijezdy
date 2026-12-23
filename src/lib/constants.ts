/** Kolik minut před časem příjezdu přijde upozornění majiteli a Nikol. */
export const PREDSTIH_PRIJEZDU_MIN = 60;

/** Host smí čas setkání změnit nejpozději tolik minut předem. */
export const ZMENA_CASU_NEJPOZDEJI_MIN = 60;

/** Běžný odjezd. Host v průvodci volí od 6:00 po čtvrt hodinách až sem. */
export const CHECKOUT = '10:00';
export const ODJEZD_OD = '06:00';
/** Výběr času (příjezd i odjezd) po čtvrt hodinách. Pozdní příjezd je 50 Kč za započatých 15 minut. */
export const CAS_SLOT_MIN = 15;
/** Běžný i pozdější odjezd po čtvrt hodinách. */
export const ODJEZD_KROK_MIN = CAS_SLOT_MIN;
/** Rámeček v průvodci od této hodiny dne před odjezdem. */
export const HODINA_RAMCEKU_ODJEZDU = 12;
/** Push se seznamem zítřejších odjezdů. */
export const HODINA_DOTAZU_ODJEZDU = 18;
/** Ranní připomínka nevystavených faktur po odjezdu. */
export const HODINA_FAKTURY_RANO = 9;
/** Faktury hostů, kteří dnes odjíždějí. */
export const HODINA_FAKTURY_ODJEZD = 12;
/** Push den po příjezdu: dotaz, jestli je vše v pořádku. */
export const HODINA_DOTAZU_POHODY = 11;
/** Připomínka, když dotaz ještě neodešel. */
export const HODINA_PRIPOMINKY_ODJEZDU = 20;
/** Ranní přehled dne. Nedoplatky jsou jeho součástí, samostatně už nechodí. */
export const HODINA_RANIHO_DNE = 7;
export const MINUTA_RANIHO_DNE = 30;
/** Jednou v pondělí, jen když zbyly nedoplatky hostů, kteří už odjeli. */
export const HODINA_STARYCH_DLUHU = 8;
/** Po odjezdu karta zmizí z dnešních odjezdů sama, když nikdo neklepne na Převzato. */
export const PREVZETI_PO_HODINACH = 2;
export const PREVZETI_NEZNAMY_HODINA = 12;
/** Nedoplatky, spory, stálí hosté a poplatek z pobytu. Zprávy mají vlastní dobu. */
export const UCHOVAT_KARTU_MESICU = 24;
/** Kolik minut před známým odjezdem přijde upozornění. */
export const PREDSTIH_ODJEZDU_MIN = 30;
/** Kolik minut před převzetím jiného bytu připomenout výběr prodloužení. */
export const PREDSTIH_VYBER_PRODLOUZENI_MIN = 10;

/**
 * Příplatek za pozdní příjezd (veřejná sazba podle VOP).
 * Do 20:00 včetně 0 Kč. Každých započatých 15 minut = 50 Kč (20:15 = 50, 20:30 = 100, 20:45 = 150, 21:00 = 200).
 * Po 21:00 jen individuální výjimka hostitele (bez automatické sazby).
 */
export const PRIPLATEK_OD = 20 * 60;
/** Sazba po čtvrt hodinách. Výběr času je po CAS_SLOT_MIN. */
export const PRIPLATEK_KROK_MIN = 15;
export const PRIPLATEK_KC = 50;
export const PRIPLATEK_DO = 21 * 60;

/** Dřívější příjezd a pozdější odjezd. 75 Kč za každou započatou půlhodinu, jen po potvrzení. */
export const OKNO_KC = 75;
/** Krok sazby u okna (dřívější / pozdější). */
export const OKNO_KROK_MIN = 30;
export const PRIJEZD_STANDARD = 14 * 60;
export const PRIJEZD_NEJDRIV = 11 * 60;
export const ODJEZD_STANDARD = 10 * 60;
/** Pozdější odjezd nejpozději do 13:00. */
export const ODJEZD_NEJPOZDEJI = 13 * 60;
export const UKLID_MIN = 60;
/** Úklid může začít až tolik minut před uvolněním dalšího apartmánu (čekání v okně). */
export const UKLID_CEKAT_MIN = 15;
export const MEZERA_PO_ODJEZDU_MIN = 30;
/** Před dalším příjezdem (u 15:00 tedy odjezd nejvýš ve 13:00). */
export const MEZERA_PRED_PRIJEZDEM_MIN = 120;
export const PRIPRAVENO_PRED_MIN = 30;
export const OBJEDNAT_POKUSU = 5;

/** Plný průchod schránky (14 dní) nejvýš jednou za tuto dobu. Jinak jen nové UID. */
export const SCHRANKA_PLNY_BEH_MIN = 60;
/** Spamová složka nejvýš jednou za tuto dobu. */
export const SCHRANKA_SPAM_MIN = 15;
/** Když automat tak dlouho nic nezapsal, přehled ukáže červené varování. */
export const AUTOMAT_TICHY_MIN = 15;

export const PARKING_ADDRESS = 'Chelčického 95/15';
export const HOUSE_ADDRESS = 'Nádražní 108/43, 370 01 České Budějovice';
export const NIKOL_PHONE = '+420 702 153 573';

/** Veřejný web: stránka nové rezervace podle jazyka průvodce. */
export function odkazRezervaceWeb(lang: string): string {
  const mapa: Record<string, string> = {
    cs: 'cs',
    en: 'en',
    de: 'de',
    pl: 'en',
    uk: 'en',
    'zh-Hant': 'en',
    sv: 'en',
    es: 'es',
    hu: 'en',
    fr: 'en',
    it: 'en',
    pt: 'en',
    da: 'en',
  };
  const kod = mapa[lang] || 'en';
  return `https://www.vivienapartments.cz/${kod}/rezervace`;
}
export const PARKING_OWNER_PHONE = '+420 604 692 573';
export const WIFI_GARDEN_SSID = 'VivienGarden';

export const PARKING_DISTANCE = { meters: 239, minutes: 3 };

const VIVIEN_LAT = 48.976077;
const VIVIEN_LON = 14.486864;
const PARKING_LAT = 48.9754181;
const PARKING_LON = 14.4862944;

export const HOUSE_GOOGLE_URL = `https://www.google.com/maps/search/?api=1&query=${VIVIEN_LAT}%2C${VIVIEN_LON}`;
export const PARKING_DRIVE_GOOGLE_URL = `https://www.google.com/maps/dir/?api=1&destination=${PARKING_LAT},${PARKING_LON}&travelmode=driving`;
export const WALK_BACK_GOOGLE_URL = `https://www.google.com/maps/dir/?api=1&origin=${PARKING_LAT},${PARKING_LON}&destination=${VIVIEN_LAT},${VIVIEN_LON}&travelmode=walking`;

export const PARKING_ONLY_SECTIONS = new Set([
  'zadost-o-parkovani',
  'brana-parkoviste',
  'parkovani',
  'parkovani-v6',
  'z-parkovani-v6',
]);

export const PESKY_ONLY_SECTIONS = new Set(['pesky-v6']);

export const AUTO_SECTION_ORDER = [
  'parkovani-v6',
  'z-parkovani-v6',
  'prijezd-k-domu-v6',
  'zadost-o-parkovani',
  'brana-parkoviste',
  'parkovani',
  'prijezd-k-domu',
];
