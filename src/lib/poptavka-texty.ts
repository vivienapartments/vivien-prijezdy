/**
 * Texty stránky poptávky.
 * Firma: všech 14 jazyků, staré věty (bez „cenu uvidíte hned“ a bez „termín držíme“).
 * Doporučitel a obecná: stejná stavba jako věrný host.
 * Věrný host: `poptavka-texty-vernost.ts`.
 */

import { doporuceniTexty } from './doporuceni-texty';
import { DEKUJEME_POTVRDIME, UVOD_VERNOST_CENA } from './poptavka-ceny-texty';
import { poptavkaTextyVernost } from './poptavka-texty-vernost';
import type { PoptavkaZdroj } from './poptavka';
import type { GuideLang } from './types';

export type PoptavkaTexty = {
  nadpis: string;
  uvod: string;
  firmaRadek: string;
  sleva: string;
  cenaPozdeji: string;
  krokTermin: string;
  krokZpusob: string;
  krokApartmany: string;
  krokKontakt: string;
  prijezd: string;
  odjezd: string;
  dale: string;
  zpet: string;
  zpusobDoporucit: string;
  zpusobDoporucitPopis: string;
  zpusobVybrat: string;
  zpusobVybratPopis: string;
  /** Jen věrnost. Třetí volba: průvodce uvnitř. */
  zpusobPruvodce: string;
  zpusobPruvodcePopis: string;
  nadpisPruvodce: string;
  pruvodceVybrat: string;
  pruvodceZnovu: string;
  zkouskaBanner: string;
  vyberteApartmany: string;
  galerieKomplet: string;
  /** Jen věrnost. U ostatních cest prázdné. */
  kvizOtazka: string;
  kvizAtmosfery: string;
  vybratTento: string;
  zrusitVyber: string;
  zavritGalerie: string;
  /** Galerie otevřená z výsledku průvodce. */
  zpetNaVysledek: string;
  jmeno: string;
  telefon: string;
  doprava: string;
  auto: string;
  pesky: string;
  nevim: string;
  poznamka: string;
  odeslat: string;
  /** Řádek nad menšími tlačítky WA/SMS. Zatím cs + en, ostatní → en. */
  neboOdeslatPres: string;
  whatsapp: string;
  sms: string;
  dekujeme: string;
  /** Jen věrnost. Zlatá věta „zavolejte“ v jednom odstavci s dekujeme. U ostatních cest prázdné. */
  dekujemeVolejte: string;
  /** Jen věrnost (PROMPT-76B). U ostatních cest prázdné. */
  nadpisZpusob: string;
  nadpisApartmany: string;
  nadpisKontakt: string;
  nadpisOdeslano: string;
  /** Šablona s `{n}` (2 nebo 3). Jen věrnost. */
  malyKrok: string;
  malyPosledni: string;
  zavolat: string;
  zaloha: string;
  chybaTermin: string;
  chybaKontakt: string;
  chybaApartman: string;
  chybaObecna: string;
  chybaBlok: string;
  /** Neplatný telefon (všechny zdroje). */
  chybaTelefon: string;
};

const CHYBA_TELEFON: Record<GuideLang, string> = {
  cs: 'Zkontrolujte telefonní číslo, i s předvolbou.',
  en: 'Please check the phone number, including the country code.',
  de: 'Bitte prüfen Sie die Telefonnummer samt Ländervorwahl.',
  pl: 'Sprawdźcie numer telefonu razem z numerem kierunkowym kraju.',
  uk: 'Перевірте номер телефону разом із кодом країни.',
  'zh-Hant': '請檢查電話號碼，包括國碼。',
  es: 'Comprueben el número de teléfono, con el prefijo del país.',
  fr: 'Vérifiez le numéro de téléphone, avec l’indicatif du pays.',
  it: 'Controllate il numero di telefono, con il prefisso internazionale.',
  pt: 'Verifiquem o número de telefone, com o indicativo do país.',
  sv: 'Kontrollera telefonnumret, inklusive landsnummer.',
  hu: 'Ellenőrizzék a telefonszámot az országhívószámmal együtt.',
  da: 'Tjek telefonnummeret, inklusive landekode.',
  fi: 'Tarkistakaa puhelinnumero suuntanumeroineen.',
};

const CS: PoptavkaTexty = {
  nadpis: 'Další pobyt u nás',
  uvod: 'Do hodiny ověříme volno a ozveme se s cenou se slevou 5 %.',
  firmaRadek: 'Poptávka pro {firma}',
  sleva: 'Na této cestě máte slevu 5 %.',
  cenaPozdeji: 'Přesnou cenu dopočítáme po ověření termínu.',
  krokTermin: '1. Termín',
  krokZpusob: '2. Jak vybrat apartmán',
  krokApartmany: '3. Apartmány',
  krokKontakt: 'Kontakt a odeslání',
  prijezd: 'Příjezd',
  odjezd: 'Odjezd',
  dale: 'Pokračovat',
  zpet: 'Zpět',
  zpusobDoporucit: 'Stačí termín, apartmán doporučte',
  zpusobDoporucitPopis: 'Vyberete jen kdy chcete přijet. My napíšeme, které apartmány jsou volné.',
  zpusobVybrat: 'Chci si vybrat apartmán',
  zpusobVybratPopis: 'Uvidíte fotky. Můžete vybrat jeden nebo víc.',
  zpusobPruvodce: '',
  zpusobPruvodcePopis: '',
  nadpisPruvodce: '',
  pruvodceVybrat: '',
  pruvodceZnovu: '',
  zkouskaBanner: '',
  vyberteApartmany: 'Klepněte na fotku. Otevře se galerie. Pak apartmán vyberte tlačítkem.',
  galerieKomplet: 'Galerie komplet',
  kvizOtazka: '',
  kvizAtmosfery: 'Nevíte, který vybrat? Krátký průvodce doporučením apartmánů',
  vybratTento: 'Vybrat tento apartmán',
  zrusitVyber: 'Zrušit výběr',
  zavritGalerie: 'Zpět k dlaždicím',
  zpetNaVysledek: 'Zpět na výsledek',
  jmeno: 'Jméno',
  telefon: 'Telefon',
  doprava: 'Doprava',
  auto: 'Autem',
  pesky: 'Pěšky',
  nevim: 'Zatím nevím',
  poznamka: 'Poznámka (volitelné)',
  odeslat: 'Odeslat poptávku',
  neboOdeslatPres: 'nebo odeslat přes',
  whatsapp: 'WhatsApp',
  sms: 'SMS',
  dekujeme: 'Děkujeme. Do hodiny se ozveme s cenou.',
  dekujemeVolejte: '',
  nadpisZpusob: '',
  nadpisApartmany: '',
  nadpisKontakt: '',
  nadpisOdeslano: '',
  malyKrok: '',
  malyPosledni: '',
  zavolat: 'Zavolat Nikol',
  zaloha: 'Když se nedovoláte',
  chybaTermin: 'Zvolte příjezd a odjezd. Odjezd musí být po příjezdu.',
  chybaKontakt: 'Vyplňte jméno a telefon.',
  chybaApartman: 'Vyberte aspoň jeden apartmán, nebo zvolte doporučení od nás.',
  chybaObecna: 'Poptávku teď nešlo uložit. Zavolejte nebo napište.',
  chybaBlok: 'Příliš mnoho pokusů. Zkuste to později, nebo zavolejte.',
  chybaTelefon: CHYBA_TELEFON.cs,
};

