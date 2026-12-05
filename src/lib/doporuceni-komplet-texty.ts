import { sRecenziNaKonci } from './recenze-odkaz';
import type { GuideLang, LText } from './types';

/** Přechodová věta před výhodami (e-mail i stránka, režim první). */
export const vyhodyUvod: LText = {
  cs: 'Jako poděkování jsme pro vás připravili 3\u00a0výhody:',
  en: 'As a thank you, we have prepared 3\u00a0benefits for you:',
  de: 'Als Dankeschön haben wir 3\u00a0Vorteile für Sie vorbereitet:',
  pl: 'W podziękowaniu przygotowaliśmy dla Was 3\u00a0korzyści:',
  uk: 'Як подяку ми підготували для вас 3\u00a0переваги:',
  'zh-Hant': '為感謝您，我們準備了 3\u00a0項優惠：',
  es: 'Como agradecimiento, hemos preparado 3\u00a0ventajas para ustedes:',
  fr: 'En guise de remerciement, nous avons préparé 3\u00a0avantages pour vous :',
  it: 'Come ringraziamento abbiamo preparato 3\u00a0vantaggi per voi:',
  pt: 'Como agradecimento, preparámos 3\u00a0vantagens para vocês:',
  sv: 'Som tack har vi förberett 3\u00a0förmåner för er:',
  hu: 'Köszönetképpen 3\u00a0előnyt készítettünk Önöknek:',
  da: 'Som tak har vi forberedt 3\u00a0fordele til jer:',
  fi: 'Kiitoksena olemme valmistaneet teille 3\u00a0etua:',
};

/** Režim další (návrat z plochy). Bez tečky. */
export const dalsiNadpis: LText = {
  cs: 'Děkujeme, že se k nám vracíte',
  en: 'Thank you for coming back to us',
  de: 'Danke, dass Sie zu uns zurückkehren',
  pl: 'Dziękujemy, że do nas wracacie',
  uk: 'Дякуємо, що повертаєтеся до нас',
  'zh-Hant': '感謝您再次回來',
  es: 'Gracias por volver con nosotros',
  fr: 'Merci de revenir chez nous',
  it: 'Grazie di tornare da noi',
  pt: 'Obrigado por voltarem até nós',
  sv: 'Tack för att ni kommer tillbaka till oss',
  hu: 'Köszönjük, hogy visszatérnek hozzánk',
  da: 'Tak fordi I kommer tilbage til os',
  fi: 'Kiitos, että palaatte luoksemme',
};

export const dalsiVeta: LText = {
  cs: 'Těšíme se na váš další pobyt.',
  en: 'We look forward to your next stay.',
  de: 'Wir freuen uns auf Ihren nächsten Aufenthalt.',
  pl: 'Czekamy na Wasz kolejny pobyt.',
  uk: 'Чекаємо на ваше наступне перебування.',
  'zh-Hant': '期待您的下一次住宿。',
  es: 'Esperamos su próxima estancia.',
  fr: 'Nous avons hâte de vous revoir pour un prochain séjour.',
  it: 'Non vediamo l’ora del vostro prossimo soggiorno.',
  pt: 'Estamos ansiosos pela vossa próxima estadia.',
  sv: 'Vi ser fram emot er nästa vistelse.',
  hu: 'Várjuk Önöket a következő tartózkodásra.',
  da: 'Vi glæder os til jeres næste ophold.',
  fi: 'Odotamme jo seuraavaa majoitustanne.',
};

export const radek1Nadpis: LText = {
  cs: 'Rezervovat pobyt',
  en: 'Book a stay',
  de: 'Aufenthalt buchen',
  pl: 'Zarezerwować pobyt',
  uk: 'Забронювати перебування',
  'zh-Hant': '預訂住宿',
  es: 'Reservar una estancia',
  fr: 'Réserver un séjour',
  it: 'Prenotare un soggiorno',
  pt: 'Reservar uma estadia',
  sv: 'Boka en vistelse',
  hu: 'Szállás foglalása',
  da: 'Book et ophold',
  fi: 'Varatkaa majoitus',
};

export const radek1Pod: LText = {
  cs: 'Váš dárek: sleva 5 %',
  en: 'Your gift: 5% off',
  de: 'Ihr Geschenk: 5 % Rabatt',
  pl: 'Wasz prezent: zniżka 5 %',
  uk: 'Ваш подарунок: знижка 5 %',
  'zh-Hant': '您的禮物：5% 折扣',
  es: 'Su regalo: 5 % de descuento',
  fr: 'Votre cadeau : 5 % de réduction',
  it: 'Il vostro regalo: sconto del 5 %',
  pt: 'O vosso presente: 5 % de desconto',
  sv: 'Er present: 5 % rabatt',
  hu: 'Ajándékuk: 5 % kedvezmény',
  da: 'Jeres gave: 5 % rabat',
  fi: 'Lahjanne: 5 % alennus',
};

export const radek1Tlacitko: LText = {
  cs: 'Rezervovat ›',
  en: 'Book ›',
  de: 'Buchen ›',
  pl: 'Zarezerwować ›',
  uk: 'Забронювати ›',
  'zh-Hant': '預訂 ›',
  es: 'Reservar ›',
  fr: 'Réserver ›',
  it: 'Prenotare ›',
  pt: 'Reservar ›',
  sv: 'Boka ›',
  hu: 'Foglalás ›',
  da: 'Book ›',
  fi: 'Varaa ›',
};

export const radek2Nadpis: LText = {
  cs: 'Doporučit přátelům',
  en: 'Recommend to friends',
  de: 'Freunden empfehlen',
  pl: 'Polecić bliskim',
  uk: 'Рекомендувати друзям',
  'zh-Hant': '推薦給親友',
  es: 'Recomendar a amigos',
  fr: 'Recommander à des amis',
  it: 'Consigliare agli amici',
  pt: 'Recomendar a amigos',
  sv: 'Rekommendera till vänner',
  hu: 'Ajánlás ismerősöknek',
  da: 'Anbefal til venner',
  fi: 'Suositelkaa ystäville',
};

