/**
 * Texty stránky /klub (karta klienta). 13 jazyků, vykání.
 */

import { t } from './i18n';
import type { GuideLang } from './types';

type T = Record<GuideLang, string>;

function L(cs: string, en: string, rest: Partial<T> = {}): T {
  return {
    cs,
    en,
    de: rest.de || en,
    pl: rest.pl || en,
    uk: rest.uk || en,
    'zh-Hant': rest['zh-Hant'] || en,
    es: rest.es || en,
    fr: rest.fr || en,
    it: rest.it || en,
    pt: rest.pt || en,
    sv: rest.sv || en,
    hu: rest.hu || en,
    da: rest.da || en,
    fi: rest.fi || en,
  };
}

const KLUB = L('VIVIEN Club', 'VIVIEN Club', {
  de: 'VIVIEN Club',
  pl: 'VIVIEN Club',
  uk: 'VIVIEN Club',
  'zh-Hant': 'VIVIEN Club',
  es: 'VIVIEN Club',
  fr: 'VIVIEN Club',
  it: 'VIVIEN Club',
  pt: 'VIVIEN Club',
  sv: 'VIVIEN Club',
  hu: 'VIVIEN Club',
  da: 'VIVIEN Club',
  fi: 'VIVIEN Club',
});

const SLEVA = L(
  'Sleva na váš další pobyt: {pct} %',
  'Discount on your next stay: {pct} %',
  {
    de: 'Rabatt auf Ihren nächsten Aufenthalt: {pct} %',
    pl: 'Rabat na kolejny pobyt: {pct} %',
    uk: 'Знижка на ваше наступне перебування: {pct} %',
    'zh-Hant': '您下次住宿的折扣：{pct} %',
    es: 'Descuento en su próxima estancia: {pct} %',
    fr: 'Réduction sur votre prochain séjour : {pct} %',
    it: 'Sconto sul prossimo soggiorno: {pct} %',
    pt: 'Desconto na próxima estadia: {pct} %',
    sv: 'Rabatt på er nästa vistelse: {pct} %',
    hu: 'Kedvezmény a következő tartózkodásra: {pct} %',
    da: 'Rabat på jeres næste ophold: {pct} %',
    fi: 'Alennus seuraavasta majoituksesta: {pct} %',
  },
);

/** Na kartičce (malé písmeno). */
const SLEVA_KARTICKA = L('sleva na další pobyt', 'discount on next stay', {
  de: 'Rabatt auf den nächsten Aufenthalt',
  pl: 'rabat na kolejny pobyt',
  uk: 'знижка на наступне перебування',
  'zh-Hant': '下次住宿折扣',
  es: 'descuento en la próxima estancia',
  fr: 'réduction sur le prochain séjour',
  it: 'sconto sul prossimo soggiorno',
  pt: 'desconto na próxima estadia',
  sv: 'rabatt på nästa vistelse',
  hu: 'kedvezmény a következő tartózkodásra',
  da: 'rabat på næste ophold',
  fi: 'alennus seuraavasta majoituksesta',
});

/** Booking po ubytování: sleva jen při přímé rezervaci. */
const SLEVA_PRIMY = L('sleva na další přímý pobyt', 'discount on next direct stay', {
  de: 'Rabatt auf den nächsten Direktaufenthalt',
  pl: 'rabat na kolejny bezpośredni pobyt',
  uk: 'знижка на наступне пряме перебування',
  'zh-Hant': '下次直接預訂折扣',
  es: 'descuento en la próxima estancia directa',
  fr: 'réduction sur le prochain séjour en direct',
  it: 'sconto sul prossimo soggiorno diretto',
  pt: 'desconto na próxima estadia direta',
  sv: 'rabatt på nästa direktvistelse',
  hu: 'kedvezmény a következő közvetlen tartózkodásra',
  da: 'rabat på næste direkte ophold',
  fi: 'alennus seuraavasta suorasta majoituksesta',
});

const SLEVA_TENTO = L('sleva na tento pobyt', 'discount on this stay', {
  de: 'Rabatt auf diesen Aufenthalt',
  pl: 'rabat na ten pobyt',
  uk: 'знижка на це перебування',
  'zh-Hant': '本次住宿折扣',
  es: 'descuento en esta estancia',
  fr: 'réduction sur ce séjour',
  it: 'sconto su questo soggiorno',
  pt: 'desconto nesta estadia',
  sv: 'rabatt på denna vistelse',
  hu: 'kedvezmény erre a tartózkodásra',
  da: 'rabat på dette ophold',
  fi: 'alennus tästä majoituksesta',
});

const TLAC_REZ_NAPRIMO = L('Rezervovat napřímo', 'Book directly', {
  de: 'Direkt buchen',
  pl: 'Zarezerwuj bezpośrednio',
  uk: 'Забронювати напряму',
  'zh-Hant': '直接預訂',
  es: 'Reservar directamente',
  fr: 'Réserver en direct',
  it: 'Prenota direttamente',
  pt: 'Reservar diretamente',
  sv: 'Boka direkt',
  hu: 'Közvetlen foglalás',
  da: 'Book direkte',
  fi: 'Varaa suoraan',
});

const DALSI_DETAILLY = L('Další detaily', 'More details', {
  de: 'Weitere Details',
  pl: 'Więcej szczegółów',
  uk: 'Більше деталей',
  'zh-Hant': '更多詳情',
  es: 'Más detalles',
  fr: 'Plus de détails',
  it: 'Altri dettagli',
  pt: 'Mais detalhes',
  sv: 'Fler detaljer',
  hu: 'További részletek',
  da: 'Flere detaljer',
  fi: 'Lisätiedot',
});

const STAV_CEKA = L('čeká', 'pending', {
  de: 'wartet',
  pl: 'czeka',
  uk: 'очікує',
  'zh-Hant': '待計入',
  es: 'pendiente',
  fr: 'en attente',
  it: 'in attesa',
  pt: 'a aguardar',
  sv: 'väntar',
  hu: 'vár',
  da: 'venter',
  fi: 'odottaa',
});

const STAV_STORNO = L('zrušeno', 'cancelled', {
  de: 'storniert',
  pl: 'anulowane',
  uk: 'скасовано',
  'zh-Hant': '已取消',
  es: 'cancelado',
  fr: 'annulé',
  it: 'annullato',
  pt: 'cancelado',
  sv: 'avbokad',
  hu: 'törölve',
  da: 'annulleret',
  fi: 'peruutettu',
});

const STAV_ZAPOCITANO = L('započítáno', 'counted', {
  de: 'angerechnet',
  pl: 'zaliczone',
  uk: 'зараховано',
  'zh-Hant': '已計入',
  es: 'contado',
  fr: 'comptabilisé',
  it: 'conteggiato',
  pt: 'contado',
  sv: 'inräknad',
  hu: 'beszámítva',
  da: 'medregnet',
  fi: 'laskettu',
});

const STAV_NEPOCITA = L('nepočítá se', 'does not count', {
  de: 'wird nicht angerechnet',
  pl: 'nie liczy się',
  uk: 'не зараховується',
  'zh-Hant': '不計入',
  es: 'no cuenta',
  fr: 'ne compte pas',
  it: 'non conta',
  pt: 'não conta',
  sv: 'räknas inte',
  hu: 'nem számít',
  da: 'tæller ikke',
  fi: 'ei lasketa',
});