const EN: PoptavkaTexty = {
  nadpis: 'Your next stay with us',
  uvod: 'Within an hour we will check availability and reply with the price, including a 5% discount.',
  firmaRadek: 'Request for {firma}',
  sleva: 'On this path you get a 5% discount.',
  cenaPozdeji: 'We will calculate the exact price after we check the dates.',
  krokTermin: '1. Dates',
  krokZpusob: '2. How to choose',
  krokApartmany: '3. Apartments',
  krokKontakt: 'Contact and send',
  prijezd: 'Arrival',
  odjezd: 'Departure',
  dale: 'Continue',
  zpet: 'Back',
  zpusobDoporucit: 'Dates only, we will recommend',
  zpusobDoporucitPopis: 'Tell us when you want to stay. We will say which apartments are free.',
  zpusobVybrat: 'I want to choose an apartment',
  zpusobVybratPopis: 'You will see photos. You can pick one or more.',
  zpusobPruvodce: '',
  zpusobPruvodcePopis: '',
  nadpisPruvodce: '',
  pruvodceVybrat: '',
  pruvodceZnovu: '',
  zkouskaBanner: '',
  vyberteApartmany: 'Tap a photo to open the gallery. Then select the apartment.',
  galerieKomplet: 'Full gallery',
  kvizOtazka: '',
  kvizAtmosfery: 'Not sure which to pick? Short guide to apartment recommendations',
  vybratTento: 'Select this apartment',
  zrusitVyber: 'Remove selection',
  zavritGalerie: 'Back to tiles',
  zpetNaVysledek: 'Back to result',
  jmeno: 'Name',
  telefon: 'Phone',
  doprava: 'Travel',
  auto: 'By car',
  pesky: 'On foot',
  nevim: 'Not sure yet',
  poznamka: 'Note (optional)',
  odeslat: 'Send request',
  neboOdeslatPres: 'or send via',
  whatsapp: 'WhatsApp',
  sms: 'SMS',
  dekujeme: 'Thank you. We will reply within an hour with the price.',
  dekujemeVolejte: '',
  nadpisZpusob: '',
  nadpisApartmany: '',
  nadpisKontakt: '',
  nadpisOdeslano: '',
  malyKrok: '',
  malyPosledni: '',
  zavolat: 'Call Nikol',
  zaloha: 'If you cannot reach her',
  chybaTermin: 'Choose arrival and departure. Departure must be after arrival.',
  chybaKontakt: 'Please fill in name and phone.',
  chybaApartman: 'Pick at least one apartment, or choose our recommendation.',
  chybaObecna: 'We could not save the request. Please call or write.',
  chybaBlok: 'Too many attempts. Try later, or call us.',
  chybaTelefon: CHYBA_TELEFON.en,
};

/** Prázdná pole, ať firma nezíská věty věrného hosta. */
const FIRMA_PRAZDNE = {
  zpusobPruvodce: '',
  zpusobPruvodcePopis: '',
  nadpisPruvodce: '',
  pruvodceVybrat: '',
  pruvodceZnovu: '',
  zkouskaBanner: '',
  kvizOtazka: '',
  dekujemeVolejte: '',
  nadpisZpusob: '',
  nadpisApartmany: '',
  nadpisKontakt: '',
  nadpisOdeslano: '',
  malyKrok: '',
  malyPosledni: '',
  chybaTelefon: '',
} satisfies Pick<
  PoptavkaTexty,
  | 'zpusobPruvodce'
  | 'zpusobPruvodcePopis'
  | 'nadpisPruvodce'
  | 'pruvodceVybrat'
  | 'pruvodceZnovu'
  | 'zkouskaBanner'
  | 'kvizOtazka'
  | 'dekujemeVolejte'
  | 'nadpisZpusob'
  | 'nadpisApartmany'
  | 'nadpisKontakt'
  | 'nadpisOdeslano'
  | 'malyKrok'
  | 'malyPosledni'
  | 'chybaTelefon'
>;

type FirmaJazyk = Exclude<GuideLang, 'cs' | 'en'>;