export const radek2Pod: LText = {
  cs: 'Sleva jim, odměna vám',
  en: 'A discount for them, a reward for you',
  de: 'Rabatt für sie, Belohnung für Sie',
  pl: 'Zniżka dla nich, nagroda dla Was',
  uk: 'Знижка їм, винагорода вам',
  'zh-Hant': '他們享折扣，您得回饋',
  es: 'Descuento para ellos, recompensa para ustedes',
  fr: 'Réduction pour eux, récompense pour vous',
  it: 'Sconto per loro, premio per voi',
  pt: 'Desconto para eles, recompensa para vocês',
  sv: 'Rabatt till dem, belöning till er',
  hu: 'Kedvezmény nekik, jutalom Önöknek',
  da: 'Rabat til dem, belønning til jer',
  fi: 'Heille alennus, teille palkkio',
};

export const radek2Tlacitko: LText = {
  cs: 'Poslat ›',
  en: 'Send ›',
  de: 'Senden ›',
  pl: 'Wysłać ›',
  uk: 'Надіслати ›',
  'zh-Hant': '傳送 ›',
  es: 'Enviar ›',
  fr: 'Envoyer ›',
  it: 'Inviare ›',
  pt: 'Enviar ›',
  sv: 'Skicka ›',
  hu: 'Küldés ›',
  da: 'Send ›',
  fi: 'Lähetä ›',
};

export const radek3Nadpis: LText = {
  cs: 'Přidat na plochu',
  en: 'Add to home screen',
  de: 'Zum Startbildschirm',
  pl: 'Dodać na ekran',
  uk: 'Додати на екран',
  'zh-Hant': '加到主畫面',
  es: 'Añadir a la pantalla',
  fr: 'Ajouter à l’écran d’accueil',
  it: 'Aggiungere a Home',
  pt: 'Adicionar ao ecrã',
  sv: 'Lägg till på hemskärmen',
  hu: 'Kezdőképernyőre',
  da: 'Føj til hjemmeskærm',
  fi: 'Lisätkää kotinäytölle',
};

export const radek3Pod: LText = {
  cs: 'Příště bez hledání',
  en: 'Next time without searching',
  de: 'Nächstes Mal ohne Suchen',
  pl: 'Następnym razem bez szukania',
  uk: 'Наступного разу без пошуку',
  'zh-Hant': '下次不用再找',
  es: 'La próxima vez sin buscar',
  fr: 'La prochaine fois sans chercher',
  it: 'La prossima volta senza cercare',
  pt: 'Da próxima vez sem procurar',
  sv: 'Nästa gång utan att leta',
  hu: 'Legközelebb keresés nélkül',
  da: 'Næste gang uden at lede',
  fi: 'Ensi kerralla ilman etsimistä',
};

export const radek3Tlacitko: LText = {
  cs: 'Přidat ›',
  en: 'Add ›',
  de: 'Hinzufügen ›',
  pl: 'Dodać ›',
  uk: 'Додати ›',
  'zh-Hant': '加入 ›',
  es: 'Añadir ›',
  fr: 'Ajouter ›',
  it: 'Aggiungere ›',
  pt: 'Adicionar ›',
  sv: 'Lägg till ›',
  hu: 'Hozzáadás ›',
  da: 'Tilføj ›',
  fi: 'Lisää ›',
};

export const blizciNadpis: LText = {
  cs: 'Pro vaše blízké',
  en: 'For people close to you',
  de: 'Für Ihre Liebsten',
  pl: 'Dla Waszych bliskich',
  uk: 'Для ваших близьких',
  'zh-Hant': '給您的親友',
  es: 'Para sus seres queridos',
  fr: 'Pour vos proches',
  it: 'Per le persone care',
  pt: 'Para as pessoas próximas',
  sv: 'För era nära',
  hu: 'Az Önök szeretteinek',
  da: 'Til jeres nærmeste',
  fi: 'Läheisillenne',
};

export const blizciText: LText = {
  cs: 'Pošlete přátelům svůj odkaz. Oni dostanou slevu a vy od nás odměnu.',
  en: 'Send your friends your link. They get a discount and you get a reward from us.',
  de: 'Senden Sie Ihren Link an Freunde. Ihre Freunde erhalten einen Rabatt, Sie von uns eine Belohnung.',
  pl: 'Wyślijcie bliskim swój link. Oni dostaną zniżkę, a Wy od nas nagrodę.',
  uk: 'Надішліть друзям своє посилання. Вони отримають знижку, а ви від нас винагороду.',
  'zh-Hant': '把您的連結傳給親友。他們享折扣，您得到回饋。',
  es: 'Envíen a sus amigos su enlace. Ellos reciben un descuento y ustedes una recompensa de nosotros.',
  fr: 'Envoyez votre lien à vos amis. Ils obtiennent une réduction et vous une récompense de notre part.',
  it: 'Inviate agli amici il vostro link. Loro ottengono uno sconto e voi da noi un premio.',
  pt: 'Enviem aos amigos a vossa ligação. Eles recebem um desconto e vocês uma recompensa nossa.',
  sv: 'Skicka er länk till vänner. De får rabatt och ni en belöning från oss.',
  hu: 'Küldjék el ismerőseiknek a linkjüket. Ők kedvezményt kapnak, Önök pedig jutalmat tőlünk.',
  da: 'Send jeres link til venner. De får rabat, og I får en belønning fra os.',
  fi: 'Lähettäkää ystäville oma linkkinne. He saavat alennuksen ja te palkkion meiltä.',
};

export const blizciPodrobnosti: LText = {
  cs: 'Podrobnosti',
  en: 'Details',
  de: 'Details',
  pl: 'Szczegóły',
  uk: 'Подробиці',
  'zh-Hant': '詳情',
  es: 'Detalles',
  fr: 'Détails',
  it: 'Dettagli',
  pt: 'Detalhes',
  sv: 'Detaljer',
  hu: 'Részletek',
  da: 'Detaljer',
  fi: 'Lisätietoja',
};