const STAV_CEKA_POBYT = L('čeká na pobyt', 'waiting for stay', {
  de: 'wartet auf den Aufenthalt',
  pl: 'czeka na pobyt',
  uk: 'очікує на перебування',
  'zh-Hant': '等待入住',
  es: 'espera la estancia',
  fr: 'en attente du séjour',
  it: 'in attesa del soggiorno',
  pt: 'à espera da estadia',
  sv: 'väntar på vistelsen',
  hu: 'tartózkodásra vár',
  da: 'venter på ophold',
  fi: 'odottaa majoitusta',
});

const DOP_A_KREDIT = L('Doporučení a kredit', 'Recommendations and credit', {
  de: 'Empfehlungen und Guthaben',
  pl: 'Polecenia i kredyt',
  uk: 'Рекомендації та кредит',
  'zh-Hant': '推薦與抵用金',
  es: 'Recomendaciones y crédito',
  fr: 'Recommandations et crédit',
  it: 'Consigli e credito',
  pt: 'Recomendações e crédito',
  sv: 'Rekommendationer och kredit',
  hu: 'Ajánlások és jóváírás',
  da: 'Anbefalinger og kredit',
  fi: 'Suositukset ja hyvitys',
});

const KDO_A_KOLIK = L('kdo a kolik', 'who and how much', {
  de: 'wer und wie viel',
  pl: 'kto i ile',
  uk: 'хто і скільки',
  'zh-Hant': '推薦對象與金額',
  es: 'quién y cuánto',
  fr: 'qui et combien',
  it: 'chi e quanto',
  pt: 'quem e quanto',
  sv: 'vem och hur mycket',
  hu: 'ki és mennyi',
  da: 'hvem og hvor meget',
  fi: 'kuka ja kuinka paljon',
});

const DOP_PRITEL_1 = L('doporučený přítel', 'recommended friend', {
  de: 'empfohlener Freund',
  pl: 'polecony przyjaciel',
  uk: 'рекомендований друг',
  'zh-Hant': '位推薦的朋友',
  es: 'amigo recomendado',
  fr: 'ami recommandé',
  it: 'amico consigliato',
  pt: 'amigo recomendado',
  sv: 'rekommenderad vän',
  hu: 'ajánlott barát',
  da: 'anbefalet ven',
  fi: 'suositeltu ystävä',
});

const DOP_PRATELE = L('doporučení přátelé', 'recommended friends', {
  de: 'empfohlene Freunde',
  pl: 'poleceni przyjaciele',
  uk: 'рекомендовані друзі',
  'zh-Hant': '位推薦的朋友',
  es: 'amigos recomendados',
  fr: 'amis recommandés',
  it: 'amici consigliati',
  pt: 'amigos recomendados',
  sv: 'rekommenderade vänner',
  hu: 'ajánlott barátok',
  da: 'anbefalede venner',
  fi: 'suositellut ystävät',
});

const STAV_K_UTRATE = L('k útratě', 'to redeem', {
  de: 'zum Einlösen',
  pl: 'do wykorzystania',
  uk: 'до витрачання',
  'zh-Hant': '待折抵',
  es: 'por canjear',
  fr: 'à utiliser',
  it: 'da usare',
  pt: 'a utilizar',
  sv: 'att använda',
  hu: 'beváltható',
  da: 'til indløsning',
  fi: 'käytettäväksi',
});

/** „Tímto pobytem jste {nazev}. {pct} % platí už…“ */
const POSUN_UROVNE = L(
  'Tímto pobytem jste {nazev}. {pct} % platí už pro rezervaci, kterou uděláte teď.',
  'With this stay you are {nazev}. {pct} % already applies to the booking you make now.',
  {
    de: 'Mit diesem Aufenthalt sind Sie {nazev}. {pct} % gelten schon für die Buchung, die Sie jetzt machen.',
    pl: 'Tym pobytem jesteście {nazev}. {pct} % obowiązuje już przy rezerwacji, którą zrobicie teraz.',
    uk: 'Цим перебуванням ви {nazev}. {pct} % уже діє на бронювання, яке зробите зараз.',
    'zh-Hant': '此次住宿後您為 {nazev}。現在預訂即可享 {pct} %。',
    es: 'Con esta estancia es {nazev}. El {pct} % ya vale para la reserva que haga ahora.',
    fr: 'Avec ce séjour, vous êtes {nazev}. {pct} % s’appliquent déjà à la réservation que vous faites maintenant.',
    it: 'Con questo soggiorno siete {nazev}. Il {pct} % vale già per la prenotazione che fate ora.',
    pt: 'Com esta estadia são {nazev}. {pct} % já se aplica à reserva que fizerem agora.',
    sv: 'Med denna vistelse är ni {nazev}. {pct} % gäller redan för bokningen ni gör nu.',
    hu: 'Ezzel a tartózkodással Önök {nazev}. A {pct} % már a mostani foglalásra is érvényes.',
    da: 'Med dette ophold er I {nazev}. {pct} % gælder allerede for den booking, I laver nu.',
    fi: 'Tällä majoituksella olette {nazev}. {pct} % pätee jo varaukseen, jonka teette nyt.',
  },
);

const PRUH_NADCHAZEJICI = L('nadcházející pobyt', 'upcoming stay', {
  de: 'nächster Aufenthalt',
  pl: 'nadchodzący pobyt',
  uk: 'майбутнє проживання',
  'zh-Hant': '即將到來的住宿',
  es: 'próxima estancia',
  fr: 'séjour à venir',
  it: 'prossimo soggiorno',
  pt: 'próxima estadia',
  sv: 'kommande vistelse',
  hu: 'közelgő tartózkodás',
  da: 'kommende ophold',
  fi: 'tuleva majoitus',
});

const TLAC_REZ = L('Rezervovat', 'Book', {
  de: 'Buchen',
  pl: 'Zarezerwuj',
  uk: 'Забронювати',
  'zh-Hant': '預訂',
  es: 'Reservar',
  fr: 'Réserver',
  it: 'Prenota',
  pt: 'Reservar',
  sv: 'Boka',
  hu: 'Foglalás',
  da: 'Book',
  fi: 'Varaa',
});

const TLAC_DOP = L('Doporučit', 'Recommend', {
  de: 'Empfehlen',
  pl: 'Poleć',
  uk: 'Рекомендувати',
  'zh-Hant': '推薦',
  es: 'Recomendar',
  fr: 'Recommander',
  it: 'Consiglia',
  pt: 'Recomendar',
  sv: 'Rekommendera',
  hu: 'Ajánlás',
  da: 'Anbefal',
  fi: 'Suosittele',
});