/** Stejný obsah jako CS/EN u firmy. Čeština a angličtina zůstávají v CS a EN. */
const FIRMA: Record<FirmaJazyk, PoptavkaTexty> = {
  de: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Ihr nächster Aufenthalt bei uns',
    uvod: 'Innerhalb einer Stunde prüfen wir die Verfügbarkeit und melden uns mit dem Preis und 5 % Rabatt.',
    firmaRadek: 'Anfrage für {firma}',
    sleva: 'Auf diesem Weg erhalten Sie 5 % Rabatt.',
    cenaPozdeji: 'Den genauen Preis rechnen wir aus, sobald wir den Termin geprüft haben.',
    krokTermin: '1. Termin',
    krokZpusob: '2. Apartment wählen',
    krokApartmany: '3. Apartments',
    krokKontakt: 'Kontakt und Senden',
    prijezd: 'Anreise',
    odjezd: 'Abreise',
    dale: 'Weiter',
    zpet: 'Zurück',
    zpusobDoporucit: 'Nur der Termin, wir empfehlen das Apartment',
    zpusobDoporucitPopis: 'Sie nennen uns nur, wann Sie kommen möchten. Wir schreiben, welche Apartments frei sind.',
    zpusobVybrat: 'Ich möchte ein Apartment wählen',
    zpusobVybratPopis: 'Sie sehen Fotos. Sie können eines oder mehrere wählen.',
    vyberteApartmany: 'Tippen Sie auf ein Foto. Die Galerie öffnet sich. Dann wählen Sie das Apartment mit der Schaltfläche.',
    galerieKomplet: 'Gesamte Galerie',
    kvizAtmosfery: 'Sie wissen nicht, welches? Ein kurzer Wegweiser zur Apartmentwahl',
    vybratTento: 'Dieses Apartment wählen',
    zrusitVyber: 'Auswahl aufheben',
    zavritGalerie: 'Zurück zu den Kacheln',
    zpetNaVysledek: 'Zurück zum Ergebnis',
    jmeno: 'Name',
    telefon: 'Telefon',
    doprava: 'Anreise',
    auto: 'Mit dem Auto',
    pesky: 'Zu Fuß',
    nevim: 'Weiß ich noch nicht',
    poznamka: 'Bemerkung (freiwillig)',
    odeslat: 'Anfrage senden',
    neboOdeslatPres: 'oder senden über',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Danke. Innerhalb einer Stunde melden wir uns mit dem Preis.',
    zavolat: 'Nikol anrufen',
    zaloha: 'Wenn Sie sie nicht erreichen',
    chybaTermin: 'Wählen Sie Anreise und Abreise. Die Abreise muss nach der Anreise liegen.',
    chybaKontakt: 'Bitte Name und Telefon ausfüllen.',
    chybaApartman: 'Wählen Sie mindestens ein Apartment, oder unsere Empfehlung.',
    chybaObecna: 'Die Anfrage konnte jetzt nicht gespeichert werden. Rufen Sie an oder schreiben Sie.',
    chybaBlok: 'Zu viele Versuche. Versuchen Sie es später, oder rufen Sie an.',
  },
  pl: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Kolejny pobyt u nas',
    uvod: 'W ciągu godziny sprawdzimy wolne terminy i odezwiemy się z ceną z rabatem 5 %.',
    firmaRadek: 'Zapytanie dla {firma}',
    sleva: 'Na tej ścieżce macie rabat 5 %.',
    cenaPozdeji: 'Dokładną cenę policzymy po sprawdzeniu terminu.',
    krokTermin: '1. Termin',
    krokZpusob: '2. Jak wybrać apartament',
    krokApartmany: '3. Apartamenty',
    krokKontakt: 'Kontakt i wysłanie',
    prijezd: 'Przyjazd',
    odjezd: 'Wyjazd',
    dale: 'Dalej',
    zpet: 'Wstecz',
    zpusobDoporucit: 'Wystarczy termin, apartament polecimy',
    zpusobDoporucitPopis: 'Wybieracie tylko, kiedy chcecie przyjechać. Napiszemy, które apartamenty są wolne.',
    zpusobVybrat: 'Chcę sam wybrać apartament',
    zpusobVybratPopis: 'Zobaczycie zdjęcia. Możecie wybrać jeden albo więcej.',
    vyberteApartmany: 'Kliknijcie zdjęcie. Otworzy się galeria. Potem wybierzcie apartament przyciskiem.',
    galerieKomplet: 'Cała galeria',
    kvizAtmosfery: 'Nie wiecie, który wybrać? Krótki przewodnik po apartamentach',
    vybratTento: 'Wybierz ten apartament',
    zrusitVyber: 'Anuluj wybór',
    zavritGalerie: 'Wróć do kafelków',
    zpetNaVysledek: 'Wróć do wyniku',
    jmeno: 'Imię',
    telefon: 'Telefon',
    doprava: 'Dojazd',
    auto: 'Samochodem',
    pesky: 'Pieszo',
    nevim: 'Jeszcze nie wiem',
    poznamka: 'Uwaga (opcjonalnie)',
    odeslat: 'Wyślij zapytanie',
    neboOdeslatPres: 'albo wyślijcie przez',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Dziękujemy. W ciągu godziny odezwiemy się z ceną.',
    zavolat: 'Zadzwoń do Nikol',
    zaloha: 'Gdy się nie dodzwonicie',
    chybaTermin: 'Wybierzcie przyjazd i wyjazd. Wyjazd musi być po przyjeździe.',
    chybaKontakt: 'Wpiszcie imię i telefon.',
    chybaApartman: 'Wybierzcie co najmniej jeden apartament albo nasze polecenie.',
    chybaObecna: 'Zapytania nie udało się teraz zapisać. Zadzwońcie albo napiszcie.',
    chybaBlok: 'Za dużo prób. Spróbujcie później albo zadzwońcie.',
  },
  uk: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Наступне перебування у нас',
    uvod: 'Протягом години перевіримо наявність і напишемо ціну зі знижкою 5 %.',
    firmaRadek: 'Запит для {firma}',
    sleva: 'На цьому шляху у вас знижка 5 %.',
    cenaPozdeji: 'Точну ціну порахуємо після перевірки дат.',
    krokTermin: '1. Дати',
    krokZpusob: '2. Як обрати апартамент',
    krokApartmany: '3. Апартаменти',
    krokKontakt: 'Контакт і надсилання',
    prijezd: 'Заїзд',
    odjezd: 'Виїзд',
    dale: 'Далі',
    zpet: 'Назад',
    zpusobDoporucit: 'Достатньо дат, апартамент порадимо ми',
    zpusobDoporucitPopis: 'Оберіть лише, коли хочете приїхати. Ми напишемо, які апартаменти вільні.',
    zpusobVybrat: 'Хочу обрати апартамент',
    zpusobVybratPopis: 'Побачите фото. Можете обрати один або кілька.',
    vyberteApartmany: 'Натисніть на фото. Відкриється галерея. Потім оберіть апартамент кнопкою.',
    galerieKomplet: 'Уся галерея',
    kvizAtmosfery: 'Не знаєте, який обрати? Короткий путівник з вибору апартаментів',
    vybratTento: 'Обрати цей апартамент',
    zrusitVyber: 'Скасувати вибір',
    zavritGalerie: 'Назад до плиток',
    zpetNaVysledek: 'Назад до результату',
    jmeno: 'Ім’я',
    telefon: 'Телефон',
    doprava: 'Як добираєтесь',
    auto: 'Автомобілем',
    pesky: 'Пішки',
    nevim: 'Ще не знаю',
    poznamka: 'Примітка (необов’язково)',
    odeslat: 'Надіслати запит',
    neboOdeslatPres: 'або надіслати через',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Дякуємо. Протягом години напишемо ціну.',
    zavolat: 'Зателефонувати Nikol',
    zaloha: 'Якщо не додзвонитесь',
    chybaTermin: 'Оберіть заїзд і виїзд. Виїзд має бути після заїзду.',
    chybaKontakt: 'Заповніть ім’я і телефон.',
    chybaApartman: 'Оберіть хоча б один апартамент або нашу рекомендацію.',
    chybaObecna: 'Запит зараз не вдалося зберегти. Зателефонуйте або напишіть.',
    chybaBlok: 'Забагато спроб. Спробуйте пізніше або зателефонуйте.',
  },
  'zh-Hant': {
    ...FIRMA_PRAZDNE,
    nadpis: '您在我們這裡的下一次住宿',
    uvod: '我們會在一小時內確認空房，並回覆含 5 % 折扣的價格。',
    firmaRadek: '{firma} 的詢問',
    sleva: '這條路徑有 5 % 折扣。',
    cenaPozdeji: '確認日期後，我們會算出確切價格。',
    krokTermin: '1. 日期',
    krokZpusob: '2. 如何選擇公寓',
    krokApartmany: '3. 公寓',
    krokKontakt: '聯絡與送出',
    prijezd: '入住',
    odjezd: '退房',
    dale: '繼續',
    zpet: '返回',
    zpusobDoporucit: '只要日期，公寓由我們推薦',
    zpusobDoporucitPopis: '您只要選好想入住的時間。我們會寫下哪些公寓有空。',
    zpusobVybrat: '我想自己選公寓',
    zpusobVybratPopis: '您會看到照片。可以選一間或多間。',
    vyberteApartmany: '點一下照片，會打開相簿。再用按鈕選擇公寓。',
    galerieKomplet: '完整相簿',
    kvizAtmosfery: '不確定選哪一間？公寓選擇的簡短指南',
    vybratTento: '選擇這間公寓',
    zrusitVyber: '取消選擇',
    zavritGalerie: '返回圖塊',
    zpetNaVysledek: '返回結果',
    jmeno: '姓名',
    telefon: '電話',
    doprava: '交通方式',
    auto: '開車',
    pesky: '步行',
    nevim: '還沒確定',
    poznamka: '備註（可不填）',
    odeslat: '送出詢問',
    neboOdeslatPres: '或透過以下方式送出',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: '謝謝。我們會在一小時內回覆價格。',
    zavolat: '致電 Nikol',
    zaloha: '如果沒有接通',
    chybaTermin: '請選擇入住和退房。退房必須在入住之後。',
    chybaKontakt: '請填寫姓名和電話。',
    chybaApartman: '請至少選一間公寓，或選擇由我們推薦。',
    chybaObecna: '詢問現在無法儲存。請打電話或寫信給我們。',
    chybaBlok: '嘗試次數過多。請稍後再試，或打電話給我們。',
  },
  es: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Su próxima estancia con nosotros',
    uvod: 'En una hora comprobamos la disponibilidad y respondemos con el precio y un 5 % de descuento.',
    firmaRadek: 'Solicitud para {firma}',
    sleva: 'Con este enlace tiene un 5 % de descuento.',
    cenaPozdeji: 'El precio exacto lo calculamos después de comprobar las fechas.',
    krokTermin: '1. Fechas',
    krokZpusob: '2. Cómo elegir el apartamento',
    krokApartmany: '3. Apartamentos',
    krokKontakt: 'Contacto y envío',
    prijezd: 'Llegada',
    odjezd: 'Salida',
    dale: 'Continuar',
    zpet: 'Atrás',
    zpusobDoporucit: 'Basta con las fechas, nosotros recomendamos el apartamento',
    zpusobDoporucitPopis: 'Eligen solo cuándo quieren llegar. Nosotros escribimos qué apartamentos están libres.',
    zpusobVybrat: 'Quiero elegir el apartamento',
    zpusobVybratPopis: 'Verán las fotos. Pueden elegir uno o varios.',
    vyberteApartmany: 'Toquen una foto. Se abre la galería. Luego elijan el apartamento con el botón.',
    galerieKomplet: 'Galería completa',
    kvizAtmosfery: '¿No saben cuál elegir? Una guía breve para recomendar el apartamento',
    vybratTento: 'Elegir este apartamento',
    zrusitVyber: 'Quitar la selección',
    zavritGalerie: 'Volver a las fichas',
    zpetNaVysledek: 'Volver al resultado',
    jmeno: 'Nombre',
    telefon: 'Teléfono',
    doprava: 'Cómo llegan',
    auto: 'En coche',
    pesky: 'A pie',
    nevim: 'Aún no lo sé',
    poznamka: 'Nota (opcional)',
    odeslat: 'Enviar la solicitud',
    neboOdeslatPres: 'o enviar por',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Gracias. En una hora respondemos con el precio.',
    zavolat: 'Llamar a Nikol',
    zaloha: 'Si no pueden localizarla',
    chybaTermin: 'Elijan la llegada y la salida. La salida debe ser después de la llegada.',
    chybaKontakt: 'Escriban el nombre y el teléfono.',
    chybaApartman: 'Elijan al menos un apartamento, o nuestra recomendación.',
    chybaObecna: 'La solicitud no se ha podido guardar. Llamen o escriban.',
    chybaBlok: 'Demasiados intentos. Pruébenlo más tarde o llamen.',
  },
  fr: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Votre prochain séjour chez nous',
    uvod: 'Dans l’heure nous vérifions les disponibilités et nous vous répondons avec le prix et 5 % de réduction.',
    firmaRadek: 'Demande pour {firma}',
    sleva: 'Avec ce lien, vous avez 5 % de réduction.',
    cenaPozdeji: 'Nous calculons le prix exact après vérification des dates.',
    krokTermin: '1. Dates',
    krokZpusob: '2. Comment choisir l’appartement',
    krokApartmany: '3. Appartements',
    krokKontakt: 'Contact et envoi',
    prijezd: 'Arrivée',
    odjezd: 'Départ',
    dale: 'Continuer',
    zpet: 'Retour',
    zpusobDoporucit: 'Les dates suffisent, nous recommandons l’appartement',
    zpusobDoporucitPopis: 'Vous choisissez seulement quand vous voulez venir. Nous écrivons quels appartements sont libres.',
    zpusobVybrat: 'Je veux choisir l’appartement',
    zpusobVybratPopis: 'Vous verrez les photos. Vous pouvez en choisir un ou plusieurs.',
    vyberteApartmany: 'Touchez une photo. La galerie s’ouvre. Choisissez ensuite l’appartement avec le bouton.',
    galerieKomplet: 'Galerie complète',
    kvizAtmosfery: 'Vous ne savez pas lequel choisir ? Un court guide pour recommander l’appartement',
    vybratTento: 'Choisir cet appartement',
    zrusitVyber: 'Annuler le choix',
    zavritGalerie: 'Retour aux tuiles',
    zpetNaVysledek: 'Retour au résultat',
    jmeno: 'Nom',
    telefon: 'Téléphone',
    doprava: 'Moyen de transport',
    auto: 'En voiture',
    pesky: 'À pied',
    nevim: 'Je ne sais pas encore',
    poznamka: 'Note (facultatif)',
    odeslat: 'Envoyer la demande',
    neboOdeslatPres: 'ou envoyer via',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Merci. Dans l’heure nous vous répondons avec le prix.',
    zavolat: 'Appeler Nikol',
    zaloha: 'Si vous ne la joignez pas',
    chybaTermin: 'Choisissez l’arrivée et le départ. Le départ doit être après l’arrivée.',
    chybaKontakt: 'Indiquez le nom et le téléphone.',
    chybaApartman: 'Choisissez au moins un appartement, ou notre recommandation.',
    chybaObecna: 'La demande n’a pas pu être enregistrée. Appelez ou écrivez.',
    chybaBlok: 'Trop de tentatives. Réessayez plus tard, ou appelez.',
  },
  it: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Il vostro prossimo soggiorno da noi',
    uvod: 'Entro un’ora verifichiamo la disponibilità e vi rispondiamo con il prezzo e lo sconto del 5 %.',
    firmaRadek: 'Richiesta per {firma}',
    sleva: 'Con questo link avete uno sconto del 5 %.',
    cenaPozdeji: 'Il prezzo esatto lo calcoliamo dopo aver verificato le date.',
    krokTermin: '1. Date',
    krokZpusob: '2. Come scegliere l’appartamento',
    krokApartmany: '3. Appartamenti',
    krokKontakt: 'Contatto e invio',
    prijezd: 'Arrivo',
    odjezd: 'Partenza',
    dale: 'Continua',
    zpet: 'Indietro',
    zpusobDoporucit: 'Bastano le date, l’appartamento lo consigliamo noi',
    zpusobDoporucitPopis: 'Scegliete solo quando volete arrivare. Noi scriviamo quali appartamenti sono liberi.',
    zpusobVybrat: 'Voglio scegliere l’appartamento',
    zpusobVybratPopis: 'Vedrete le foto. Potete sceglierne uno o più.',
    vyberteApartmany: 'Toccate una foto. Si apre la galleria. Poi scegliete l’appartamento con il pulsante.',
    galerieKomplet: 'Galleria completa',
    kvizAtmosfery: 'Non sapete quale scegliere? Una breve guida per consigliare l’appartamento',
    vybratTento: 'Scegli questo appartamento',
    zrusitVyber: 'Annulla la scelta',
    zavritGalerie: 'Torna alle tessere',
    zpetNaVysledek: 'Torna al risultato',
    jmeno: 'Nome',
    telefon: 'Telefono',
    doprava: 'Come arrivate',
    auto: 'In auto',
    pesky: 'A piedi',
    nevim: 'Non lo so ancora',
    poznamka: 'Nota (facoltativa)',
    odeslat: 'Invia la richiesta',
    neboOdeslatPres: 'oppure inviate tramite',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Grazie. Entro un’ora vi rispondiamo con il prezzo.',
    zavolat: 'Chiama Nikol',
    zaloha: 'Se non riuscite a raggiungerla',
    chybaTermin: 'Scegliete arrivo e partenza. La partenza deve essere dopo l’arrivo.',
    chybaKontakt: 'Inserite nome e telefono.',
    chybaApartman: 'Scegliete almeno un appartamento, oppure il nostro consiglio.',
    chybaObecna: 'La richiesta non si è potuta salvare. Chiamate o scrivete.',
    chybaBlok: 'Troppi tentativi. Riprovate più tardi, oppure chiamate.',
  },
  pt: {
    ...FIRMA_PRAZDNE,
    nadpis: 'A vossa próxima estadia connosco',
    uvod: 'Dentro de uma hora verificamos a disponibilidade e respondemos com o preço e 5 % de desconto.',
    firmaRadek: 'Pedido para {firma}',
    sleva: 'Com esta ligação têm 5 % de desconto.',
    cenaPozdeji: 'O preço exato calculamos depois de verificar as datas.',
    krokTermin: '1. Datas',
    krokZpusob: '2. Como escolher o apartamento',
    krokApartmany: '3. Apartamentos',
    krokKontakt: 'Contacto e envio',
    prijezd: 'Chegada',
    odjezd: 'Partida',
    dale: 'Continuar',
    zpet: 'Voltar',
    zpusobDoporucit: 'Bastam as datas, o apartamento recomendamos nós',
    zpusobDoporucitPopis: 'Escolhem só quando querem chegar. Nós escrevemos quais apartamentos estão livres.',
    zpusobVybrat: 'Quero escolher o apartamento',
    zpusobVybratPopis: 'Vão ver as fotos. Podem escolher um ou mais.',
    vyberteApartmany: 'Toquem numa foto. Abre-se a galeria. Depois escolham o apartamento com o botão.',
    galerieKomplet: 'Galeria completa',
    kvizAtmosfery: 'Não sabem qual escolher? Um guia breve para recomendar o apartamento',
    vybratTento: 'Escolher este apartamento',
    zrusitVyber: 'Anular a escolha',
    zavritGalerie: 'Voltar aos cartões',
    zpetNaVysledek: 'Voltar ao resultado',
    jmeno: 'Nome',
    telefon: 'Telefone',
    doprava: 'Como chegam',
    auto: 'De carro',
    pesky: 'A pé',
    nevim: 'Ainda não sei',
    poznamka: 'Nota (opcional)',
    odeslat: 'Enviar o pedido',
    neboOdeslatPres: 'ou enviar por',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Obrigado. Dentro de uma hora respondemos com o preço.',
    zavolat: 'Ligar à Nikol',
    zaloha: 'Se não conseguirem falar com ela',
    chybaTermin: 'Escolham a chegada e a partida. A partida tem de ser depois da chegada.',
    chybaKontakt: 'Preencham o nome e o telefone.',
    chybaApartman: 'Escolham pelo menos um apartamento, ou a nossa recomendação.',
    chybaObecna: 'O pedido não foi possível guardar agora. Liguem ou escrevam.',
    chybaBlok: 'Demasiadas tentativas. Tentem mais tarde ou liguem.',
  },
  sv: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Er nästa vistelse hos oss',
    uvod: 'Inom en timme kontrollerar vi lediga datum och hör av oss med priset och 5 % rabatt.',
    firmaRadek: 'Förfrågan för {firma}',
    sleva: 'Med den här länken får ni 5 % rabatt.',
    cenaPozdeji: 'Det exakta priset räknar vi ut när vi har kontrollerat datumet.',
    krokTermin: '1. Datum',
    krokZpusob: '2. Hur ni väljer lägenhet',
    krokApartmany: '3. Lägenheter',
    krokKontakt: 'Kontakt och skicka',
    prijezd: 'Ankomst',
    odjezd: 'Avresa',
    dale: 'Fortsätt',
    zpet: 'Tillbaka',
    zpusobDoporucit: 'Datum räcker, vi rekommenderar lägenheten',
    zpusobDoporucitPopis: 'Ni väljer bara när ni vill komma. Vi skriver vilka lägenheter som är lediga.',
    zpusobVybrat: 'Jag vill välja lägenhet',
    zpusobVybratPopis: 'Ni ser bilderna. Ni kan välja en eller flera.',
    vyberteApartmany: 'Tryck på ett foto. Galleriet öppnas. Välj sedan lägenheten med knappen.',
    galerieKomplet: 'Hela galleriet',
    kvizAtmosfery: 'Vet ni inte vilken? En kort guide för att rekommendera lägenhet',
    vybratTento: 'Välj den här lägenheten',
    zrusitVyber: 'Ta bort valet',
    zavritGalerie: 'Tillbaka till rutorna',
    zpetNaVysledek: 'Tillbaka till resultatet',
    jmeno: 'Namn',
    telefon: 'Telefon',
    doprava: 'Hur ni tar er hit',
    auto: 'Med bil',
    pesky: 'Till fots',
    nevim: 'Vet inte än',
    poznamka: 'Anteckning (valfritt)',
    odeslat: 'Skicka förfrågan',
    neboOdeslatPres: 'eller skicka via',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Tack. Inom en timme hör vi av oss med priset.',
    zavolat: 'Ring Nikol',
    zaloha: 'Om ni inte får tag på henne',
    chybaTermin: 'Välj ankomst och avresa. Avresan måste vara efter ankomsten.',
    chybaKontakt: 'Fyll i namn och telefon.',
    chybaApartman: 'Välj minst en lägenhet, eller vår rekommendation.',
    chybaObecna: 'Förfrågan gick inte att spara nu. Ring eller skriv.',
    chybaBlok: 'För många försök. Försök senare, eller ring.',
  },
  hu: {
    ...FIRMA_PRAZDNE,
    nadpis: 'A következő tartózkodásuk nálunk',
    uvod: 'Egy órán belül megnézzük a szabad időpontot, és jelentkezünk az árral, 5 % kedvezménnyel.',
    firmaRadek: 'Ajánlatkérés: {firma}',
    sleva: 'Ezzel a linkkel 5 % kedvezményt kapnak.',
    cenaPozdeji: 'A pontos árat az időpont ellenőrzése után számoljuk ki.',
    krokTermin: '1. Időpont',
    krokZpusob: '2. Hogyan válasszanak apartmant',
    krokApartmany: '3. Apartmanok',
    krokKontakt: 'Kapcsolat és küldés',
    prijezd: 'Érkezés',
    odjezd: 'Távozás',
    dale: 'Tovább',
    zpet: 'Vissza',
    zpusobDoporucit: 'Elég az időpont, az apartmant mi ajánljuk',
    zpusobDoporucitPopis: 'Csak azt választják ki, mikor szeretnének jönni. Megírjuk, mely apartmanok szabadok.',
    zpusobVybrat: 'Magam szeretném kiválasztani az apartmant',
    zpusobVybratPopis: 'Látják a fotókat. Választhatnak egyet vagy többet.',
    vyberteApartmany: 'Koppintsanak egy fotóra. Megnyílik a galéria. Utána a gombbal válasszák ki az apartmant.',
    galerieKomplet: 'Teljes galéria',
    kvizAtmosfery: 'Nem tudják, melyiket válasszák? Rövid útmutató az apartman ajánlásához',
    vybratTento: 'Ezt az apartmant választom',
    zrusitVyber: 'Választás törlése',
    zavritGalerie: 'Vissza a csempékhez',
    zpetNaVysledek: 'Vissza az eredményhez',
    jmeno: 'Név',
    telefon: 'Telefon',
    doprava: 'Közlekedés',
    auto: 'Autóval',
    pesky: 'Gyalog',
    nevim: 'Még nem tudom',
    poznamka: 'Megjegyzés (nem kötelező)',
    odeslat: 'Ajánlatkérés küldése',
    neboOdeslatPres: 'vagy küldés ezen keresztül',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Köszönjük. Egy órán belül jelentkezünk az árral.',
    zavolat: 'Hívás Nikolnak',
    zaloha: 'Ha nem érik el',
    chybaTermin: 'Válasszák ki az érkezést és a távozást. A távozásnak az érkezés után kell lennie.',
    chybaKontakt: 'Töltsék ki a nevet és a telefont.',
    chybaApartman: 'Válasszanak legalább egy apartmant, vagy a mi ajánlásunkat.',
    chybaObecna: 'Az ajánlatkérést most nem tudtuk menteni. Hívjanak vagy írjanak.',
    chybaBlok: 'Túl sok próbálkozás. Próbálják később, vagy hívjanak.',
  },
  da: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Jeres næste ophold hos os',
    uvod: 'Inden for en time tjekker vi ledige datoer og vender tilbage med prisen og 5 % rabat.',
    firmaRadek: 'Forespørgsel for {firma}',
    sleva: 'Med dette link får I 5 % rabat.',
    cenaPozdeji: 'Den nøjagtige pris regner vi ud, når vi har tjekket datoen.',
    krokTermin: '1. Dato',
    krokZpusob: '2. Sådan vælger I lejlighed',
    krokApartmany: '3. Lejligheder',
    krokKontakt: 'Kontakt og afsendelse',
    prijezd: 'Ankomst',
    odjezd: 'Afrejse',
    dale: 'Videre',
    zpet: 'Tilbage',
    zpusobDoporucit: 'Datoen er nok, vi anbefaler lejligheden',
    zpusobDoporucitPopis: 'I vælger kun, hvornår I vil komme. Vi skriver, hvilke lejligheder der er ledige.',
    zpusobVybrat: 'Jeg vil selv vælge lejlighed',
    zpusobVybratPopis: 'I ser billederne. I kan vælge en eller flere.',
    vyberteApartmany: 'Tryk på et billede. Galleriet åbner. Vælg derefter lejligheden med knappen.',
    galerieKomplet: 'Hele galleriet',
    kvizAtmosfery: 'Ved I ikke, hvilken I skal vælge? En kort guide til at anbefale lejlighed',
    vybratTento: 'Vælg denne lejlighed',
    zrusitVyber: 'Fjern valget',
    zavritGalerie: 'Tilbage til felterne',
    zpetNaVysledek: 'Tilbage til resultatet',
    jmeno: 'Navn',
    telefon: 'Telefon',
    doprava: 'Transport',
    auto: 'I bil',
    pesky: 'Til fods',
    nevim: 'Ved det ikke endnu',
    poznamka: 'Bemærkning (valgfrit)',
    odeslat: 'Send forespørgsel',
    neboOdeslatPres: 'eller send via',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Tak. Inden for en time vender vi tilbage med prisen.',
    zavolat: 'Ring til Nikol',
    zaloha: 'Hvis I ikke får fat i hende',
    chybaTermin: 'Vælg ankomst og afrejse. Afrejsen skal være efter ankomsten.',
    chybaKontakt: 'Udfyld navn og telefon.',
    chybaApartman: 'Vælg mindst én lejlighed, eller vores anbefaling.',
    chybaObecna: 'Forespørgslen kunne ikke gemmes nu. Ring eller skriv.',
    chybaBlok: 'For mange forsøg. Prøv senere, eller ring.',
  },
  fi: {
    ...FIRMA_PRAZDNE,
    nadpis: 'Seuraava majoituksenne meillä',
    uvod: 'Tunnin kuluessa tarkistamme vapaat päivät ja ilmoitamme hinnan 5 %:n alennuksella.',
    firmaRadek: 'Tiedustelu: {firma}',
    sleva: 'Tällä linkillä saatte 5 % alennuksen.',
    cenaPozdeji: 'Tarkan hinnan laskemme, kun ajankohta on tarkistettu.',
    krokTermin: '1. Ajankohta',
    krokZpusob: '2. Miten valita asunto',
    krokApartmany: '3. Asunnot',
    krokKontakt: 'Yhteystiedot ja lähetys',
    prijezd: 'Saapuminen',
    odjezd: 'Lähtö',
    dale: 'Jatkakaa',
    zpet: 'Takaisin',
    zpusobDoporucit: 'Ajankohta riittää, asunnon suosittelemme me',
    zpusobDoporucitPopis: 'Valitsette vain, milloin haluatte tulla. Kirjoitamme, mitkä asunnot ovat vapaina.',
    zpusobVybrat: 'Haluan valita asunnon',
    zpusobVybratPopis: 'Näette kuvat. Voitte valita yhden tai useamman.',
    vyberteApartmany: 'Napauttakaa kuvaa. Galleria avautuu. Valitkaa sitten asunto painikkeella.',
    galerieKomplet: 'Koko galleria',
    kvizAtmosfery: 'Ette tiedä, minkä valita? Lyhyt opas asunnon suositteluun',
    vybratTento: 'Valitkaa tämä asunto',
    zrusitVyber: 'Peruuttakaa valinta',
    zavritGalerie: 'Takaisin ruutuihin',
    zpetNaVysledek: 'Takaisin tulokseen',
    jmeno: 'Nimi',
    telefon: 'Puhelin',
    doprava: 'Miten tulette',
    auto: 'Autolla',
    pesky: 'Jalan',
    nevim: 'En vielä tiedä',
    poznamka: 'Huomautus (valinnainen)',
    odeslat: 'Lähettäkää tiedustelu',
    neboOdeslatPres: 'tai lähettäkää viestillä:',
    whatsapp: 'WhatsApp',
    sms: 'SMS',
    dekujeme: 'Kiitos. Ilmoitamme hinnan tunnin kuluessa.',
    zavolat: 'Soittakaa Nikolille',
    zaloha: 'Jos ette saa häntä kiinni',
    chybaTermin: 'Valitkaa saapuminen ja lähtö. Lähdön pitää olla saapumisen jälkeen.',
    chybaKontakt: 'Täyttäkää nimi ja puhelin.',
    chybaApartman: 'Valitkaa vähintään yksi asunto, tai meidän suosituksemme.',
    chybaObecna: 'Tiedustelua ei nyt voitu tallentaa. Soittakaa tai kirjoittakaa.',
    chybaBlok: 'Liian monta yritystä. Yrittäkää myöhemmin tai soittakaa.',
  },
};