/** Úvod u „i“ / Podrobnosti (schváleno 26. 11. 2026). */
export const blizciPrikladUvod: LText = {
  cs: 'Doporučte VIVIEN svým přátelům. Výhodu získáte oba.',
  en: 'Recommend VIVIEN to your friends. You both benefit.',
  de: 'Empfehlen Sie VIVIEN Ihren Freunden. Den Vorteil haben beide.',
  pl: 'Polećcie VIVIEN znajomym. Korzyść macie oboje.',
  uk: 'Порадьте VIVIEN друзям. Вигоду отримаєте обоє.',
  'zh-Hant': '把 VIVIEN 推薦給親友。雙方都有好處。',
  es: 'Recomiende VIVIEN a sus amigos. Ambos salen ganando.',
  fr: 'Recommandez VIVIEN à vos amis. Vous y gagnez tous les deux.',
  it: 'Consigliate VIVIEN agli amici. Il vantaggio è per entrambi.',
  pt: 'Recomendem a VIVIEN aos amigos. Ambos ficam a ganhar.',
  sv: 'Rekommendera VIVIEN till era vänner. Ni båda gynnas.',
  hu: 'Ajánlják a VIVIEN-t ismerőseiknek. Mindketten jól járnak.',
  da: 'Anbefal VIVIEN til jeres venner. I får begge noget ud af det.',
  fi: 'Suositelkaa VIVIENiä ystävillenne. Hyöty on molemmille.',
};

/** Příklad: přítel 4 000 → 3 800. */
export const blizciPrikladRadek1: LText = {
  cs: 'Pokud si Váš přítel vybere ubytování za 4\u00a0000\u00a0Kč, díky Vašemu doporučení zaplatí jen 3\u00a0800\u00a0Kč.',
  en: 'If your friend chooses a stay for 4\u00a0000\u00a0Kč, thanks to your recommendation they pay only 3\u00a0800\u00a0Kč.',
  de: 'Wenn Ihr Freund eine Unterkunft für 4\u00a0000\u00a0Kč wählt, zahlt er dank Ihrer Empfehlung nur 3\u00a0800\u00a0Kč.',
  pl: 'Jeśli znajomy wybierze pobyt za 4\u00a0000\u00a0Kč, dzięki Waszej rekomendacji zapłaci tylko 3\u00a0800\u00a0Kč.',
  uk: 'Якщо ваш друг обере проживання за 4\u00a0000\u00a0Kč, завдяки вашій рекомендації сплатить лише 3\u00a0800\u00a0Kč.',
  'zh-Hant': '若親友選擇 4\u00a0000\u00a0Kč 的住宿，因您的推薦只需付 3\u00a0800\u00a0Kč。',
  es: 'Si su amigo elige un alojamiento de 4\u00a0000\u00a0Kč, gracias a su recomendación paga solo 3\u00a0800\u00a0Kč.',
  fr: 'Si votre ami choisit un séjour à 4\u00a0000\u00a0Kč, grâce à votre recommandation il ne paie que 3\u00a0800\u00a0Kč.',
  it: 'Se il vostro amico sceglie un soggiorno da 4\u00a0000\u00a0Kč, grazie al vostro consiglio paga solo 3\u00a0800\u00a0Kč.',
  pt: 'Se o vosso amigo escolher uma estadia de 4\u00a0000\u00a0Kč, graças à vossa recomendação paga só 3\u00a0800\u00a0Kč.',
  sv: 'Om er vän väljer boende för 4\u00a0000\u00a0Kč betalar hen tack vare er rekommendation bara 3\u00a0800\u00a0Kč.',
  hu: 'Ha ismerősük 4\u00a0000\u00a0Kč-s szállást választ, az Önök ajánlása miatt csak 3\u00a0800\u00a0Kč-t fizet.',
  da: 'Hvis jeres ven vælger ophold til 4\u00a0000\u00a0Kč, betaler vedkommende takket være jeres anbefaling kun 3\u00a0800\u00a0Kč.',
  fi: 'Jos ystävänne valitsee 4\u00a0000\u00a0Kč:n majoituksen, hän maksaa suosituksenne ansiosta vain 3\u00a0800\u00a0Kč.',
};

/** Kredit doporučiteli za 1. pobyt (v příkladu 190 Kč = 5 % z 3 800). */
export const blizciPrikladRadek2: LText = {
  cs: 'Vy za jeho první pobyt získáte 190\u00a0Kč jako kredit na svůj další pobyt u nás.',
  en: 'For their first stay you get 190\u00a0Kč as credit toward your next stay with us.',
  de: 'Für seinen ersten Aufenthalt erhalten Sie 190\u00a0Kč als Guthaben für Ihren nächsten Aufenthalt bei uns.',
  pl: 'Za jego pierwszy pobyt dostaniecie 190\u00a0Kč jako kredyt na kolejny pobyt u nas.',
  uk: 'За його перше перебування отримаєте 190\u00a0Kč як кредит на своє наступне перебування в нас.',
  'zh-Hant': '就其首次住宿，您可獲得 190\u00a0Kč 點數，用於下次在我們這裡入住。',
  es: 'Por su primera estancia reciben 190\u00a0Kč como crédito para su próxima estancia con nosotros.',
  fr: 'Pour son premier séjour vous recevez 190\u00a0Kč en crédit pour votre prochain séjour chez nous.',
  it: 'Per il suo primo soggiorno ricevete 190\u00a0Kč di credito per il vostro prossimo soggiorno da noi.',
  pt: 'Pela primeira estadia dele recebem 190\u00a0Kč como crédito para a vossa próxima estadia connosco.',
  sv: 'För hens första vistelse får ni 190\u00a0Kč som kredit till er nästa vistelse hos oss.',
  hu: 'Az első tartózkodásáért 190\u00a0Kč kreditet kapnak a következő nálunk töltött tartózkodásra.',
  da: 'For vennens første ophold får I 190\u00a0Kč som kredit til jeres næste ophold hos os.',
  fi: 'Hänen ensimmäisestä majoituksestaan saatte 190\u00a0Kč krediittiä seuraavaan majoitukseenne meillä.',
};