const TLAC_DALSI = L('další pobyt · {pct} %', 'next stay · {pct} %', {
  de: 'nächster Aufenthalt · {pct} %',
  pl: 'kolejny pobyt · {pct} %',
  uk: 'наступне перебування · {pct} %',
  'zh-Hant': '下次住宿 · {pct} %',
  es: 'próxima estancia · {pct} %',
  fr: 'prochain séjour · {pct} %',
  it: 'prossimo soggiorno · {pct} %',
  pt: 'próxima estadia · {pct} %',
  sv: 'nästa vistelse · {pct} %',
  hu: 'következő tartózkodás · {pct} %',
  da: 'næste ophold · {pct} %',
  fi: 'seuraava majoitus · {pct} %',
});

const TLAC_PRITEL = L('přítel má 5 %', 'friend gets 5 %', {
  de: 'Freund erhält 5 %',
  pl: 'przyjaciel ma 5 %',
  uk: 'друг має 5 %',
  'zh-Hant': '友人享 5 %',
  es: 'el amigo tiene 5 %',
  fr: 'l’ami a 5 %',
  it: 'l’amico ha il 5 %',
  pt: 'o amigo tem 5 %',
  sv: 'vännen får 5 %',
  hu: 'a barát 5 %-ot kap',
  da: 'vennen får 5 %',
  fi: 'ystävä saa 5 %',
});

const TLAC_OBJ = L('Objednat pobyt', 'Book a stay', {
  de: 'Aufenthalt buchen',
  pl: 'Zamów pobyt',
  uk: 'Замовити проживання',
  'zh-Hant': '預訂住宿',
  es: 'Reservar estancia',
  fr: 'Réserver un séjour',
  it: 'Prenota soggiorno',
  pt: 'Reservar estadia',
  sv: 'Beställ vistelse',
  hu: 'Tartózkodás rendelése',
  da: 'Bestil ophold',
  fi: 'Tilaa majoitus',
});

const TLAC_KOLEGA = L('pro kolegu · {pct} %', 'for a colleague · {pct} %', {
  de: 'für Kollegen · {pct} %',
  pl: 'dla kolegi · {pct} %',
  uk: 'для колеги · {pct} %',
  'zh-Hant': '給同事 · {pct} %',
  es: 'para un colega · {pct} %',
  fr: 'pour un collègue · {pct} %',
  it: 'per un collega · {pct} %',
  pt: 'para um colega · {pct} %',
  sv: 'för kollega · {pct} %',
  hu: 'kollégának · {pct} %',
  da: 'til kollega · {pct} %',
  fi: 'kollegalle · {pct} %',
});

const TLAC_FIRMA5 = L('firma má 5 %', 'company gets 5 %', {
  de: 'Firma erhält 5 %',
  pl: 'firma ma 5 %',
  uk: 'фірма має 5 %',
  'zh-Hant': '公司享 5 %',
  es: 'la empresa tiene 5 %',
  fr: 'l’entreprise a 5 %',
  it: 'l’azienda ha il 5 %',
  pt: 'a empresa tem 5 %',
  sv: 'företaget får 5 %',
  hu: 'a cég 5 %-ot kap',
  da: 'firmaet får 5 %',
  fi: 'yritys saa 5 %',
});

const TLAC_PRO_SEBE = L('Rezervovat pro sebe', 'Book for yourself', {
  de: 'Für sich selbst buchen',
  pl: 'Zarezerwuj dla siebie',
  uk: 'Забронювати для себе',
  'zh-Hant': '為自己預訂',
  es: 'Reservar para usted',
  fr: 'Réserver pour vous',
  it: 'Prenota per voi',
  pt: 'Reservar para vocês',
  sv: 'Boka åt er själva',
  hu: 'Foglalás maguknak',
  da: 'Book til jer selv',
  fi: 'Varatkaa itsellenne',
});

const TLAC_PRVNI = L('váš 1. pobyt 5 %', 'your 1st stay 5 %', {
  de: 'Ihr 1. Aufenthalt 5 %',
  pl: 'Wasz 1. pobyt 5 %',
  uk: 'ваше 1-ше перебування 5 %',
  'zh-Hant': '您的首次住宿 5 %',
  es: 'su 1.ª estancia 5 %',
  fr: 'votre 1er séjour 5 %',
  it: 'il vostro 1° soggiorno 5 %',
  pt: 'a vossa 1.ª estadia 5 %',
  sv: 'er 1:a vistelse 5 %',
  hu: 'az Önök 1. tartózkodása 5 %',
  da: 'jeres 1. ophold 5 %',
  fi: '1. majoituksenne 5 %',
});

const DOPORUCITEL_UROVEN = L('Doporučitel', 'Referrer', {
  de: 'Empfehlungsgeber',
  pl: 'Polecający',
  uk: 'Рекомендувач',
  'zh-Hant': '推薦人',
  es: 'Recomendador',
  fr: 'Parrain',
  it: 'Segnalatore',
  pt: 'Recomendador',
  sv: 'Rekommendatör',
  hu: 'Ajánló',
  da: 'Anbefaler',
  fi: 'Suosittelija',
});

const PRUH_VASE = L('vaše pobyty', 'your stays', {
  de: 'Ihre Aufenthalte',
  pl: 'wasze pobyty',
  uk: 'ваші проживання',
  'zh-Hant': '您的住宿',
  es: 'sus estancias',
  fr: 'vos séjours',
  it: 'i vostri soggiorni',
  pt: 'as vossas estadias',
  sv: 'era vistelser',
  hu: 'az Önök tartózkodásai',
  da: 'jeres ophold',
  fi: 'majoituksenne',
});

const PRUH_TENTO = L('tento pobyt', 'this stay', {
  de: 'dieser Aufenthalt',
  pl: 'ten pobyt',
  uk: 'це проживання',
  'zh-Hant': '本次住宿',
  es: 'esta estancia',
  fr: 'ce séjour',
  it: 'questo soggiorno',
  pt: 'esta estadia',
  sv: 'denna vistelse',
  hu: 'ez a tartózkodás',
  da: 'dette ophold',
  fi: 'tämä majoitus',
});

const PRUH_ZBYVA = L('zbývá {kc}', '{kc} left', {
  de: 'es fehlen {kc}',
  pl: 'brakuje {kc}',
  uk: 'лишається {kc}',
  'zh-Hant': '還差 {kc}',
  es: 'faltan {kc}',
  fr: 'il reste {kc}',
  it: 'mancano {kc}',
  pt: 'faltam {kc}',
  sv: '{kc} kvar',
  hu: 'még {kc}',
  da: '{kc} mangler',
  fi: 'jäljellä {kc}',
});

const DOP_POPIS = L(
  'Doporučitel · doporučujete VIVIEN přátelům a známým.',
  'Referrer · you recommend VIVIEN to friends and colleagues.',
  {
    de: 'Empfehlungsgeber · Sie empfehlen VIVIEN Freunden und Bekannten.',
    pl: 'Polecający · polecacie VIVIEN przyjaciołom i znajomym.',
    uk: 'Рекомендувач · рекомендуєте VIVIEN друзям і знайомим.',
    'zh-Hant': '推薦人 · 您向親友推薦 VIVIEN。',
    es: 'Recomendador · recomienda VIVIEN a amigos y conocidos.',
    fr: 'Parrain · vous recommandez VIVIEN à vos proches.',
    it: 'Segnalatore · consigliate VIVIEN ad amici e conoscenti.',
    pt: 'Recomendador · recomenda a VIVIEN a amigos e conhecidos.',
    sv: 'Rekommendatör · ni rekommenderar VIVIEN till vänner.',
    hu: 'Ajánló · VIVIEN-t ajánlják barátoknak és ismerősöknek.',
    da: 'Anbefaler · I anbefaler VIVIEN til venner og bekendte.',
    fi: 'Suosittelija · suosittelette VIVIENiä ystäville.',
  },
);