/**
 * @param cenyZapnuto výchozí true. Vypnuto = staré texty „pošleme cenu“.
 */
export function poptavkaTexty(
  lang: GuideLang,
  zdroj?: PoptavkaZdroj,
  cenyZapnuto = true,
): PoptavkaTexty {
  const chybaTelefon = CHYBA_TELEFON[lang] || CHYBA_TELEFON.en;
  if (zdroj === 'vernost') {
    const base = poptavkaTextyVernost(lang);
    if (!cenyZapnuto) return { ...base, chybaTelefon };
    return {
      ...base,
      uvod: UVOD_VERNOST_CENA[lang] || UVOD_VERNOST_CENA.en,
      dekujeme: DEKUJEME_POTVRDIME[lang] || DEKUJEME_POTVRDIME.en,
      chybaTelefon,
    };
  }
  if (zdroj === 'doporucitel' || zdroj === 'obecna') {
    /* Obecná přímá = stejná stavba a texty jako doporučený, bez štítku „na doporučení“. */
    const base = poptavkaTextyVernost(lang);
    const d = doporuceniTexty(lang);
    return {
      ...base,
      nadpis: d.poptavkaNadpis,
      uvod: d.poptavkaUvod,
      sleva: '',
      nadpisApartmany: d.poptavkaNadpisApartmany,
      nadpisOdeslano: d.poptavkaNadpisOdeslano,
      dekujeme: cenyZapnuto
        ? DEKUJEME_POTVRDIME[lang] || DEKUJEME_POTVRDIME.en
        : base.dekujeme,
      chybaTelefon,
    };
  }
  /** Firma: staré texty ve všech jazycích (bez „ceny hned“ a bez „termín držíme“). */
  if (zdroj === 'firma') {
    const base = lang === 'cs' ? CS : lang === 'en' ? EN : FIRMA[lang];
    return { ...base, chybaTelefon };
  }
  const base = lang === 'cs' ? CS : EN;
  return { ...base, chybaTelefon };
}