/** Návraty: 2 % po 24 měsíců. */
export const blizciPrikladRadek3: LText = {
  cs: 'A pokud se k nám přítel vrátí? Z jeho dalších přímých pobytů budete získávat 2\u00a0% kreditu po dobu 24 měsíců.',
  en: 'And if your friend returns? From their further direct stays you earn 2\u00a0% credit for 24 months.',
  de: 'Und wenn der Freund wiederkommt? Von weiteren direkten Aufenthalten erhalten Sie 24 Monate lang 2\u00a0% Guthaben.',
  pl: 'A jeśli znajomy wróci? Z kolejnych bezpośrednich pobytów będziecie dostawać 2\u00a0% kredytu przez 24 miesiące.',
  uk: 'А якщо друг повернеться? З його подальших прямих перебувань отримуватимете 2\u00a0% кредиту протягом 24 місяців.',
  'zh-Hant': '若親友再來？其後續直接入住，您可在 24 個月內獲得 2\u00a0% 點數。',
  es: '¿Y si el amigo vuelve? De sus siguientes estancias directas obtienen un 2\u00a0% de crédito durante 24 meses.',
  fr: 'Et s’il revient ? Sur ses séjours directs suivants vous obtenez 2\u00a0% de crédit pendant 24 mois.',
  it: 'E se l’amico torna? Dai suoi successivi soggiorni diretti ottenete il 2\u00a0% di credito per 24 mesi.',
  pt: 'E se o amigo voltar? Das estadias diretas seguintes recebem 2\u00a0% de crédito durante 24 meses.',
  sv: 'Och om vännen kommer tillbaka? Från hens vidare direkta vistelser får ni 2\u00a0% kredit i 24 månader.',
  hu: 'És ha az ismerős visszatér? További közvetlen tartózkodásaiból 24 hónapig 2\u00a0% kreditet kapnak.',
  da: 'Og hvis vennen kommer igen? Fra vennens yderligere direkte ophold får I 2\u00a0% kredit i 24 måneder.',
  fi: 'Entä jos ystävä palaa? Hänen myöhemmistä suorista majoituksistaan saatte 2\u00a0% krediittiä 24 kuukauden ajan.',
};

/** Poznámka: bez městského poplatku. */
export const blizciPrikladRadek4: LText = {
  cs: 'Výhody se počítají z ceny ubytování bez městského poplatku z pobytu.',
  en: 'Benefits are calculated from the stay price without the city stay tax.',
  de: 'Vorteile werden vom Unterkunftspreis ohne die städtische Kurtaxe berechnet.',
  pl: 'Korzyści liczymy od ceny pobytu bez opłaty miejscowej.',
  uk: 'Переваги рахуємо від ціни проживання без міського туристичного збору.',
  'zh-Hant': '優惠依住宿價格計算，不含城市住宿稅。',
  es: 'Las ventajas se calculan sobre el precio del alojamiento sin la tasa turística municipal.',
  fr: 'Les avantages sont calculés sur le prix du séjour hors taxe de séjour municipale.',
  it: 'I vantaggi si calcolano sul prezzo del soggiorno senza la tassa di soggiorno comunale.',
  pt: 'As vantagens calculam-se sobre o preço da estadia sem a taxa municipal de alojamento.',
  sv: 'Förmånerna räknas från boendepriset utan den kommunala vistelseavgiften.',
  hu: 'Az előnyöket a szállás árából számoljuk, a városi idegenforgalmi adó nélkül.',
  da: 'Fordelene beregnes af opholdsprisen uden den kommunale turistafgift.',
  fi: 'Edut lasketaan majoituksen hinnasta ilman kaupungin majoitusveroa.',
};

/** Starší jednořádkový text (e-mail / prostý text). */
export const blizciPriklad: LText = {
  cs: 'Pokud si přítel vybere ubytování za 4 000 Kč, zaplatí 3 800 Kč. Vy získáte 190 Kč kredit.',
  en: 'If a friend chooses a stay for 4 000 Kč, they pay 3 800 Kč. You get 190 Kč credit.',
  de: 'Wählt ein Freund eine Unterkunft für 4 000 Kč, zahlt er 3 800 Kč. Sie erhalten 190 Kč Guthaben.',
  pl: 'Jeśli znajomy wybierze pobyt za 4 000 Kč, zapłaci 3 800 Kč. Wy dostaniecie 190 Kč kredytu.',
  uk: 'Якщо друг обере проживання за 4 000 Kč, сплатить 3 800 Kč. Ви отримаєте 190 Kč кредиту.',
  'zh-Hant': '若親友選擇 4 000 Kč 住宿，應付 3 800 Kč。您獲得 190 Kč 點數。',
  es: 'Si un amigo elige un alojamiento de 4 000 Kč, paga 3 800 Kč. Ustedes reciben 190 Kč de crédito.',
  fr: 'Si un ami choisit un séjour à 4 000 Kč, il paie 3 800 Kč. Vous recevez 190 Kč de crédit.',
  it: 'Se un amico sceglie un soggiorno da 4 000 Kč, paga 3 800 Kč. Voi ricevete 190 Kč di credito.',
  pt: 'Se um amigo escolher uma estadia de 4 000 Kč, paga 3 800 Kč. Vocês recebem 190 Kč de crédito.',
  sv: 'Om en vän väljer boende för 4 000 Kč betalar hen 3 800 Kč. Ni får 190 Kč kredit.',
  hu: 'Ha ismerős 4 000 Kč-s szállást választ, 3 800 Kč-t fizet. Önök 190 Kč kreditet kapnak.',
  da: 'Hvis en ven vælger ophold til 4 000 Kč, betaler vedkommende 3 800 Kč. I får 190 Kč kredit.',
  fi: 'Jos ystävä valitsee 4 000 Kč:n majoituksen, hän maksaa 3 800 Kč. Te saatte 190 Kč krediittiä.',
};