const UTRATA = L('Útrata u nás: {kc}', 'Spent with us: {kc}', {
  de: 'Bisher bei uns ausgegeben: {kc}',
  pl: 'Wydatki u nas: {kc}',
  uk: 'Витрачено у нас: {kc}',
  'zh-Hant': '您在我們這裡的消費：{kc}',
  es: 'Gasto con nosotros: {kc}',
  fr: 'Dépenses chez nous : {kc}',
  it: 'Spesa da noi: {kc}',
  pt: 'Gasto connosco: {kc}',
  sv: 'Utgifter hos oss: {kc}',
  hu: 'Nálunk költött összeg: {kc}',
  da: 'Forbrug hos os: {kc}',
  fi: 'Kulutuksenne meillä: {kc}',
});

const DO_UROVNE = L(
  'Do úrovně {nazev} ({pct} %) chybí {kc}',
  '{kc} left to reach {nazev} ({pct} %)',
  {
    de: 'Bis Stufe {nazev} ({pct} %) fehlen {kc}',
    pl: 'Do poziomu {nazev} ({pct} %) brakuje {kc}',
    uk: 'До рівня {nazev} ({pct} %) бракує {kc}',
    'zh-Hant': '距離等級 {nazev}（{pct} %）還差 {kc}',
    es: 'Para el nivel {nazev} ({pct} %) faltan {kc}',
    fr: 'Il manque {kc} pour le niveau {nazev} ({pct} %)',
    it: 'Mancano {kc} per il livello {nazev} ({pct} %)',
    pt: 'Faltam {kc} para o nível {nazev} ({pct} %)',
    sv: '{kc} kvar till nivån {nazev} ({pct} %)',
    hu: 'A(z) {nazev} szinthez ({pct} %) még {kc} hiányzik',
    da: '{kc} mangler til niveauet {nazev} ({pct} %)',
    fi: 'Tasoon {nazev} ({pct} %) puuttuu {kc}',
  },
);

const NEJVYSSI = L('Nejvyšší úroveň', 'Highest level', {
  de: 'Höchste Stufe',
  pl: 'Najwyższy poziom',
  uk: 'Найвищий рівень',
  'zh-Hant': '最高等級',
  es: 'Nivel más alto',
  fr: 'Niveau le plus élevé',
  it: 'Livello più alto',
  pt: 'Nível mais alto',
  sv: 'Högsta nivå',
  hu: 'Legmagasabb szint',
  da: 'Højeste niveau',
  fi: 'Korkein taso',
});

const NADCH = L('Nadcházející pobyt', 'Upcoming stay', {
  de: 'Bevorstehender Aufenthalt',
  pl: 'Nadchodzący pobyt',
  uk: 'Найближче перебування',
  'zh-Hant': '即將到來的住宿',
  es: 'Próxima estancia',
  fr: 'Séjour à venir',
  it: 'Soggiorno in arrivo',
  pt: 'Próxima estadia',
  sv: 'Kommande vistelse',
  hu: 'Közelgő tartózkodás',
  da: 'Kommende ophold',
  fi: 'Tuleva majoitus',
});

const PRAVE_BYDLI = L('Právě u nás bydlíte', 'You are staying with us', {
  de: 'Sie wohnen gerade bei uns',
  pl: 'Właśnie u nas mieszkacie',
  uk: 'Саме зараз ви в нас',
  'zh-Hant': '您目前正在入住',
  es: 'Ahora se aloja con nosotros',
  fr: 'Vous séjournez chez nous',
  it: 'State soggiornando da noi',
  pt: 'Estão a ficar connosco',
  sv: 'Ni bor hos oss just nu',
  hu: 'Éppen nálunk tartózkodnak',
  da: 'I bor hos os lige nu',
  fi: 'Olette juuri majoittumassa meillä',
});

const NADCH_F = L('Nadcházející pobyty', 'Upcoming stays', {
  de: 'Bevorstehende Aufenthalte',
  pl: 'Nadchodzące pobyty',
  uk: 'Найближчі перебування',
  'zh-Hant': '即將到來的住宿',
  es: 'Próximas estancias',
  fr: 'Séjours à venir',
  it: 'Soggiorni in arrivo',
  pt: 'Próximas estadias',
  sv: 'Kommande vistelser',
  hu: 'Közelgő tartózkodások',
  da: 'Kommende ophold',
  fi: 'Tulevat majoitukset',
});

const MUJ_PRUVODCE = L('Můj průvodce', 'My guide', {
  de: 'Mein Gäste-Guide',
  pl: 'Mój przewodnik',
  uk: 'Мій путівник',
  'zh-Hant': '我的指南',
  es: 'Mi guía',
  fr: 'Mon guide',
  it: 'La mia guida',
  pt: 'O meu guia',
  sv: 'Min guide',
  hu: 'Az útmutatóm',
  da: 'Min guide',
  fi: 'Oppaanne',
});

const PRUVODCE_PODNADPIS = L('Adresa, příjezd, kódy', 'Address, arrival, codes', {
  de: 'Adresse, Anreise, Codes',
  pl: 'Adres, przyjazd, kody',
  uk: 'Адреса, приїзд, коди',
  'zh-Hant': '地址、抵達、密碼',
  es: 'Dirección, llegada, códigos',
  fr: 'Adresse, arrivée, codes',
  it: 'Indirizzo, arrivo, codici',
  pt: 'Morada, chegada, códigos',
  sv: 'Adress, ankomst, koder',
  hu: 'Cím, érkezés, kódok',
  da: 'Adresse, ankomst, koder',
  fi: 'Osoite, saapuminen, koodit',
});

const MOJE_POBYTY = L('Moje pobyty', 'My stays', {
  de: 'Meine Aufenthalte',
  pl: 'Moje pobyty',
  uk: 'Мої перебування',
  'zh-Hant': '我的住宿',
  es: 'Mis estancias',
  fr: 'Mes séjours',
  it: 'I miei soggiorni',
  pt: 'As minhas estadias',
  sv: 'Mina vistelser',
  hu: 'Tartózkodásaim',
  da: 'Mine ophold',
  fi: 'Majoituksenne',
});

const OBJ_POBYTY = L('Objednané pobyty', 'Booked stays', {
  de: 'Gebuchte Aufenthalte',
  pl: 'Zamówione pobyty',
  uk: 'Замовлені перебування',
  'zh-Hant': '已預訂住宿',
  es: 'Estancias reservadas',
  fr: 'Séjours réservés',
  it: 'Soggiorni prenotati',
  pt: 'Estadias reservadas',
  sv: 'Beställda vistelser',
  hu: 'Megrendelt tartózkodások',
  da: 'Bestilte ophold',
  fi: 'Tilatut majoitukset',
});