/** Štítek na první obrazovce doporučeného hosta. */
export function poptavkaStitekDoporuceni(lang: GuideLang): string {
  return doporuceniTexty(lang).poptavkaStitek;
}

function poptavkaLocale(lang: GuideLang): string {
  if (lang === 'zh-Hant') return 'zh-Hant';
  if (lang === 'cs') return 'cs-CZ';
  if (lang === 'en') return 'en-GB';
  return lang;
}

function ymdNaUtc(ymd: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Datum YMD → lokalizovaný zápis (cs: 12. 12. 2026, en: 12 Dec 2026). */
export function formatDatumPoptavky(ymd: string, lang: GuideLang): string {
  const dt = ymdNaUtc(ymd);
  if (!dt) return ymd;
  const [y, m, d] = ymd.split('-').map(Number);
  try {
    return new Intl.DateTimeFormat(poptavkaLocale(lang), {
      day: 'numeric',
      month: lang === 'cs' ? 'numeric' : 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(dt);
  } catch {
    return `${d}. ${m}. ${y}`;
  }
}

/**
 * Rozsah příjezd–odjezd pro souhrn (věrnost / NEJDE).
 * Stejný měsíc zkrátí, jiný měsíc obě data se společným rokem, jiný rok obě celá.
 * cs přesně podle zvyku s mezerami. Ostatní jazyky: den + zkratka měsíce (en-GB: 10–12 Dec 2026),
 * ať 10/12 není dvojznačné.
 */
export function formatRozsahPoptavky(od: string, doYmd: string, lang: GuideLang): string {
  const a = ymdNaUtc(od);
  const b = ymdNaUtc(doYmd);
  if (!a || !b) {
    return `${formatDatumPoptavky(od, lang)} – ${formatDatumPoptavky(doYmd, lang)}`;
  }

  const [y1, m1, d1] = od.split('-').map(Number);
  const [y2, m2, d2] = doYmd.split('-').map(Number);

  if (lang === 'cs') {
    if (y1 === y2 && m1 === m2) return `${d1}.–${d2}. ${m1}. ${y1}`;
    if (y1 === y2) return `${d1}. ${m1}. – ${d2}. ${m2}. ${y1}`;
    return `${d1}. ${m1}. ${y1} – ${d2}. ${m2}. ${y2}`;
  }

  const locale = poptavkaLocale(lang);
  try {
    const fmt = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
    if (typeof fmt.formatRange === 'function') return fmt.formatRange(a, b);
  } catch {
    /* fallback níže */
  }
  return `${formatDatumPoptavky(od, lang)} – ${formatDatumPoptavky(doYmd, lang)}`;
}

/** Rozsah bez roku pro hustý souhrn na Termínu: „25.–26. 11.“ */
export function formatRozsahPoptavkyBezRoku(od: string, doYmd: string, lang: GuideLang): string {
  const [y1, m1, d1] = od.split('-').map(Number);
  const [y2, m2, d2] = doYmd.split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) {
    return formatRozsahPoptavky(od, doYmd, lang);
  }
  if (lang === 'zh-Hant') {
    if (m1 === m2) return `${m1}/${d1}–${d2}`;
    return `${m1}/${d1}–${m2}/${d2}`;
  }
  if (lang === 'cs') {
    if (m1 === m2) return `${d1}.–${d2}. ${m1}.`;
    return `${d1}. ${m1}. – ${d2}. ${m2}.`;
  }
  const a = ymdNaUtc(od);
  const b = ymdNaUtc(doYmd);
  if (a && b) {
    try {
      const fmt = new Intl.DateTimeFormat(poptavkaLocale(lang), {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      });
      if (typeof fmt.formatRange === 'function') return fmt.formatRange(a, b);
    } catch {
      /* */
    }
  }
  if (m1 === m2) return `${d1}.–${d2}. ${m1}.`;
  return `${d1}. ${m1}. – ${d2}. ${m2}.`;
}