/** Starší poznámka (e-mail). Na stránce po odjezdu ji nahradil blizciPrikladRadek4. */
export const blizciPoznamka: LText = {
  cs: 'Na váš další pobyt tak máte slevu 5\u00a0% a k tomu slevu dalších 200\u00a0Kč.',
  en: 'For your next stay you then have a 5\u00a0% discount and an extra 200\u00a0Kč off.',
  de: 'Für Ihren nächsten Aufenthalt erhalten Sie damit 5\u00a0% Rabatt und zusätzlich 200\u00a0Kč Guthaben.',
  pl: 'Na kolejny pobyt macie wtedy zniżkę 5\u00a0% i dodatkowo 200\u00a0Kč.',
  uk: 'На наступне перебування так маєте знижку 5\u00a0% і ще знижку 200\u00a0Kč.',
  'zh-Hant': '下次入住因此享有 5\u00a0% 折扣，外加 200\u00a0Kč。',
  es: 'Para su próxima estancia tienen así un 5\u00a0% de descuento y 200\u00a0Kč más.',
  fr: 'Pour votre prochain séjour vous avez ainsi 5\u00a0% de réduction et 200\u00a0Kč de plus.',
  it: 'Per il prossimo soggiorno avete così lo sconto del 5\u00a0% e altri 200\u00a0Kč.',
  pt: 'Na próxima estadia ficam assim com 5\u00a0% de desconto e mais 200\u00a0Kč.',
  sv: 'Till nästa vistelse har ni då 5\u00a0% rabatt och ytterligare 200\u00a0Kč.',
  hu: 'A következő tartózkodásra így 5\u00a0% kedvezményük van, és további 200\u00a0Kč.',
  da: 'Til jeres næste ophold har I så 5\u00a0% rabat og yderligere 200\u00a0Kč.',
  fi: 'Seuraavaan majoitukseenne saatte siis 5\u00a0% alennuksen ja lisäksi 200\u00a0Kč:n alennuksen.',
};

export const blizciEmail: LText = {
  cs: 'Poslat e-mailem',
  en: 'Send by email',
  de: 'Per E-Mail senden',
  pl: 'Wysłać e-mailem',
  uk: 'Надіслати е-поштою',
  'zh-Hant': '用電子郵件傳送',
  es: 'Enviar por correo',
  fr: 'Envoyer par e-mail',
  it: 'Inviare per e-mail',
  pt: 'Enviar por e-mail',
  sv: 'Skicka med e-post',
  hu: 'Küldés e-mailben',
  da: 'Send med e-mail',
  fi: 'Lähetä sähköpostilla',
};

export const blizciWhatsapp: LText = {
  cs: 'Poslat přes WhatsApp',
  en: 'Send via WhatsApp',
  de: 'Über WhatsApp senden',
  pl: 'Wysłać przez WhatsApp',
  uk: 'Надіслати через WhatsApp',
  'zh-Hant': '用 WhatsApp 傳送',
  es: 'Enviar por WhatsApp',
  fr: 'Envoyer via WhatsApp',
  it: 'Inviare con WhatsApp',
  pt: 'Enviar pelo WhatsApp',
  sv: 'Skicka via WhatsApp',
  hu: 'Küldés WhatsAppon',
  da: 'Send via WhatsApp',
  fi: 'Lähetä WhatsAppilla',
};

export const blizciKopie: LText = {
  cs: 'Kopírovat odkaz',
  en: 'Copy the link',
  de: 'Link kopieren',
  pl: 'Skopiować link',
  uk: 'Скопіювати посилання',
  'zh-Hant': '複製連結',
  es: 'Copiar el enlace',
  fr: 'Copier le lien',
  it: 'Copiare il link',
  pt: 'Copiar a ligação',
  sv: 'Kopiera länken',
  hu: 'Link másolása',
  da: 'Kopiér linket',
  fi: 'Kopioi linkki',
};

export const blizciZkopirovano: LText = {
  cs: 'Zkopírováno',
  en: 'Copied',
  de: 'Kopiert',
  pl: 'Skopiowano',
  uk: 'Скопійовано',
  'zh-Hant': '已複製',
  es: 'Copiado',
  fr: 'Copié',
  it: 'Copiato',
  pt: 'Copiado',
  sv: 'Kopierat',
  hu: 'Másolva',
  da: 'Kopieret',
  fi: 'Kopioitu',
};

export const tipEmailLabel: LText = {
  cs: 'E-mail kamaráda',
  en: 'Friend’s email',
  de: 'E-Mail der Freundin / des Freundes',
  pl: 'E-mail bliskiej osoby',
  uk: 'Е-пошта друга',
  'zh-Hant': '親友的電子郵件',
  es: 'Correo del amigo',
  fr: 'E-mail de l’ami',
  it: 'E-mail dell’amico',
  pt: 'E-mail do amigo',
  sv: 'Vännens e-post',
  hu: 'Ismerős e-mailcíme',
  da: 'Vennens e-mail',
  fi: 'Ystävän sähköposti',
};

export const tipJmenoLabel: LText = {
  cs: 'Vaše křestní jméno',
  en: 'Your first name',
  de: 'Ihr Vorname',
  pl: 'Wasze imię',
  uk: 'Ваше ім’я',
  'zh-Hant': '您的名字',
  es: 'Su nombre',
  fr: 'Votre prénom',
  it: 'Il vostro nome',
  pt: 'O vosso nome próprio',
  sv: 'Ert förnamn',
  hu: 'Az Önök keresztneve',
  da: 'Jeres fornavn',
  fi: 'Etunimenne',
};

export const tipOdeslat: LText = {
  cs: 'Odeslat',
  en: 'Send',
  de: 'Senden',
  pl: 'Wysłać',
  uk: 'Надіслати',
  'zh-Hant': '傳送',
  es: 'Enviar',
  fr: 'Envoyer',
  it: 'Inviare',
  pt: 'Enviar',
  sv: 'Skicka',
  hu: 'Küldés',
  da: 'Send',
  fi: 'Lähetä',
};