const FAKT = L('Fakturační údaje', 'Billing details', {
  de: 'Rechnungsdaten',
  pl: 'Dane do faktury',
  uk: 'Платіжні дані',
  'zh-Hant': '帳單資料',
  es: 'Datos de facturación',
  fr: 'Coordonnées de facturation',
  it: 'Dati di fatturazione',
  pt: 'Dados de faturação',
  sv: 'Faktureringsuppgifter',
  hu: 'Számlázási adatok',
  da: 'Faktureringsoplysninger',
  fi: 'Laskutustiedot',
});

const FAKT_POZN = L(
  'Fakturu vám pošleme po každém pobytu.',
  'We will send you an invoice after each stay.',
  {
    de: 'Die Rechnung senden wir Ihnen nach jedem Aufenthalt.',
    pl: 'Fakturę wyślemy po każdym pobycie.',
    uk: 'Рахунок надішлемо після кожного перебування.',
    'zh-Hant': '每次住宿後我們會寄上發票。',
    es: 'Le enviaremos la factura después de cada estancia.',
    fr: 'Nous vous enverrons la facture après chaque séjour.',
    it: 'Vi invieremo la fattura dopo ogni soggiorno.',
    pt: 'Enviaremos a fatura após cada estadia.',
    sv: 'Vi skickar fakturan efter varje vistelse.',
    hu: 'A számlát minden tartózkodás után elküldjük.',
    da: 'Vi sender fakturaen efter hvert ophold.',
    fi: 'Lähetämme laskun jokaisen majoituksen jälkeen.',
  },
);

const DOPORUCENI = L('Doporučení · detaily', 'Referrals · details', {
  de: 'Empfehlungen · Details',
  pl: 'Polecenia · szczegóły',
  uk: 'Рекомендації · деталі',
  'zh-Hant': '推薦 · 詳情',
  es: 'Recomendaciones · detalles',
  fr: 'Parrainages · détails',
  it: 'Segnalazioni · dettagli',
  pt: 'Recomendações · detalhes',
  sv: 'Rekommendationer · detaljer',
  hu: 'Ajánlások · részletek',
  da: 'Anbefalinger · detaljer',
  fi: 'Suosittelut · tiedot',
});

const MOJE_DOP = L('Moje doporučení', 'My referrals', {
  de: 'Meine Empfehlungen',
  pl: 'Moje polecenia',
  uk: 'Мої рекомендації',
  'zh-Hant': '我的推薦',
  es: 'Mis recomendaciones',
  fr: 'Mes parrainages',
  it: 'Le mie segnalazioni',
  pt: 'As minhas recomendações',
  sv: 'Mina rekommendationer',
  hu: 'Ajánlásaim',
  da: 'Mine anbefalinger',
  fi: 'Suositteluni',
});

const PRATELE_PRIJELI = L('přátelé přijeli', 'friends stayed', {
  de: 'Freunde waren da',
  pl: 'przyjaciele przyjechali',
  uk: 'друзі приїхали',
  'zh-Hant': '好友已入住',
  es: 'amigos se alojaron',
  fr: 'amis sont venus',
  it: 'amici sono arrivati',
  pt: 'amigos ficaram',
  sv: 'vänner bodde här',
  hu: 'barátok érkeztek',
  da: 'venner boede her',
  fi: 'ystäviä majoittui',
});

const VAS_KREDIT = L('váš kredit', 'your credit', {
  de: 'Ihr Guthaben',
  pl: 'Wasz kredyt',
  uk: 'ваш кредит',
  'zh-Hant': '您的點數',
  es: 'su crédito',
  fr: 'votre crédit',
  it: 'il vostro credito',
  pt: 'o vosso crédito',
  sv: 'er kredit',
  hu: 'az Önök kreditje',
  da: 'jeres kredit',
  fi: 'krediittinne',
});

const MUJ_ODKAZ = L('Můj odkaz', 'My link', {
  de: 'Mein Link',
  pl: 'Mój link',
  uk: 'Моє посилання',
  'zh-Hant': '我的連結',
  es: 'Mi enlace',
  fr: 'Mon lien',
  it: 'Il mio link',
  pt: 'O meu link',
  sv: 'Min länk',
  hu: 'Az ajánlólinkem',
  da: 'Mit link',
  fi: 'Linkkinne',
});

const POSLAT_EMAIL = L('Poslat e-mailem', 'Send by e-mail', {
  de: 'Per E-Mail senden',
  pl: 'Wyślij e-mailem',
  uk: 'Надіслати е-поштою',
  'zh-Hant': '用電子郵件傳送',
  es: 'Enviar por correo',
  fr: 'Envoyer par e-mail',
  it: 'Invia per e-mail',
  pt: 'Enviar por e-mail',
  sv: 'Skicka via e-post',
  hu: 'Küldés e-mailben',
  da: 'Send pr. e-mail',
  fi: 'Lähetä sähköpostilla',
});

const POSLAT_WA = L('Poslat přes WhatsApp', 'Send via WhatsApp', {
  de: 'Per WhatsApp senden',
  pl: 'Wyślij przez WhatsApp',
  uk: 'Надіслати через WhatsApp',
  'zh-Hant': '透過 WhatsApp 傳送',
  es: 'Enviar por WhatsApp',
  fr: 'Envoyer via WhatsApp',
  it: 'Invia via WhatsApp',
  pt: 'Enviar pelo WhatsApp',
  sv: 'Skicka via WhatsApp',
  hu: 'Küldés WhatsAppon',
  da: 'Send på WhatsApp',
  fi: 'Lähetä WhatsAppilla',
});

const KOPIE = L('Kopírovat odkaz', 'Copy link', {
  de: 'Link kopieren',
  pl: 'Kopiuj link',
  uk: 'Скопіювати посилання',
  'zh-Hant': '複製連結',
  es: 'Copiar enlace',
  fr: 'Copier le lien',
  it: 'Copia link',
  pt: 'Copiar link',
  sv: 'Kopiera länk',
  hu: 'Link másolása',
  da: 'Kopiér link',
  fi: 'Kopioi linkki',
});

const PRATELE = L('Přátelé', 'Friends', {
  de: 'Freunde',
  pl: 'Przyjaciele',
  uk: 'Друзі',
  'zh-Hant': '好友',
  es: 'Amigos',
  fr: 'Amis',
  it: 'Amici',
  pt: 'Amigos',
  sv: 'Vänner',
  hu: 'Barátok',
  da: 'Venner',
  fi: 'Ystävät',
});

const KREDIT = L('Kredit', 'Credit', {
  de: 'Guthaben',
  pl: 'Kredyt',
  uk: 'Кредит',
  'zh-Hant': '點數',
  es: 'Crédito',
  fr: 'Crédit',
  it: 'Credito',
  pt: 'Crédito',
  sv: 'Kredit',
  hu: 'Kredit',
  da: 'Kredit',
  fi: 'Krediitti',
});

const CEKA = L('čeká', 'pending', {
  de: 'wartet',
  pl: 'czeka',
  uk: 'очікує',
  'zh-Hant': '待入帳',
  es: 'en espera',
  fr: 'en attente',
  it: 'in attesa',
  pt: 'a aguardar',
  sv: 'väntar',
  hu: 'vár',
  da: 'venter',
  fi: 'odottaa',
});