export const tipSoukromi: LText = {
  cs: 'Adresu použijeme jen pro tento e-mail a neukládáme ji.',
  en: 'We use the address only for this email and do not store it.',
  de: 'Die Adresse verwenden wir nur für diese E-Mail und speichern sie nicht.',
  pl: 'Adresu użyjemy tylko do tego e-maila i go nie zapisujemy.',
  uk: 'Адресу використаємо лише для цього листа і не зберігаємо її.',
  'zh-Hant': '我們只用這個地址寄出本信，不會儲存。',
  es: 'Usamos la dirección solo para este correo y no la guardamos.',
  fr: 'Nous utilisons l’adresse uniquement pour cet e-mail et ne la conservons pas.',
  it: 'Usiamo l’indirizzo solo per questa e-mail e non lo salviamo.',
  pt: 'Usamos o endereço só para este e-mail e não o guardamos.',
  sv: 'Vi använder adressen bara för det här mejlet och sparar den inte.',
  hu: 'A címet csak ehhez az e-mailhez használjuk, és nem tároljuk.',
  da: 'Vi bruger adressen kun til denne e-mail og gemmer den ikke.',
  fi: 'Käytämme osoitetta vain tähän sähköpostiin emmekä tallenna sitä.',
};

export const tipOdeslano: LText = {
  cs: 'Odesláno, děkujeme za doporučení.',
  en: 'Sent. Thank you for the recommendation.',
  de: 'Gesendet. Danke für die Empfehlung.',
  pl: 'Wysłano. Dziękujemy za polecenie.',
  uk: 'Надіслано. Дякуємо за рекомендацію.',
  'zh-Hant': '已傳送。感謝您的推薦。',
  es: 'Enviado. Gracias por la recomendación.',
  fr: 'Envoyé. Merci pour la recommandation.',
  it: 'Inviato. Grazie per la raccomandazione.',
  pt: 'Enviado. Obrigado pela recomendação.',
  sv: 'Skickat. Tack för rekommendationen.',
  hu: 'Elküldve. Köszönjük az ajánlást.',
  da: 'Sendt. Tak for anbefalingen.',
  fi: 'Lähetetty. Kiitos suosituksesta.',
};

export const tipChybaEmail: LText = {
  cs: 'Zkontrolujte e-mailovou adresu.',
  en: 'Check the email address.',
  de: 'Prüfen Sie die E-Mail-Adresse.',
  pl: 'Sprawdźcie adres e-mail.',
  uk: 'Перевірте адресу е-пошти.',
  'zh-Hant': '請檢查電子郵件地址。',
  es: 'Comprueben la dirección de correo.',
  fr: 'Vérifiez l’adresse e-mail.',
  it: 'Controllate l’indirizzo e-mail.',
  pt: 'Verifiquem o endereço de e-mail.',
  sv: 'Kontrollera e-postadressen.',
  hu: 'Ellenőrizzék az e-mailcímet.',
  da: 'Tjek e-mailadressen.',
  fi: 'Tarkistakaa sähköpostiosoite.',
};

export const tipLimit: LText = {
  cs: 'Dnes už nelze odeslat více tipů. Zkuste to zítra.',
  en: 'You cannot send more tips today. Try again tomorrow.',
  de: 'Heute können Sie keine weiteren Tipps senden. Versuchen Sie es morgen.',
  pl: 'Dziś nie można wysłać więcej tipów. Spróbujcie jutro.',
  uk: 'Сьогодні більше порад надіслати не можна. Спробуйте завтра.',
  'zh-Hant': '今天無法再傳送更多推薦。請明天再試。',
  es: 'Hoy no se pueden enviar más consejos. Prueben mañana.',
  fr: 'Vous ne pouvez plus envoyer de conseils aujourd’hui. Réessayez demain.',
  it: 'Oggi non si possono inviare altri consigli. Riprovate domani.',
  pt: 'Hoje já não podem enviar mais dicas. Tentem amanhã.',
  sv: 'Ni kan inte skicka fler tips i dag. Försök i morgon.',
  hu: 'Ma már nem küldhetnek több tippet. Próbálják holnap.',
  da: 'I kan ikke sende flere tip i dag. Prøv i morgen.',
  fi: 'Tänään ei voi lähettää enempää vinkkejä. Kokeilkaa huomenna.',
};

/** WhatsApp / kopírování: text bez odkazu (odkaz se přidá za text). */
export function tipZpravaWhatsapp(lang: GuideLang): string {
  const m: Record<GuideLang, string> = {
    cs: 'Ahoj, posílám tip na ubytování v centru Českých Budějovic: apartmány VIVIEN, každý s vlastní atmosférou a krásnou zahradou. Přes tenhle odkaz máš na první pobyt slevu 5 %:',
    en: 'Hi, here is a tip for a stay in the centre of České Budějovice: VIVIEN apartments, each with its own atmosphere and a lovely garden. With this link you get 5% off your first stay:',
    de: 'Hallo, ein Tipp für eine Unterkunft im Zentrum von České Budějovice: die VIVIEN Apartments, jedes mit eigener Atmosphäre und schönem Garten. Mit diesem Link bekommst du beim ersten Aufenthalt 5 % Rabatt:',
    pl: 'Cześć, mam tip na nocleg w centrum Czeskich Budziejowic: apartamenty VIVIEN, każdy z własnym klimatem i pięknym ogrodem. Z tym linkiem masz na pierwszy pobyt zniżkę 5 %:',
    uk: 'Привіт, надсилаю пораду щодо житла в центрі Чеських Будейовиць: апартаменти VIVIEN, кожні зі своєю атмосферою та гарним садом. За цим посиланням маєш на перше перебування знижку 5 %:',
    'zh-Hant': '你好，推薦捷克布傑約維采市中心的住宿：VIVIEN 公寓，各有風格與美麗花園。透過這個連結，首次入住可享 5% 折扣：',
    es: 'Hola, te paso una recomendación de alojamiento en el centro de České Budějovice: apartamentos VIVIEN, cada uno con su ambiente y un jardín bonito. Con este enlace tienes un 5 % de descuento en la primera estancia:',
    fr: 'Salut, je t’envoie un bon plan d’hébergement au centre de České Budějovice : les appartements VIVIEN, chacun avec son ambiance et un beau jardin. Avec ce lien tu as 5 % de réduction sur le premier séjour :',
    it: 'Ciao, ti mando un consiglio per un alloggio nel centro di České Budějovice: gli appartamenti VIVIEN, ognuno con la sua atmosfera e un bel giardino. Con questo link hai lo sconto del 5 % sul primo soggiorno:',
    pt: 'Olá, mando-te uma dica de alojamento no centro de České Budějovice: apartamentos VIVIEN, cada um com a sua atmosfera e um jardim bonito. Com esta ligação tens 5 % de desconto na primeira estadia:',
    sv: 'Hej, här är ett tips på boende i centrum av České Budějovice: VIVIEN-lägenheter, var och en med egen känsla och en fin trädgård. Med den här länken får du 5 % rabatt på första vistelsen:',
    hu: 'Szia, tippet küldök szállásra České Budějovice belvárosában: a VIVIEN apartmanok, mindegyik saját hangulattal és szép kerttel. Ezzel a linkkel az első tartózkodásra 5 % kedvezményt kapsz:',
    da: 'Hej, her er et tip til overnatning i centrum af České Budějovice: VIVIEN-lejligheder, hver med sin stemning og en fin have. Med det her link får du 5 % rabat på første ophold:',
    fi: 'Hei, lähetän vinkin majoituksesta České Budějovicen keskustassa: VIVIEN-asunnot, joissa jokaisessa on oma tunnelmansa, ja kaunis puutarha. Tämän linkin kautta saat ensimmäisestä majoituksesta 5 % alennuksen:',
  };
  return m[lang] || m.en;
}

/** Tip + odkaz + recenze (hlas tipu „u nich“, 29. 11. 2026). */
export function tipZpravaSOdkazem(lang: GuideLang, odkaz: string): string {
  return sRecenziNaKonci(`${tipZpravaWhatsapp(lang)} ${odkaz}`, lang, 'tip');
}

export const tipEmailPredmet: LText = {
  cs: 'Tip na ubytování v Českých Budějovicích',
  en: 'A tip for a stay in České Budějovice',
  de: 'Tipp für eine Unterkunft in České Budějovice',
  pl: 'Tip na nocleg w Czeskich Budziejowicach',
  uk: 'Порада щодо житла в Чеських Будейовицях',
  'zh-Hant': '捷克布傑約維采住宿推薦',
  es: 'Consejo de alojamiento en České Budějovice',
  fr: 'Conseil d’hébergement à České Budějovice',
  it: 'Consiglio per un alloggio a České Budějovice',
  pt: 'Dica de alojamento em České Budějovice',
  sv: 'Tips på boende i České Budějovice',
  hu: 'Szállástipp České Budějovicében',
  da: 'Tip til overnatning i České Budějovice',
  fi: 'Majoitusvinkki České Budějoviceen',
};

export function tipEmailNadpis(jmeno: string, lang: GuideLang): string {
  const m: Record<GuideLang, string> = {
    cs: `${jmeno} vám posílá tip`,
    en: `${jmeno} is sending you a tip`,
    de: `${jmeno} schickt Ihnen einen Tipp`,
    pl: `${jmeno} przesyła Wam tip`,
    uk: `${jmeno} надсилає вам пораду`,
    'zh-Hant': `${jmeno} 向您推薦`,
    es: `${jmeno} les envía un consejo`,
    fr: `${jmeno} vous envoie un conseil`,
    it: `${jmeno} vi manda un consiglio`,
    pt: `${jmeno} envia-vos uma dica`,
    sv: `${jmeno} skickar er ett tips`,
    hu: `${jmeno} tippet küld Önöknek`,
    da: `${jmeno} sender jer et tip`,
    fi: `${jmeno} lähettää teille vinkin`,
  };
  return m[lang] || m.en;
}

export function tipEmailTelo(lang: GuideLang): string {
  const m: Record<GuideLang, string> = {
    cs: 'Ahoj, posílám tip na ubytování v centru Českých Budějovic: apartmány VIVIEN, každý s vlastní atmosférou a krásnou zahradou.',
    en: 'Hi, here is a tip for a stay in the centre of České Budějovice: VIVIEN apartments, each with its own atmosphere and a lovely garden.',
    de: 'Guten Tag, ein Tipp für eine Unterkunft im Zentrum von České Budějovice: die VIVIEN Apartments, jedes mit eigener Atmosphäre und schönem Garten.',
    pl: 'Cześć, mam tip na nocleg w centrum Czeskich Budziejowic: apartamenty VIVIEN, każdy z własnym klimatem i pięknym ogrodem.',
    uk: 'Привіт, надсилаю пораду щодо житла в центрі Чеських Будейовиць: апартаменти VIVIEN, кожні зі своєю атмосферою та гарним садом.',
    'zh-Hant': '你好，推薦捷克布傑約維采市中心的住宿：VIVIEN 公寓，各有風格與美麗花園。',
    es: 'Hola, les mando un consejo de alojamiento en el centro de České Budějovice: apartamentos VIVIEN, cada uno con su ambiente y un jardín bonito.',
    fr: 'Bonjour, voici un conseil d’hébergement au centre de České Budějovice : les appartements VIVIEN, chacun avec son ambiance et un beau jardin.',
    it: 'Ciao, vi mando un consiglio per un alloggio nel centro di České Budějovice: gli appartamenti VIVIEN, ognuno con la sua atmosfera e un bel giardino.',
    pt: 'Olá, mando-vos uma dica de alojamento no centro de České Budějovice: apartamentos VIVIEN, cada um com a sua atmosfera e um jardim bonito.',
    sv: 'Hej, här är ett tips på boende i centrum av České Budějovice: VIVIEN-lägenheter, var och en med egen känsla och en fin trädgård.',
    hu: 'Szia, tippet küldök szállásra České Budějovice belvárosában: a VIVIEN apartmanok, mindegyik saját hangulattal és szép kerttel.',
    da: 'Hej, her er et tip til overnatning i centrum af České Budějovice: VIVIEN-lejligheder, hver med sin stemning og en fin have.',
    fi: 'Hei, lähetän vinkin majoituksesta České Budějovicen keskustassa: VIVIEN-asunnot, joissa jokaisessa on oma tunnelmansa, ja kaunis puutarha.',
  };
  return m[lang] || m.en;
}