const PRIJELI = L('přijeli', 'arrived', {
  de: 'angekommen',
  pl: 'przyjechali',
  uk: 'приїхали',
  'zh-Hant': '已入住',
  es: 'llegaron',
  fr: 'arrivés',
  it: 'arrivati',
  pt: 'chegaram',
  sv: 'anlände',
  hu: 'megérkeztek',
  da: 'ankommet',
  fi: 'saapuneet',
});

const KC_CEKA = L('Kč čeká', 'Kč pending', {
  de: 'Kč wartet',
  pl: 'Kč czeka',
  uk: 'Kč очікує',
  'zh-Hant': 'Kč 待入帳',
  es: 'Kč en espera',
  fr: 'Kč en attente',
  it: 'Kč in attesa',
  pt: 'Kč a aguardar',
  sv: 'Kč väntar',
  hu: 'Kč vár',
  da: 'Kč venter',
  fi: 'Kč odottaa',
});

const KC_KREDIT = L('Kč kredit', 'Kč credit', {
  de: 'Kč Guthaben',
  pl: 'Kč kredyt',
  uk: 'Kč кредит',
  'zh-Hant': 'Kč 點數',
  es: 'Kč crédito',
  fr: 'Kč crédit',
  it: 'Kč credito',
  pt: 'Kč crédito',
  sv: 'Kč kredit',
  hu: 'Kč kredit',
  da: 'Kč kredit',
  fi: 'Kč krediitti',
});

const KREDIT_NA_POBYT = L('kredit na váš příští pobyt', 'credit towards your next stay', {
  de: 'Guthaben für Ihren nächsten Aufenthalt',
  pl: 'kredyt na następny pobyt',
  uk: 'кредит на ваше наступне проживання',
  'zh-Hant': '點數可用於下次入住',
  es: 'crédito para su próxima estancia',
  fr: 'crédit pour votre prochain séjour',
  it: 'credito per il prossimo soggiorno',
  pt: 'crédito para a próxima estadia',
  sv: 'kredit för er nästa vistelse',
  hu: 'kredit a következő tartózkodásra',
  da: 'kredit til jeres næste ophold',
  fi: 'krediitti seuraavaan yöpymiseen',
});

const POUZIT_NA_POBYT = L('Použít na pobyt ›', 'Use on a stay ›', {
  de: 'Für einen Aufenthalt nutzen ›',
  pl: 'Użyć na pobyt ›',
  uk: 'Використати на проживання ›',
  'zh-Hant': '用於入住 ›',
  es: 'Usar en una estancia ›',
  fr: 'Utiliser pour un séjour ›',
  it: 'Usare per un soggiorno ›',
  pt: 'Usar numa estadia ›',
  sv: 'Använd för en vistelse ›',
  hu: 'Felhasználás tartózkodásra ›',
  da: 'Brug til et ophold ›',
  fi: 'Käytä yöpymiseen ›',
});

const PLATI_DO = L('Platí do {datum}.', 'Valid until {datum}.', {
  de: 'Gültig bis {datum}.',
  pl: 'Ważny do {datum}.',
  uk: 'Діє до {datum}.',
  'zh-Hant': '有效期至 {datum}。',
  es: 'Válido hasta el {datum}.',
  fr: 'Valable jusqu’au {datum}.',
  it: 'Valido fino al {datum}.',
  pt: 'Válido até {datum}.',
  sv: 'Gäller till {datum}.',
  hu: 'Érvényes eddig: {datum}.',
  da: 'Gyldig til {datum}.',
  fi: 'Voimassa {datum} asti.',
});

const ODECTE_SE = L('odečte se z příštího pobytu', 'comes off your next stay', {
  de: 'wird vom nächsten Aufenthalt abgezogen',
  pl: 'odejmie się od następnego pobytu',
  uk: 'відніметься від наступного проживання',
  'zh-Hant': '將從下次入住扣除',
  es: 'se descuenta de la próxima estancia',
  fr: 'sera déduit du prochain séjour',
  it: 'si scala dal prossimo soggiorno',
  pt: 'desconta-se da próxima estadia',
  sv: 'dras av från nästa vistelse',
  hu: 'levonjuk a következő tartózkodásból',
  da: 'trækkes fra næste ophold',
  fi: 'vähennetään seuraavasta yöpymisestä',
});

const K_VYPLATE = L('k výplatě', 'to pay out', {
  de: 'zur Auszahlung',
  pl: 'do wypłaty',
  uk: 'до виплати',
  'zh-Hant': '可提領',
  es: 'para cobrar',
  fr: 'à verser',
  it: 'da ricevere',
  pt: 'a receber',
  sv: 'att betala ut',
  hu: 'kifizetésre',
  da: 'til udbetaling',
  fi: 'nostettavissa',
});

const VYPLACENO = L('vyplaceno', 'paid out', {
  de: 'ausgezahlt',
  pl: 'wypłacono',
  uk: 'виплачено',
  'zh-Hant': '已提領',
  es: 'pagado',
  fr: 'versé',
  it: 'pagato',
  pt: 'pago',
  sv: 'utbetalt',
  hu: 'kifizetve',
  da: 'udbetalt',
  fi: 'maksettu',
});

const POZADAT = L('Požádat o výplatu', 'Request payout', {
  de: 'Auszahlung anfordern',
  pl: 'Poproś o wypłatę',
  uk: 'Попросити виплату',
  'zh-Hant': '申請提領',
  es: 'Pedir el pago',
  fr: 'Demander le versement',
  it: 'Chiedere il pagamento',
  pt: 'Pedir o pagamento',
  sv: 'Begär utbetalning',
  hu: 'Kifizetés kérése',
  da: 'Anmod om udbetaling',
  fi: 'Pyydä maksua',
});

const REZERVOVAT = L('Rezervovat pobyt', 'Book a stay', {
  de: 'Aufenthalt buchen',
  pl: 'Zarezerwuj pobyt',
  uk: 'Забронювати перебування',
  'zh-Hant': '預訂住宿',
  es: 'Reservar estancia',
  fr: 'Réserver un séjour',
  it: 'Prenota un soggiorno',
  pt: 'Reservar estadia',
  sv: 'Boka vistelse',
  hu: 'Tartózkodás foglalása',
  da: 'Book ophold',
  fi: 'Varaa majoitus',
});

const DOPORUCIT = L('Doporučit přátelům', 'Recommend to friends', {
  de: 'Freunden empfehlen',
  pl: 'Poleć przyjaciołom',
  uk: 'Рекомендувати друзям',
  'zh-Hant': '推薦給好友',
  es: 'Recomendar a amigos',
  fr: 'Recommander à des amis',
  it: 'Consiglia ad amici',
  pt: 'Recomendar a amigos',
  sv: 'Rekommendera till vänner',
  hu: 'Ajánlás barátoknak',
  da: 'Anbefal til venner',
  fi: 'Suosittele ystäville',
});

const OBJEDNAT = L('Objednat pobyt pro kolegu', 'Book a stay for a colleague', {
  de: 'Aufenthalt für Kollegen buchen',
  pl: 'Zamów pobyt dla kolegi',
  uk: 'Замовити перебування для колеги',
  'zh-Hant': '為同事預訂住宿',
  es: 'Reservar estancia para un colega',
  fr: 'Réserver un séjour pour un collègue',
  it: 'Prenota un soggiorno per un collega',
  pt: 'Reservar estadia para um colega',
  sv: 'Beställ vistelse för en kollega',
  hu: 'Tartózkodás rendelése kollégának',
  da: 'Bestil ophold til en kollega',
  fi: 'Tilaa majoitus kollegalle',
});

const DOPORUCIT_KRATKE = L('Doporučit', 'Recommend', {
  de: 'Empfehlen',
  pl: 'Poleć',
  uk: 'Рекомендувати',
  'zh-Hant': '推薦',
  es: 'Recomendar',
  fr: 'Recommander',
  it: 'Consiglia',
  pt: 'Recomendar',
  sv: 'Rekommendera',
  hu: 'Ajánlás',
  da: 'Anbefal',
  fi: 'Suosittele',
});

const PRAZDNE_POBYTY = L(
  'Zatím tu nemáte žádný pobyt. Až si rezervujete, uvidíte ho tady.',
  'You have no stays here yet. When you book, it will show up here.',
  {
    de: 'Sie haben hier noch keinen Aufenthalt. Nach der Buchung erscheint er hier.',
    pl: 'Nie macie tu jeszcze żadnego pobytu. Po rezerwacji zobaczycie go tutaj.',
    uk: 'Тут ще немає перебування. Після бронювання воно з’явиться тут.',
    'zh-Hant': '您還沒有住宿紀錄。預訂後會顯示在這裡。',
    es: 'Aún no tiene ninguna estancia aquí. Cuando reserve, la verá aquí.',
    fr: 'Vous n’avez encore aucun séjour ici. Après réservation, il apparaîtra ici.',
    it: 'Non avete ancora soggiorni qui. Dopo la prenotazione li vedrete qui.',
    pt: 'Ainda não têm nenhuma estadia aqui. Depois de reservarem, aparece aqui.',
    sv: 'Ni har inga vistelser här ännu. Efter bokning syns de här.',
    hu: 'Itt még nincs tartózkodásuk. Foglalás után itt jelenik meg.',
    da: 'I har endnu ingen ophold her. Efter booking vises det her.',
    fi: 'Teillä ei ole vielä majoituksia täällä. Varauksen jälkeen ne näkyvät tässä.',
  },
);

const PRAZDNE_PRATELE = L(
  'Zatím tu nejsou žádní přátelé. Pošlete svůj odkaz a uvidíte je tady.',
  'No friends here yet. Share your link and they will appear here.',
  {
    de: 'Noch keine Freunde hier. Teilen Sie Ihren Link, dann erscheinen sie hier.',
    pl: 'Nie ma tu jeszcze przyjaciół. Wyślijcie link, a pojawią się tutaj.',
    uk: 'Друзів поки немає. Надішліть посилання — і вони з’являться тут.',
    'zh-Hant': '還沒有好友。分享您的連結後，他們會出現在這裡。',
    es: 'Aún no hay amigos aquí. Envíe su enlace y aparecerán aquí.',
    fr: 'Pas encore d’amis ici. Envoyez votre lien et ils apparaîtront ici.',
    it: 'Non ci sono ancora amici. Inviate il link e li vedrete qui.',
    pt: 'Ainda não há amigos aqui. Enviem o link e eles aparecem aqui.',
    sv: 'Inga vänner här ännu. Dela er länk så syns de här.',
    hu: 'Itt még nincsenek barátok. Küldjék el a linket, és itt jelennek meg.',
    da: 'Ingen venner her endnu. Del jeres link, så vises de her.',
    fi: 'Ystäviä ei ole vielä. Jakakaa linkki, niin he näkyvät tässä.',
  },
);

const PRAZDNE_KREDIT = L(
  'Kredit zatím nemáte. Přijede-li někdo přes váš odkaz, uvidíte ho tady.',
  'You have no credit yet. When someone arrives via your link, it will show here.',
  {
    de: 'Noch kein Guthaben. Kommt jemand über Ihren Link, erscheint es hier.',
    pl: 'Nie macie jeszcze kredytu. Gdy ktoś przyjedzie z Waszego linku, zobaczycie go tutaj.',
    uk: 'Кредиту поки немає. Коли хтось приїде за вашим посиланням, він з’явиться тут.',
    'zh-Hant': '您還沒有點數。有人透過您的連結入住後，會顯示在這裡。',
    es: 'Aún no tiene crédito. Cuando alguien llegue con su enlace, lo verá aquí.',
    fr: 'Pas encore de crédit. Quand quelqu’un viendra via votre lien, il apparaîtra ici.',
    it: 'Non avete ancora credito. Quando qualcuno arriverà dal vostro link, lo vedrete qui.',
    pt: 'Ainda não têm crédito. Quando alguém chegar pelo vosso link, aparece aqui.',
    sv: 'Ingen kredit ännu. När någon kommer via er länk syns den här.',
    hu: 'Még nincs kreditjük. Ha valaki az Önök linkjén keresztül érkezik, itt jelenik meg.',
    da: 'Ingen kredit endnu. Når nogen kommer via jeres link, vises den her.',
    fi: 'Krediittiä ei ole vielä. Kun joku saapuu linkillänne, se näkyy tässä.',
  },
);

const ZADNA_KARTA = L(
  'Tuto kartu se nepodařilo otevřít.',
  'This card could not be opened.',
  {
    de: 'Diese Karte ließ sich nicht öffnen.',
    pl: 'Nie udało się otworzyć tej karty.',
    uk: 'Цю картку не вдалося відкрити.',
    'zh-Hant': '無法開啟此卡片。',
    es: 'No se pudo abrir esta tarjeta.',
    fr: 'Cette carte n’a pas pu être ouverte.',
    it: 'Non è stato possibile aprire questa carta.',
    pt: 'Não foi possível abrir este cartão.',
    sv: 'Det gick inte att öppna det här kortet.',
    hu: 'Ezt a kártyát nem sikerült megnyitni.',
    da: 'Dette kort kunne ikke åbnes.',
    fi: 'Tätä korttia ei voitu avata.',
  },
);

const ZKopieOK = L('Odkaz je ve schránce.', 'Link copied.', {
  de: 'Link kopiert.',
  pl: 'Link skopiowany.',
  uk: 'Посилання скопійовано.',
  'zh-Hant': '已複製連結。',
  es: 'Enlace copiado.',
  fr: 'Lien copié.',
  it: 'Link copiato.',
  pt: 'Link copiado.',
  sv: 'Länken kopierad.',
  hu: 'Link másolva.',
  da: 'Link kopieret.',
  fi: 'Linkki kopioitu.',
});