export const tipEmailSleva: LText = {
  cs: 'Přes tenhle odkaz máš na první pobyt slevu 5 %.',
  en: 'With this link you get 5% off your first stay.',
  de: 'Mit diesem Link erhalten Sie beim ersten Aufenthalt 5 % Rabatt.',
  pl: 'Z tym linkiem masz na pierwszy pobyt zniżkę 5 %.',
  uk: 'За цим посиланням маєш на перше перебування знижку 5 %.',
  'zh-Hant': '透過這個連結，首次入住可享 5% 折扣。',
  es: 'Con este enlace tienes un 5 % de descuento en la primera estancia.',
  fr: 'Avec ce lien tu as 5 % de réduction sur le premier séjour.',
  it: 'Con questo link hai lo sconto del 5 % sul primo soggiorno.',
  pt: 'Com esta ligação tens 5 % de desconto na primeira estadia.',
  sv: 'Med den här länken får du 5 % rabatt på första vistelsen.',
  hu: 'Ezzel a linkkel az első tartózkodásra 5 % kedvezményt kapsz.',
  da: 'Med det her link får du 5 % rabat på første ophold.',
  fi: 'Tämän linkin kautta saat ensimmäisestä majoituksesta 5 % alennuksen.',
};

export const tipEmailTlacitko: LText = {
  cs: 'Prohlédnout',
  en: 'Take a look',
  de: 'Ansehen',
  pl: 'Zobaczyć',
  uk: 'Переглянути',
  'zh-Hant': '查看',
  es: 'Ver',
  fr: 'Voir',
  it: 'Guardare',
  pt: 'Ver',
  sv: 'Titta',
  hu: 'Megnézni',
  da: 'Se',
  fi: 'Katso',
};

export function tipEmailPaticka(jmeno: string, lang: GuideLang): string {
  const m: Record<GuideLang, string> = {
    cs: `Tento tip vám přes VIVIEN Apartments posílá ${jmeno}. Vaši adresu jsme použili jen pro tuto zprávu a dál ji neukládáme.`,
    en: `This tip is sent to you via VIVIEN Apartments by ${jmeno}. We used your address only for this message and do not store it.`,
    de: `Diesen Tipp schickt Ihnen ${jmeno} über VIVIEN Apartments. Ihre Adresse haben wir nur für diese Nachricht verwendet und speichern sie nicht.`,
    pl: `Ten tip przesyła Wam ${jmeno} przez VIVIEN Apartments. Waszego adresu użyliśmy tylko do tej wiadomości i go nie zapisujemy.`,
    uk: `Цю пораду вам через VIVIEN Apartments надсилає ${jmeno}. Вашу адресу ми використали лише для цього повідомлення і далі її не зберігаємо.`,
    'zh-Hant': `這則推薦由 ${jmeno} 透過 VIVIEN Apartments 傳送給您。我們只用您的地址寄出本訊息，不會儲存。`,
    es: `Este consejo se lo envía ${jmeno} a través de VIVIEN Apartments. Usamos su dirección solo para este mensaje y no la guardamos.`,
    fr: `Ce conseil vous est envoyé via VIVIEN Apartments par ${jmeno}. Nous avons utilisé votre adresse uniquement pour ce message et ne la conservons pas.`,
    it: `Questo consiglio vi arriva tramite VIVIEN Apartments da ${jmeno}. Abbiamo usato il vostro indirizzo solo per questo messaggio e non lo salviamo.`,
    pt: `Esta dica é-vos enviada através da VIVIEN Apartments por ${jmeno}. Usámos o vosso endereço só para esta mensagem e não o guardamos.`,
    sv: `Det här tipset skickas till er via VIVIEN Apartments av ${jmeno}. Vi använde er adress bara för det här meddelandet och sparar den inte.`,
    hu: `Ezt a tippet ${jmeno} küldi Önöknek a VIVIEN Apartmentsen keresztül. A címüket csak ehhez az üzenethez használtuk, és nem tároljuk.`,
    da: `Det her tip sendes til jer via VIVIEN Apartments af ${jmeno}. Vi brugte jeres adresse kun til denne besked og gemmer den ikke.`,
    fi: `Tämän vinkin lähettää teille VIVIEN Apartmentsin kautta ${jmeno}. Käytimme osoitettanne vain tähän viestiin emmekä tallenna sitä.`,
  };
  return m[lang] || m.en;
}

export const ogTitle: LText = {
  cs: 'VIVIEN Apartments · České Budějovice',
  en: 'VIVIEN Apartments · České Budějovice',
  de: 'VIVIEN Apartments · České Budějovice',
  pl: 'VIVIEN Apartments · České Budějovice',
  uk: 'VIVIEN Apartments · České Budějovice',
  'zh-Hant': 'VIVIEN Apartments · České Budějovice',
  es: 'VIVIEN Apartments · České Budějovice',
  fr: 'VIVIEN Apartments · České Budějovice',
  it: 'VIVIEN Apartments · České Budějovice',
  pt: 'VIVIEN Apartments · České Budějovice',
  sv: 'VIVIEN Apartments · České Budějovice',
  hu: 'VIVIEN Apartments · České Budějovice',
  da: 'VIVIEN Apartments · České Budějovice',
  fi: 'VIVIEN Apartments · České Budějovice',
};

export const ogDescription: LText = {
  cs: 'Designové apartmány se zahradou v centru',
  en: 'Design apartments with a garden in the centre',
  de: 'Design-Apartments mit Garten im Zentrum',
  pl: 'Designerskie apartamenty z ogrodem w centrum',
  uk: 'Дизайнерські апартаменти із садом у центрі',
  'zh-Hant': '市中心附花園的設計公寓',
  es: 'Apartamentos de diseño con jardín en el centro',
  fr: 'Appartements design avec jardin en centre-ville',
  it: 'Appartamenti di design con giardino in centro',
  pt: 'Apartamentos de design com jardim no centro',
  sv: 'Designlägenheter med trädgård i centrum',
  hu: 'Design apartmanok kerttel a belvárosban',
  da: 'Designlejligheder med have i centrum',
  fi: 'Design-asuntoja ja puutarha keskustassa',
};