const VYPLATA_OK = L(
  'Žádost o výplatu bereme na vědomí. Ozveme se vám.',
  'We have noted your payout request. We will get back to you.',
  {
    de: 'Ihre Auszahlungsanfrage haben wir notiert. Wir melden uns.',
    pl: 'Odnotowaliśmy prośbę o wypłatę. Odezwiemy się.',
    uk: 'Запит на виплату прийнято. Ми з вами зв’яжемося.',
    'zh-Hant': '我們已記下您的提領申請，會再與您聯絡。',
    es: 'Hemos anotado su solicitud de pago. Nos pondremos en contacto.',
    fr: 'Nous avons noté votre demande de versement. Nous vous recontacterons.',
    it: 'Abbiamo preso nota della richiesta di pagamento. Vi ricontatteremo.',
    pt: 'Registámos o pedido de pagamento. Entraremos em contacto.',
    sv: 'Vi har noterat er utbetalningsbegäran. Vi hör av oss.',
    hu: 'A kifizetési kérelmet rögzítettük. Jelentkezünk.',
    da: 'Vi har noteret jeres udbetalingsanmodning. Vi vender tilbage.',
    fi: 'Maksopyyntönne on kirjattu. Palaamme asiaan.',
  },
);

function fill(tpl: string, map: Record<string, string>): string {
  let s = tpl;
  for (const [k, v] of Object.entries(map)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

export function klubTexty(lang: GuideLang) {
  return {
    klub: t(KLUB, lang),
    sleva: (pct: number) => fill(t(SLEVA, lang), { pct: String(Math.max(5, pct || 0)) }),
    slevaKarticka: t(SLEVA_KARTICKA, lang),
    slevaPrimy: t(SLEVA_PRIMY, lang),
    slevaTento: t(SLEVA_TENTO, lang),
    tlacRezervovatNaprimo: t(TLAC_REZ_NAPRIMO, lang),
    dalsiDetaily: t(DALSI_DETAILLY, lang),
    stavCeka: t(STAV_CEKA, lang),
    stavStorno: t(STAV_STORNO, lang),
    stavZapocitano: t(STAV_ZAPOCITANO, lang),
    stavNepocita: t(STAV_NEPOCITA, lang),
    stavCekaPobyt: t(STAV_CEKA_POBYT, lang),
    stavKUtrate: t(STAV_K_UTRATE, lang),
    doporuceniAKredit: t(DOP_A_KREDIT, lang),
    kdoAKolik: t(KDO_A_KOLIK, lang),
    doporucenyPritel: t(DOP_PRITEL_1, lang),
    doporuceniPratele: t(DOP_PRATELE, lang),
    prekladStavPratele: (raw: string) => {
      const s = (raw || '').trim();
      if (/čeká na pobyt/i.test(s)) return t(STAV_CEKA_POBYT, lang);
      if (/k útratě/i.test(s)) return t(STAV_K_UTRATE, lang);
      if (/přijel/i.test(s)) {
        if (lang === 'cs') return s;
        if (lang === 'de') return s.replace(/přijel[ai]?/gi, 'angekommen');
        return s.replace(/přijel[ai]?/gi, 'arrived');
      }
      return s;
    },
    prekladPodnadpis: (raw: string) => {
      const s = (raw || '').trim();
      if (!s) return s;
      if (/adresa,\s*příjezd,\s*kódy/i.test(s)) {
        return s.replace(/adresa,\s*příjezd,\s*kódy/gi, t(PRUVODCE_PODNADPIS, lang));
      }
      return s;
    },
    pruvodcePodnadpis: t(PRUVODCE_PODNADPIS, lang),
    posunUrovne: (nazev: string, pct: number) =>
      fill(t(POSUN_UROVNE, lang), { nazev, pct: String(pct) }),
    dopPopis: t(DOP_POPIS, lang),
    utrata: (kc: string) => fill(t(UTRATA, lang), { kc }),
    doUrovne: (nazev: string, pct: number, kc: string) =>
      fill(t(DO_UROVNE, lang), { nazev, pct: String(pct), kc }),
    pruhVasePobyty: t(PRUH_VASE, lang),
    pruhTentoPobyt: t(PRUH_TENTO, lang),
    pruhNadchazejici: t(PRUH_NADCHAZEJICI, lang),
    pruhZbyva: (kc: string) => fill(t(PRUH_ZBYVA, lang), { kc }),
    tlacRezervovat: t(TLAC_REZ, lang),
    tlacDoporucit: t(TLAC_DOP, lang),
    tlacDalsiPobyt: (pct: number) => fill(t(TLAC_DALSI, lang), { pct: String(pct) }),
    tlacPritel: t(TLAC_PRITEL, lang),
    tlacObjednat: t(TLAC_OBJ, lang),
    tlacKolega: (pct: number) => fill(t(TLAC_KOLEGA, lang), { pct: String(pct) }),
    tlacFirma5: t(TLAC_FIRMA5, lang),
    tlacProSebe: t(TLAC_PRO_SEBE, lang),
    tlacPrvni: t(TLAC_PRVNI, lang),
    doporucitelUroven: t(DOPORUCITEL_UROVEN, lang),
    nejvyssi: t(NEJVYSSI, lang),
    nadchazejici: t(NADCH, lang),
    nadchazejiciFirma: t(NADCH_F, lang),
    praveBydli: t(PRAVE_BYDLI, lang),
    mujPruvodce: t(MUJ_PRUVODCE, lang),
    mojePobyty: t(MOJE_POBYTY, lang),
    objednanePobyty: t(OBJ_POBYTY, lang),
    fakturace: t(FAKT, lang),
    fakturacePozn: t(FAKT_POZN, lang),
    doporuceni: t(DOPORUCENI, lang),
    mojeDoporuceni: t(MOJE_DOP, lang),
    pratelePrijeli: t(PRATELE_PRIJELI, lang),
    vasKredit: t(VAS_KREDIT, lang),
    mujOdkaz: t(MUJ_ODKAZ, lang),
    poslatEmail: t(POSLAT_EMAIL, lang),
    poslatWa: t(POSLAT_WA, lang),
    kopirovat: t(KOPIE, lang),
    pratele: t(PRATELE, lang),
    kredit: t(KREDIT, lang),
    ceka: t(CEKA, lang),
    kVyplate: t(K_VYPLATE, lang),
    prijeli: t(PRIJELI, lang),
    kcCeka: t(KC_CEKA, lang),
    kcKredit: t(KC_KREDIT, lang),
    kreditNaPobyt: t(KREDIT_NA_POBYT, lang),
    pouzitNaPobyt: t(POUZIT_NA_POBYT, lang),
    platiDo: t(PLATI_DO, lang),
    odecteSe: t(ODECTE_SE, lang),
    vyplaceno: t(VYPLACENO, lang),
    pozadat: t(POZADAT, lang),
    rezervovat: t(REZERVOVAT, lang),
    doporucit: t(DOPORUCIT, lang),
    objednat: t(OBJEDNAT, lang),
    doporucitKratke: t(DOPORUCIT_KRATKE, lang),
    prazdnePobyty: t(PRAZDNE_POBYTY, lang),
    prazdnePratele: t(PRAZDNE_PRATELE, lang),
    prazdneKredit: t(PRAZDNE_KREDIT, lang),
    zadnaKarta: t(ZADNA_KARTA, lang),
    kopieOk: t(ZKopieOK, lang),
    vyplataOk: t(VYPLATA_OK, lang),
  };
}

export type KlubTexty = ReturnType<typeof klubTexty>;
