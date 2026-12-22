/**
 * Prompt 54 · stupňované zprávy hostům (schválená pravidla majitele, texty připravil Claude).
 * 1 = normální, 2 = ostřejší, 3 = důrazný (jen pravdivé důsledky). Nic se neposílá samo.
 */
import type { GuideLang } from './types';

/** A1 · chybí check-in, 1. stupeň. Přivítání + poděkování + dva kroky (schválil majitel 8. 11. 2026). {odkaz} = URL check-inu nebo univerzální věta. */
export const ZPRAVA_CHECKIN_1: Record<GuideLang, string> = {
  cs: "Dobrý den,\n\nděkujeme, že jste si pro svůj pobyt vybrali VIVIEN Apartments.\n\nPřed příjezdem vás prosíme o dokončení dvou krátkých kroků.\n\n1. Online check-in\nNejprve vyplňte údaje všech ubytovaných osob:\n\n{odkaz}\n\n2. Příjezdový průvodce\nPo dokončení check-inu vám automaticky přijde osobní průvodce, ve kterém:\n\n- vyberte způsob příjezdu,\n- vyberte, v kolik se u domu potkáme,\n- potvrďte pravidla pobytu.\n\nPo vyplnění těchto údajů se vám zpřístupní průvodce přizpůsobený vašemu příjezdu, včetně navigace, pokynů k parkování a dalších důležitých informací. Později v něm najdete také přístupové PINy.\n\nDíky uvedeným údajům pro vás můžeme vše včas připravit, případně aktivovat parkovací bránu, a osobně vás přivítat bez zbytečného čekání.\n\nPokud budete cokoliv potřebovat, rádi vám pomůžeme.\n\nTěšíme se na vaši návštěvu.",
  en: "Hello,\n\nthank you for choosing VIVIEN Apartments for your stay.\n\nBefore arrival, please complete two short steps.\n\n1. Online check-in\nFirst fill in the details of everyone staying with you:\n\n{odkaz}\n\n2. Arrival guide\nRight after the check-in you will automatically receive your personal guide. In it:\n\n- choose how you are arriving,\n- choose what time we meet at the house,\n- confirm the house rules.\n\nOnce these details are filled in, you will see a guide tailored to your arrival, including directions, parking instructions and other important information. Later you will also find the access PIN codes there.\n\nWith these details we can prepare everything in time, activate the parking gate if needed, and welcome you in person without unnecessary waiting.\n\nIf you need anything, we are happy to help.\n\nWe look forward to seeing you.",
  de: "Guten Tag,\n\nvielen Dank, dass Sie für Ihren Aufenthalt VIVIEN Apartments gewählt haben.\n\nVor der Anreise bitten wir Sie um zwei kurze Schritte.\n\n1. Online-Check-in\nTragen Sie zuerst die Angaben aller untergebrachten Personen ein:\n\n{odkaz}\n\n2. Anreiseführer\nNach dem Check-in erhalten Sie automatisch Ihren persönlichen Führer. Darin:\n\n- wählen Sie die Art der Anreise,\n- wählen Sie, um wie viel Uhr wir uns am Haus treffen,\n- bestätigen Sie die Hausregeln.\n\nNach diesen Angaben öffnet sich der Führer zu Ihrer Anreise, mit Navigation, Parkhinweisen und weiteren wichtigen Informationen. Später finden Sie darin auch die Zugangs-PINs.\n\nDank dieser Angaben können wir alles rechtzeitig vorbereiten, bei Bedarf die Parkschranke freischalten und Sie persönlich begrüßen, ohne unnötiges Warten.\n\nWenn Sie etwas brauchen, helfen wir gerne.\n\nWir freuen uns auf Ihren Besuch.",
  pl: "Dzień dobry,\n\ndziękujemy, że na swój pobyt wybraliście VIVIEN Apartments.\n\nPrzed przyjazdem prosimy o dokończenie dwóch krótkich kroków.\n\n1. Online check-in\nNajpierw uzupełnijcie dane wszystkich osób nocujących:\n\n{odkaz}\n\n2. Przewodnik przyjazdu\nPo zakończeniu check-inu automatycznie otrzymacie osobisty przewodnik. W nim:\n\n- wybierzcie sposób przyjazdu,\n- wybierzcie, o której spotkamy się przy domu,\n- potwierdźcie regulamin pobytu.\n\nPo uzupełnieniu tych danych otworzy się przewodnik dopasowany do Waszego przyjazdu, z nawigacją, wskazówkami do parkowania i innymi ważnymi informacjami. Później znajdziecie w nim także kody PIN.\n\nDzięki tym danym możemy wszystko wcześnie przygotować, w razie potrzeby uruchomić bramę parkingową i powitać Was osobiście bez zbędnego czekania.\n\nJeśli czegoś będziecie potrzebować, chętnie pomożemy.\n\nCieszymy się na Waszą wizytę.",
  uk: "Добрий день,\n\nдякуємо, що для свого перебування обрали VIVIEN Apartments.\n\nПеред приїздом просимо завершити два короткі кроки.\n\n1. Онлайн check-in\nСпочатку заповніть дані всіх осіб, які будуть проживати:\n\n{odkaz}\n\n2. Путівник до приїзду\nПісля завершення check-in вам автоматично надійде особистий путівник. У ньому:\n\n- оберіть спосіб приїзду,\n- виберіть, о котрій ми зустрінемося біля будинку,\n- підтвердіть правила проживання.\n\nПісля цих даних відкриється путівник під ваш приїзд: навігація, паркування та інша важлива інформація. Пізніше в ньому з’являться також PIN-коди доступу.\n\nЗавдяки цим даним ми можемо все вчасно підготувати, за потреби відкрити паркувальну браму й особисто вас зустріти без зайвого очікування.\n\nЯкщо щось знадобиться, раді допомогти.\n\nЧекаємо на вашу зустріч.",
  'zh-Hant': "您好，\n\n感謝您選擇 VIVIEN Apartments 作為住宿。\n\n抵達前，請完成兩個簡短步驟。\n\n1. 線上 check-in\n請先填寫所有入住旅客的資料：\n\n{odkaz}\n\n2. 抵達指南\n完成 check-in 後，您會自動收到個人指南。請在其中：\n\n- 選擇抵達方式，\n- 選擇在門口見面的時間，\n- 確認住宿規則。\n\n填妥後即可看到依您抵達情況調整的指南，包含導航、停車說明與其他重要資訊。稍後也會在其中看到門禁 PIN 碼。\n\n有了這些資料，我們能及時準備一切，必要時啟用停車閘門，並親自迎接您，減少等候。\n\n如有需要，我們樂意協助。\n\n期待與您見面。",
  sv: "Hej,\n\ntack för att ni valt VIVIEN Apartments för er vistelse.\n\nFöre ankomsten ber vi er att göra två korta steg.\n\n1. Online-incheckning\nFyll först i uppgifterna för alla som bor hos er:\n\n{odkaz}\n\n2. Ankomstguide\nDirekt efter incheckningen får ni automatiskt er personliga guide. I den:\n\n- väljer ni hur ni kommer,\n- väljer ni vilken tid vi ses vid huset,\n- bekräftar ni husreglerna.\n\nNär det är ifyllt öppnas guiden anpassad efter er ankomst, med vägbeskrivning, parkeringsanvisningar och annan viktig information. Senare hittar ni där också PIN-koderna.\n\nMed dessa uppgifter kan vi förbereda allt i tid, vid behov aktivera parkeringsgrinden och välkomna er personligen utan onödig väntan.\n\nOm ni behöver något hjälper vi gärna.\n\nVi ser fram emot ert besök.",
  es: "Hola,\n\ngracias por elegir VIVIEN Apartments para su estancia.\n\nAntes de la llegada, les pedimos que completen dos pasos breves.\n\n1. Check-in online\nPrimero rellenen los datos de todas las personas alojadas:\n\n{odkaz}\n\n2. Guía de llegada\nTras completar el check-in recibirán automáticamente su guía personal. En ella:\n\n- elijan el modo de llegada,\n- elijan a qué hora nos vemos en la casa,\n- confirmen las normas de la casa.\n\nCon estos datos se abrirá la guía adaptada a su llegada, con navegación, indicaciones de aparcamiento y otra información importante. Más adelante encontrarán también los códigos PIN de acceso.\n\nCon estos datos podemos prepararlo todo a tiempo, activar si hace falta la barrera del aparcamiento y recibirles en persona sin esperas innecesarias.\n\nSi necesitan algo, estaremos encantados de ayudar.\n\nEsperamos su visita.",
  fr: "Bonjour,\n\nmerci d’avoir choisi VIVIEN Apartments pour votre séjour.\n\nAvant l’arrivée, nous vous demandons de terminer deux courtes étapes.\n\n1. Enregistrement en ligne\nIndiquez d’abord les informations de toutes les personnes hébergées:\n\n{odkaz}\n\n2. Guide d’arrivée\nDès l’enregistrement terminé, vous recevrez automatiquement votre guide personnel. Dedans:\n\n- choisissez votre mode d’arrivée,\n- choisissez l’heure de notre rendez-vous à la maison,\n- confirmez le règlement.\n\nUne fois ces informations saisies, le guide adapté à votre arrivée s’ouvre, avec la navigation, les consignes de stationnement et d’autres informations importantes. Plus tard, vous y trouverez aussi les codes PIN d’accès.\n\nGrâce à ces informations, nous pouvons tout préparer à temps, activer au besoin la barrière du parking, et vous accueillir en personne sans attente inutile.\n\nSi vous avez besoin de quoi que ce soit, nous sommes là pour vous aider.\n\nNous avons hâte de vous recevoir.",
  it: "Buongiorno,\n\ngrazie per aver scelto VIVIEN Apartments per il vostro soggiorno.\n\nPrima dell’arrivo vi chiediamo di completare due brevi passaggi.\n\n1. Check-in online\nInserite prima i dati di tutte le persone ospitate:\n\n{odkaz}\n\n2. Guida all’arrivo\nDopo il check-in riceverete automaticamente la vostra guida personale. Al suo interno:\n\n- scegliete il modo di arrivo,\n- scegliete a che ora ci vediamo alla casa,\n- confermate le regole della casa.\n\nCompilati questi dati, si apre la guida adattata al vostro arrivo, con navigazione, indicazioni per il parcheggio e altre informazioni importanti. Più avanti troverete anche i codici PIN di accesso.\n\nCon questi dati possiamo preparare tutto per tempo, attivare se serve il cancello del parcheggio e darvi il benvenuto di persona senza attese inutili.\n\nSe vi serve qualcosa, siamo lieti di aiutare.\n\nNon vediamo l’ora di incontrarvi.",
  pt: "Olá,\n\nobrigado por terem escolhido o VIVIEN Apartments para a vossa estadia.\n\nAntes da chegada, pedimos que concluam dois passos curtos.\n\n1. Check-in online\nPreencham primeiro os dados de todas as pessoas alojadas:\n\n{odkaz}\n\n2. Guia de chegada\nApós o check-in, recebem automaticamente o vosso guia pessoal. Nele:\n\n- escolham a forma de chegada,\n- escolham a que horas nos encontramos na casa,\n- confirmem as regras da casa.\n\nCom estes dados, abre-se o guia adaptado à vossa chegada, com navegação, indicações de estacionamento e outras informações importantes. Mais tarde também encontram aí os códigos PIN de acesso.\n\nCom estes dados podemos preparar tudo a tempo, ativar se for preciso o portão do estacionamento e receber-vos pessoalmente sem espera desnecessária.\n\nSe precisarem de alguma coisa, temos gosto em ajudar.\n\nEstamos ansiosos pela vossa visita.",
  hu: "Jó napot,\n\nköszönjük, hogy a VIVIEN Apartments-et választották tartózkodásukhoz.\n\nÉrkezés előtt két rövid lépést kérünk.\n\n1. Online bejelentkezés\nElőször töltsék ki minden vendég adatait:\n\n{odkaz}\n\n2. Érkezési útmutató\nA bejelentkezés után automatikusan megkapják a személyes útmutatót. Abban:\n\n- válasszák ki az érkezés módját,\n- válasszák ki, hánykor találkozunk a háznál,\n- fogadják el a házirendet.\n\nEzek után megnyílik az érkezésükhöz igazított útmutató, navigációval, parkolási tudnivalókkal és más fontos információkkal. Később ott találják a belépő PIN-kódokat is.\n\nEzekkel az adatokkal időben felkészülhetünk, szükség esetén aktiválhatjuk a parkolókaput, és személyesen köszönthetjük Önöket felesleges várakozás nélkül.\n\nHa bármire szükségük van, szívesen segítünk.\n\nÖrömmel várjuk Önöket.",
  da: "Hej,\n\ntak, fordi I har valgt VIVIEN Apartments til jeres ophold.\n\nFør ankomsten skal I gennemføre to korte trin.\n\n1. Online check-in\nUdfyld først oplysningerne om alle gæster:\n\n{odkaz}\n\n2. Ankomstguide\nLige efter check-in får I automatisk jeres personlige guide. I den skal I\n\n- vælge, hvordan I kommer,\n- vælge, hvornår vi mødes ved huset,\n- bekræfte husreglerne.\n\nNår oplysningerne er udfyldt, ser I en guide tilpasset jeres ankomst med vejvisning, anvisninger til parkering og andre vigtige oplysninger. Senere finder I også PIN-koderne til adgangen der.\n\nMed disse oplysninger kan vi forberede alt i god tid, aktivere parkeringsporten, hvis det er nødvendigt, og tage personligt imod jer uden unødig ventetid.\n\nHvis I har brug for noget, hjælper vi gerne.\n\nVi glæder os til at se jer.",
  fi: "Hyvää päivää,\n\nkiitos, että valitsitte majoituksenne VIVIEN Apartmentsista.\n\nPyydämme teitä tekemään ennen saapumista kaksi lyhyttä vaihetta.\n\n1. Online-sisäänkirjautuminen\nTäyttäkää ensin kaikkien majoittujien tiedot:\n\n{odkaz}\n\n2. Saapumisopas\nSisäänkirjautumisen jälkeen saatte automaattisesti henkilökohtaisen oppaan, jossa\n\n- valitkaa saapumistapa,\n- valitkaa, mihin aikaan tapaamme talolla,\n- vahvistakaa majoituksen säännöt.\n\nKun tiedot on täytetty, näette saapumiseenne mukautetun oppaan, jossa on navigointi, pysäköintiohjeet ja muut tärkeät tiedot. Myöhemmin löydätte sieltä myös sisäänpääsyn PIN-koodit.\n\nNäiden tietojen ansiosta voimme valmistella kaiken ajoissa, tarvittaessa aktivoida pysäköintialueen portin ja ottaa teidät vastaan henkilökohtaisesti ilman turhaa odottelua.\n\nJos tarvitsette jotain, autamme mielellämme.\n\nOdotamme vierailuanne.",
};

/** První věta check-inu. U River Dream majitel vybral 22. 12. 2026 variantu 2. */
export const CHECKIN_1_VETA: Record<GuideLang, { apartmany: string; river: string }> = {
  cs: {
    apartmany: 'děkujeme, že jste si pro svůj pobyt vybrali VIVIEN Apartments.',
    river: 'děkujeme, že jste si pro svůj pobyt vybrali VIVIEN River Dream ze série ubytování VIVIEN Apartments.',
  },
  en: {
    apartmany: 'thank you for choosing VIVIEN Apartments for your stay.',
    river: 'thank you for choosing VIVIEN River Dream from the VIVIEN Apartments accommodation series for your stay.',
  },
  de: {
    apartmany: 'vielen Dank, dass Sie für Ihren Aufenthalt VIVIEN Apartments gewählt haben.',
    river: 'vielen Dank, dass Sie für Ihren Aufenthalt VIVIEN River Dream aus der Unterkunftsserie VIVIEN Apartments gewählt haben.',
  },
  pl: {
    apartmany: 'dziękujemy, że na swój pobyt wybraliście VIVIEN Apartments.',
    river: 'dziękujemy, że na swój pobyt wybraliście VIVIEN River Dream z serii noclegów VIVIEN Apartments.',
  },
  uk: {
    apartmany: 'дякуємо, що для свого перебування обрали VIVIEN Apartments.',
    river: 'дякуємо, що для свого перебування обрали VIVIEN River Dream із серії помешкань VIVIEN Apartments.',
  },
  'zh-Hant': {
    apartmany: '感謝您選擇 VIVIEN Apartments 作為住宿。',
    river: '感謝您選擇 VIVIEN River Dream 作為住宿，它屬於 VIVIEN Apartments 系列。',
  },
  sv: {
    apartmany: 'tack för att ni valt VIVIEN Apartments för er vistelse.',
    river: 'tack för att ni valt VIVIEN River Dream ur boendeserien VIVIEN Apartments för er vistelse.',
  },
  es: {
    apartmany: 'gracias por elegir VIVIEN Apartments para su estancia.',
    river: 'gracias por elegir VIVIEN River Dream de la serie de alojamientos VIVIEN Apartments para su estancia.',
  },
  fr: {
    apartmany: 'merci d’avoir choisi VIVIEN Apartments pour votre séjour.',
    river: 'merci d’avoir choisi VIVIEN River Dream de la série d’hébergements VIVIEN Apartments pour votre séjour.',
  },
  it: {
    apartmany: 'grazie per aver scelto VIVIEN Apartments per il vostro soggiorno.',
    river: 'grazie per aver scelto VIVIEN River Dream della serie di alloggi VIVIEN Apartments per il vostro soggiorno.',
  },
  pt: {
    apartmany: 'obrigado por terem escolhido o VIVIEN Apartments para a vossa estadia.',
    river: 'obrigado por terem escolhido o VIVIEN River Dream da série de alojamentos VIVIEN Apartments para a vossa estadia.',
  },
  hu: {
    apartmany: 'köszönjük, hogy a VIVIEN Apartments-et választották tartózkodásukhoz.',
    river: 'köszönjük, hogy a VIVIEN River Dream szállást választották, amely a VIVIEN Apartments sorozat része.',
  },
  da: {
    apartmany: 'tak, fordi I har valgt VIVIEN Apartments til jeres ophold.',
    river: 'tak, fordi I har valgt VIVIEN River Dream fra serien VIVIEN Apartments til jeres ophold.',
  },
  fi: {
    apartmany: 'kiitos, että valitsitte majoituksenne VIVIEN Apartmentsista.',
    river: 'kiitos, että valitsitte majoitukseksi VIVIEN River Dreamin, joka kuuluu VIVIEN Apartments -sarjaan.',
  },
};

/** A2 · chybí check-in, 2. stupeň (ostřejší). */
export const ZPRAVA_CHECKIN_2: Record<GuideLang, string> = {
  cs: "Dobrý den, online check-in od vás stále nemáme. Bez něj vám nemůžeme poslat průvodce s PINy a nebudeme vás moci ubytovat. Vyplňte ho prosím co nejdříve. {odkaz}\n\nPo check-inu vám hned přijde průvodce k příjezdu. Otevřete ho prosím a vyberte v něm, v kolik se u domu potkáme, a způsob příjezdu. Teprve pak je vše hotové.",
  en: "Hello, we still do not have your online check-in. Without it we cannot send you the guide with the PIN codes and we will not be able to accommodate you. Please complete it as soon as possible. {odkaz}\n\nRight after the check-in you will receive your arrival guide. Please open it and choose what time we meet at the house and how you are coming. Only then is everything done.",
  de: "Guten Tag, Ihr Online-Check-in fehlt uns immer noch. Ohne ihn können wir Ihnen den Führer mit den PINs nicht schicken und Sie nicht unterbringen. Bitte füllen Sie ihn so bald wie möglich aus. {odkaz}\n\nDirekt nach dem Check-in erhalten Sie Ihren Anreiseführer. Bitte öffnen Sie ihn und wählen Sie dort, um wie viel Uhr wir uns am Haus treffen, und die Art der Anreise. Erst dann ist alles erledigt.",
  pl: "Dzień dobry, wciąż nie mamy od Was odprawy online. Bez niej nie możemy wysłać przewodnika z kodami PIN ani Was zakwaterować. Prosimy wypełnić ją jak najszybciej. {odkaz}\n\nZaraz po odprawie otrzymacie przewodnik przyjazdu. Prosimy go otworzyć i wybrać w nim, o której spotkamy się przy domu, oraz sposób przyjazdu. Dopiero wtedy wszystko jest gotowe.",
  uk: "Добрий день, ми досі не маємо вашої онлайн-реєстрації. Без неї ми не можемо надіслати путівник із PIN-кодами і не зможемо вас поселити. Будь ласка, заповніть її якнайшвидше. {odkaz}\n\nОдразу після реєстрації ви отримаєте путівник до приїзду. Будь ласка, відкрийте його та виберіть у ньому, о котрій ми зустрінемося біля будинку, і спосіб приїзду. Лише тоді все буде готово.",
  'zh-Hant': "您好，我們仍未收到您的線上入住登記。沒有登記，我們無法寄出含 PIN 碼的指南，也無法讓您入住。請盡快完成。{odkaz}\n\n完成入住登記後，您會立刻收到抵達指南。請打開指南，選擇在門口見面的時間與抵達方式。這樣才算全部完成。",
  sv: "Hej, vi har fortfarande inte fått er incheckning online. Utan den kan vi inte skicka guiden med PIN-koderna och kan inte ta emot er. Fyll i den så snart som möjligt. {odkaz}\n\nDirekt efter incheckningen får ni er ankomstguide. Öppna den och välj vilken tid vi ses vid huset och hur ni kommer. Först då är allt klart.",
  es: "Hola, todavía no tenemos su check-in online. Sin él no podemos enviarles la guía con los códigos PIN ni alojarles. Complétenlo lo antes posible, por favor. {odkaz}\n\nJusto después del check-in recibirán su guía de llegada. Ábranla, por favor, y elijan en ella a qué hora nos vemos en la casa y el modo de llegada. Solo entonces estará todo listo.",
  fr: "Bonjour, nous n’avons toujours pas votre enregistrement en ligne. Sans lui, nous ne pouvons pas vous envoyer le guide avec les codes PIN ni vous héberger. Merci de le faire au plus vite. {odkaz}\n\nJuste après l’enregistrement, vous recevrez votre guide d’arrivée. Merci de l’ouvrir et d’y choisir l’heure de notre rendez-vous à la maison et votre mode d’arrivée. C’est seulement alors que tout sera prêt.",
  it: "Buongiorno, non abbiamo ancora il vostro check-in online. Senza di esso non possiamo inviarvi la guida con i codici PIN né ospitarvi. Completatelo il prima possibile, per favore. {odkaz}\n\nSubito dopo il check-in riceverete la guida all’arrivo. Apritela e scegliete a che ora ci vediamo alla casa e il modo di arrivo. Solo allora sarà tutto pronto.",
  pt: "Olá, ainda não temos o vosso check-in online. Sem ele não podemos enviar-vos o guia com os códigos PIN e não vos poderemos alojar. Concluam-no o mais depressa possível. {odkaz}\n\nLogo após o check-in recebem o guia de chegada. Abram-no e escolham a que horas nos encontramos na casa e como vêm. Só então fica tudo tratado.",
  hu: "Jó napot, az online bejelentkezésük még mindig nincs meg. Enélkül nem tudjuk elküldeni a PIN-kódos útmutatót, és nem tudjuk Önöket elszállásolni. Kérjük, töltsék ki minél előbb. {odkaz}\n\nA bejelentkezés után rögtön megkapják az érkezési útmutatót. Kérjük, nyissák meg, és válasszák ki benne, hánykor találkozunk a háznál, valamint az érkezés módját. Csak ezután van minden kész.",
  da: "Hej, vi har stadig ikke jeres online check-in. Uden det kan vi ikke sende jer guiden med PIN-koderne, og vi kan ikke tage imod jer. Gennemfør det så hurtigt som muligt. {odkaz}\n\nLige efter check-in får I jeres ankomstguide. Åbn den og vælg, hvornår vi mødes ved huset, og hvordan I kommer. Først da er alt klaret.",
  fi: "Hyvää päivää, online-sisäänkirjautumisenne puuttuu vielä. Ilman sitä emme voi lähettää teille opasta PIN-koodeineen emmekä voi majoittaa teitä. Täyttäkää se mahdollisimman pian. {odkaz}\n\nHeti sisäänkirjautumisen jälkeen saatte saapumisoppaan. Avatkaa se ja valitkaa siinä, mihin aikaan tapaamme talolla, sekä saapumistapa. Vasta sitten kaikki on valmista.",
};

/** A3 · chybí check-in, 3. stupeň (den před / den příjezdu, důrazný). */
export const ZPRAVA_CHECKIN_3: Record<GuideLang, string> = {
  cs: "Dobrý den, bez vyplněného online check-inu vás nemůžeme ubytovat. Pokud ho nevyplníte před příjezdem, apartmán vám nebudeme moci předat. Vyplňte ho prosím hned. {odkaz}\n\nPo check-inu vám hned přijde průvodce k příjezdu. Otevřete ho prosím a vyberte v něm, v kolik se u domu potkáme, a způsob příjezdu. Teprve pak je vše hotové.",
  en: "Hello, without the completed online check-in we cannot accommodate you. If it is not completed before your arrival, we will not be able to hand over the apartment. Please complete it right away. {odkaz}\n\nRight after the check-in you will receive your arrival guide. Please open it and choose what time we meet at the house and how you are coming. Only then is everything done.",
  de: "Guten Tag, ohne ausgefüllten Online-Check-in können wir Sie nicht unterbringen. Wenn er vor Ihrer Ankunft nicht ausgefüllt ist, können wir Ihnen das Apartment nicht übergeben. Bitte füllen Sie ihn sofort aus. {odkaz}\n\nDirekt nach dem Check-in erhalten Sie Ihren Anreiseführer. Bitte öffnen Sie ihn und wählen Sie dort, um wie viel Uhr wir uns am Haus treffen, und die Art der Anreise. Erst dann ist alles erledigt.",
  pl: "Dzień dobry, bez wypełnionej odprawy online nie możemy Was zakwaterować. Jeśli nie wypełnicie jej przed przyjazdem, nie będziemy mogli przekazać Wam apartamentu. Prosimy wypełnić ją od razu. {odkaz}\n\nZaraz po odprawie otrzymacie przewodnik przyjazdu. Prosimy go otworzyć i wybrać w nim, o której spotkamy się przy domu, oraz sposób przyjazdu. Dopiero wtedy wszystko jest gotowe.",
  uk: "Добрий день, без заповненої онлайн-реєстрації ми не можемо вас поселити. Якщо ви не заповните її до приїзду, ми не зможемо передати вам апартаменти. Будь ласка, заповніть її негайно. {odkaz}\n\nОдразу після реєстрації ви отримаєте путівник до приїзду. Будь ласка, відкрийте його та виберіть у ньому, о котрій ми зустрінемося біля будинку, і спосіб приїзду. Лише тоді все буде готово.",
  'zh-Hant': "您好，沒有完成線上入住登記，我們無法讓您入住。若抵達前仍未完成，我們將無法交付公寓。請立即完成。{odkaz}\n\n完成入住登記後，您會立刻收到抵達指南。請打開指南，選擇在門口見面的時間與抵達方式。這樣才算全部完成。",
  sv: "Hej, utan ifylld incheckning online kan vi inte ta emot er. Om den inte är ifylld före ankomsten kan vi inte lämna över lägenheten. Fyll i den genast. {odkaz}\n\nDirekt efter incheckningen får ni er ankomstguide. Öppna den och välj vilken tid vi ses vid huset och hur ni kommer. Först då är allt klart.",
  es: "Hola, sin el check-in online completado no podemos alojarles. Si no lo completan antes de llegar, no podremos entregarles el apartamento. Complétenlo ahora mismo, por favor. {odkaz}\n\nJusto después del check-in recibirán su guía de llegada. Ábranla, por favor, y elijan en ella a qué hora nos vemos en la casa y el modo de llegada. Solo entonces estará todo listo.",
  fr: "Bonjour, sans enregistrement en ligne complété, nous ne pouvons pas vous héberger. S’il n’est pas fait avant votre arrivée, nous ne pourrons pas vous remettre l’appartement. Merci de le faire tout de suite. {odkaz}\n\nJuste après l’enregistrement, vous recevrez votre guide d’arrivée. Merci de l’ouvrir et d’y choisir l’heure de notre rendez-vous à la maison et votre mode d’arrivée. C’est seulement alors que tout sera prêt.",
  it: "Buongiorno, senza il check-in online completato non possiamo ospitarvi. Se non lo completate prima dell’arrivo, non potremo consegnarvi l’appartamento. Completatelo subito, per favore. {odkaz}\n\nSubito dopo il check-in riceverete la guida all’arrivo. Apritela e scegliete a che ora ci vediamo alla casa e il modo di arrivo. Solo allora sarà tutto pronto.",
  pt: "Olá, sem o check-in online concluído não podemos alojar-vos. Se não estiver concluído antes da chegada, não poderemos entregar o apartamento. Concluam-no já. {odkaz}\n\nLogo após o check-in recebem o guia de chegada. Abram-no e escolham a que horas nos encontramos na casa e como vêm. Só então fica tudo tratado.",
  hu: "Jó napot, kitöltött online bejelentkezés nélkül nem tudjuk Önöket elszállásolni. Ha érkezés előtt nem töltik ki, nem tudjuk átadni az apartmant. Kérjük, töltsék ki azonnal. {odkaz}\n\nA bejelentkezés után rögtön megkapják az érkezési útmutatót. Kérjük, nyissák meg, és válasszák ki benne, hánykor találkozunk a háznál, valamint az érkezés módját. Csak ezután van minden kész.",
  da: "Hej, uden gennemført online check-in kan vi ikke tage imod jer. Hvis det ikke er gennemført før jeres ankomst, kan vi ikke overdrage lejligheden. Gennemfør det med det samme. {odkaz}\n\nLige efter check-in får I jeres ankomstguide. Åbn den og vælg, hvornår vi mødes ved huset, og hvordan I kommer. Først da er alt klaret.",
  fi: "Hyvää päivää, ilman täytettyä online-sisäänkirjautumista emme voi majoittaa teitä. Jos sitä ei ole täytetty ennen saapumista, emme voi luovuttaa asuntoa. Täyttäkää se heti. {odkaz}\n\nHeti sisäänkirjautumisen jälkeen saatte saapumisoppaan. Avatkaa se ja valitkaa siinä, mihin aikaan tapaamme talolla, sekä saapumistapa. Vasta sitten kaikki on valmista.",
};

/** B1 · check-in hotový, průvodce nedokončený. Varianta 2 (schválil majitel 8. 11. 2026). PINy až po osobním předání. */
export const ZPRAVA_PRUVODCE_1: Record<GuideLang, string> = {
  cs: "Dobrý den, děkujeme, online check-in je hotový. Teď ještě otevřete průvodce, vyberte, v kolik se u domu potkáme, jestli jedete autem nebo pěšky, a potvrďte pravidla. Bez toho neuvidíte navigaci, parkování ani další pokyny k příjezdu. PINy aktivujeme až při osobním předání.",
  en: "Hello, thank you, your online check-in is done. Now open the guide, choose what time we meet at the house, whether you are coming by car or on foot, and confirm the house rules. Without that you will not see the directions, parking or the other arrival instructions. We activate the PIN codes only at the personal handover.",
  de: "Guten Tag, vielen Dank, Ihr Online-Check-in ist erledigt. Öffnen Sie jetzt den Anreiseführer, wählen Sie, um wie viel Uhr wir uns am Haus treffen, ob Sie mit dem Auto oder zu Fuß kommen, und bestätigen Sie die Hausregeln. Ohne das sehen Sie weder die Navigation noch die Parkhinweise noch die weiteren Anreiseangaben. Die PINs schalten wir erst bei der persönlichen Übergabe frei.",
  pl: "Dzień dobry, dziękujemy, odprawa online jest gotowa. Otwórzcie teraz przewodnik, wybierzcie, o której spotkamy się przy domu, czy jedziecie autem czy pieszo, i potwierdźcie regulamin. Bez tego nie zobaczycie nawigacji, parkowania ani innych wskazówek do przyjazdu. Kody PIN aktywujemy dopiero przy osobistym przekazaniu.",
  uk: "Добрий день, дякуємо, онлайн-реєстрацію завершено. Тепер відкрийте путівник, виберіть, о котрій ми зустрінемося біля будинку, чи їдете автомобілем або пішки, і підтвердіть правила. Без цього ви не побачите навігацію, паркування та інші вказівки до приїзду. PIN-коди активуємо лише під час особистої передачі.",
  'zh-Hant': "您好，謝謝，線上入住登記已完成。請打開指南，選擇幾點在門口見面、開車或步行，並確認住宿規則。沒有這些資料，您看不到導航、停車或其他抵達說明。PIN 碼會在親自交屋時才啟用。",
  sv: "Hej, tack, er incheckning online är klar. Öppna nu guiden, välj vilken tid vi ses vid huset, om ni kommer med bil eller till fots, och bekräfta husreglerna. Utan det ser ni varken vägbeskrivning, parkering eller övriga ankomstinstruktioner. PIN-koderna aktiverar vi först vid den personliga överlämningen.",
  es: "Hola, gracias, el check-in online está hecho. Abran ahora la guía, elijan a qué hora nos vemos en la casa, si vienen en coche o a pie, y confirmen las normas. Sin eso no verán la navegación, el aparcamiento ni las demás instrucciones de llegada. Los códigos PIN los activamos solo en la entrega personal.",
  fr: "Bonjour, merci, votre enregistrement en ligne est terminé. Ouvrez maintenant le guide, choisissez l’heure de notre rendez-vous à la maison, si vous venez en voiture ou à pied, et confirmez le règlement. Sans cela, vous ne verrez ni la navigation, ni le stationnement, ni les autres consignes d’arrivée. Nous activons les codes PIN seulement lors de la remise en personne.",
  it: "Buongiorno, grazie, il check-in online è completato. Aprite ora la guida, scegliete a che ora ci vediamo alla casa, se venite in auto o a piedi, e confermate le regole. Senza questo non vedrete navigazione, parcheggio né le altre indicazioni di arrivo. I codici PIN li attiviamo solo alla consegna di persona.",
  pt: "Olá, obrigado, o check-in online está concluído. Abram agora o guia, escolham a que horas nos encontramos na casa, se vêm de carro ou a pé, e confirmem as regras. Sem isso não verão a navegação, o estacionamento nem as outras indicações de chegada. Os códigos PIN só ativamos na entrega pessoal.",
  hu: "Jó napot, köszönjük, az online bejelentkezés kész. Nyissák meg az útmutatót, válasszák ki, hánykor találkozunk a háznál, hogy autóval vagy gyalog jönnek, és fogadják el a házirendet. Enélkül nem látják a navigációt, a parkolást és a többi érkezési tudnivalót. A PIN-kódokat csak a személyes átadáskor aktiváljuk.",
  da: "Hej, tak, jeres online check-in er gennemført. Åbn nu guiden, vælg, hvornår vi mødes ved huset, om I kommer i bil eller til fods, og bekræft husreglerne. Uden det ser I hverken vejvisningen, parkeringen eller de øvrige anvisninger til ankomsten. PIN-koderne aktiverer vi først ved den personlige overdragelse.",
  fi: "Hyvää päivää, kiitos, online-sisäänkirjautuminen on tehty. Avatkaa nyt opas, valitkaa, mihin aikaan tapaamme talolla, tuletteko autolla vai jalan, ja vahvistakaa säännöt. Muuten ette näe navigointia, pysäköintiä ettekä muita saapumisohjeita. PIN-koodit aktivoimme vasta henkilökohtaisessa luovutuksessa.",
};

/** B2 · průvodce, 2. stupeň. */
export const ZPRAVA_PRUVODCE_2: Record<GuideLang, string> = {
  cs: "Dobrý den, v průvodci k příjezdu nám stále chybí čas setkání u domu, způsob příjezdu a potvrzení pravidel. Bez toho nevíme, kdy vás čekat, a vstupní PINy vám nemůžeme zpřístupnit. Otevřete prosím průvodce a doplňte to co nejdříve.",
  en: "Hello, your arrival guide is still missing the time we meet at the house, how you are coming and the confirmation of the house rules. Without this we do not know when to expect you and we cannot make the entry PIN codes available to you. Please open the guide and complete it as soon as possible.",
  de: "Guten Tag, in Ihrem Anreiseführer fehlen uns noch die Zeit unseres Treffens am Haus, die Art der Anreise und die Bestätigung der Hausregeln. Ohne diese Angaben wissen wir nicht, wann wir Sie erwarten sollen, und können Ihnen die Eingangs-PINs nicht freigeben. Bitte öffnen Sie den Führer und ergänzen Sie das so bald wie möglich.",
  pl: "Dzień dobry, w przewodniku przyjazdu wciąż brakuje godziny spotkania przy domu, sposobu przyjazdu oraz potwierdzenia regulaminu. Bez tego nie wiemy, kiedy na Was czekać, i nie możemy udostępnić Wam kodów PIN. Otwórzcie przewodnik i uzupełnijcie to jak najszybciej.",
  uk: "Добрий день, у путівнику досі бракує часу зустрічі біля будинку, способу приїзду і підтвердження правил. Без цього ми не знаємо, коли вас чекати, і не можемо надати вам вхідні PIN-коди. Будь ласка, відкрийте путівник і доповніть це якнайшвидше.",
  'zh-Hant': "您好，您的抵達指南仍缺少在門口見面的時間、抵達方式以及住宿規則的確認。沒有這些資料，我們不知道何時迎接您，也無法提供入口 PIN 碼。請打開指南並盡快補齊。",
  sv: "Hej, i ankomstguiden saknas fortfarande tiden då vi ses vid huset, hur ni kommer och bekräftelse av husreglerna. Utan det vet vi inte när vi ska vänta er och kan inte göra PIN-koderna tillgängliga. Öppna guiden och fyll i det så snart som möjligt.",
  es: "Hola, en la guía de llegada todavía nos falta la hora del encuentro en la casa, el modo de llegada y la confirmación de las normas. Sin ello no sabemos cuándo esperarles ni podemos facilitarles los códigos PIN. Abran la guía y complétenlo lo antes posible, por favor.",
  fr: "Bonjour, dans votre guide d’arrivée, il nous manque encore l’heure de notre rendez-vous à la maison, votre mode d’arrivée ainsi que la confirmation du règlement. Sans cela, nous ne savons pas quand vous attendre et ne pouvons pas vous donner accès aux codes PIN. Merci d’ouvrir le guide et de le compléter au plus vite.",
  it: "Buongiorno, nella guida all’arrivo ci mancano ancora l’orario dell’incontro alla casa, il modo di arrivo e la conferma delle regole. Senza questi dati non sappiamo quando aspettarvi e non possiamo rendervi disponibili i codici PIN. Aprite la guida e completatela il prima possibile, per favore.",
  pt: "Olá, no vosso guia de chegada ainda faltam a hora do encontro na casa, a forma como vêm e a confirmação das regras da casa. Sem isto não sabemos quando vos esperar e não podemos disponibilizar-vos os códigos PIN de entrada. Abram o guia e completem-no o mais depressa possível.",
  hu: "Jó napot, az érkezési útmutatóban még mindig hiányzik a találkozás ideje a háznál, az érkezés módja és a házirend elfogadása. Enélkül nem tudjuk, mikor várjuk Önöket, és nem tudjuk elérhetővé tenni a PIN-kódokat. Kérjük, nyissák meg az útmutatót, és pótolják minél előbb.",
  da: "Hej, i jeres ankomstguide mangler stadig tidspunktet for mødet ved huset, hvordan I kommer, og bekræftelsen af husreglerne. Uden det ved vi ikke, hvornår vi skal vente jer, og vi kan ikke gøre PIN-koderne til indgangen tilgængelige for jer. Åbn guiden og udfyld den så hurtigt som muligt.",
  fi: "Hyvää päivää, saapumisoppaasta puuttuu vielä tapaamisaika talolla, saapumistapa sekä sääntöjen vahvistus. Ilman niitä emme tiedä, milloin odottaa teitä, emmekä voi antaa teille sisäänpääsyn PIN-koodeja. Avatkaa opas ja täydentäkää tiedot mahdollisimman pian.",
};

/**
 * Po odeslání e-mailu s průvodcem · WhatsApp (varianta B, 20. 11. 2026).
 * `{jméno}` = křestní. Bez jména použij ZPRAVA_PRUVODCE_EMAIL_BEZ.
 */
export const ZPRAVA_PRUVODCE_EMAIL: Record<GuideLang, string> = {
  cs: '{jméno}, váš průvodce k příjezdu je připravený. Cesta, parkování a další kroky jsou uvnitř.',
  en: '{jméno}, your arrival guide is ready. Directions, parking and the next steps are inside.',
  de: '{jméno}, Ihr Anreiseführer ist bereit. Wegbeschreibung, Parken und die nächsten Schritte finden Sie darin.',
  pl: '{jméno}, Wasz przewodnik do przyjazdu jest gotowy. Droga, parking i kolejne kroki są w środku.',
  uk: '{jméno}, ваш путівник до приїзду готовий. Маршрут, паркування та наступні кроки всередині.',
  'zh-Hant': '{jméno}，您的抵達指南已準備好。路線、停車與後續步驟都在裡面。',
  sv: '{jméno}, er ankomstguide är klar. Vägbeskrivning, parkering och nästa steg finns inuti.',
  es: '{jméno}, su guía de llegada está lista. El camino, el aparcamiento y los siguientes pasos están dentro.',
  fr: '{jméno}, votre guide d’arrivée est prêt. Le trajet, le stationnement et les prochaines étapes sont à l’intérieur.',
  it: '{jméno}, la guida all’arrivo è pronta. Percorso, parcheggio e i passi successivi sono dentro.',
  pt: '{jméno}, o vosso guia de chegada está pronto. O caminho, o estacionamento e os passos seguintes estão lá dentro.',
  hu: '{jméno}, az érkezési útmutatójuk kész. Az útvonal, a parkolás és a következő lépések benne vannak.',
  da: '{jméno}, jeres ankomstguide er klar. Vejbeskrivelse, parkering og de næste trin er inden i.',
  fi: '{jméno}, saapumisoppaanne on valmis. Reitti, pysäköinti ja seuraavat vaiheet löytyvät sieltä.',
};

export const ZPRAVA_PRUVODCE_EMAIL_BEZ: Record<GuideLang, string> = {
  cs: 'Váš průvodce k příjezdu je připravený. Cesta, parkování a další kroky jsou uvnitř.',
  en: 'Your arrival guide is ready. Directions, parking and the next steps are inside.',
  de: 'Ihr Anreiseführer ist bereit. Wegbeschreibung, Parken und die nächsten Schritte finden Sie darin.',
  pl: 'Wasz przewodnik do przyjazdu jest gotowy. Droga, parking i kolejne kroki są w środku.',
  uk: 'Ваш путівник до приїзду готовий. Маршрут, паркування та наступні кроки всередині.',
  'zh-Hant': '您的抵達指南已準備好。路線、停車與後續步驟都在裡面。',
  sv: 'Er ankomstguide är klar. Vägbeskrivning, parkering och nästa steg finns inuti.',
  es: 'Su guía de llegada está lista. El camino, el aparcamiento y los siguientes pasos están dentro.',
  fr: 'Votre guide d’arrivée est prêt. Le trajet, le stationnement et les prochaines étapes sont à l’intérieur.',
  it: 'La guida all’arrivo è pronta. Percorso, parcheggio e i passi successivi sono dentro.',
  pt: 'O vosso guia de chegada está pronto. O caminho, o estacionamento e os passos seguintes estão lá dentro.',
  hu: 'Az érkezési útmutatójuk kész. Az útvonal, a parkolás és a következő lépések benne vannak.',
  da: 'Jeres ankomstguide er klar. Vejbeskrivelse, parkering og de næste trin er inden i.',
  fi: 'Saapumisoppaanne on valmis. Reitti, pysäköinti ja seuraavat vaiheet löytyvät sieltä.',
};

/** B3 · průvodce, den příjezdu. */
export const ZPRAVA_PRUVODCE_3: Record<GuideLang, string> = {
  cs: "Dobrý den, dnes máte přijet a v průvodci stále chybí čas setkání u domu, způsob příjezdu a potvrzení pravidel. Bez těchto údajů vás dnes nemůžeme ubytovat ani vám předat apartmán, a pokud přijedete autem, nezaparkujete. Pokud je nedoplníte, může to skončit jako nedojezd (no-show). Otevřete průvodce a doplňte je hned.",
  en: "Hello, you are arriving today and your guide is still missing the time we meet at the house, how you are coming and the confirmation of the house rules. Without these details we cannot accommodate you today or hand over the apartment, and if you come by car, you will not be able to park. If they are not completed, this may end as a no-show. Open the guide and complete them right away.",
  de: "Guten Tag, Sie reisen heute an und in Ihrem Führer fehlen noch die Zeit unseres Treffens am Haus, die Art der Anreise und die Bestätigung der Hausregeln. Ohne diese Angaben können wir Sie heute weder unterbringen noch Ihnen das Apartment übergeben, und wenn Sie mit dem Auto kommen, können Sie nicht parken. Wenn Sie sie nicht ergänzen, kann das als Nichtanreise (No-Show) enden. Öffnen Sie den Führer und ergänzen Sie sie sofort.",
  pl: "Dzień dobry, dziś przyjeżdżacie, a w przewodniku wciąż brakuje godziny spotkania przy domu, sposobu przyjazdu oraz potwierdzenia regulaminu. Bez tych danych nie możemy Was dziś zakwaterować ani przekazać apartamentu, a jeśli przyjedziecie autem, nie zaparkujecie. Jeśli ich nie uzupełnicie, może się to skończyć jako niestawienie się (no-show). Otwórzcie przewodnik i uzupełnijcie je od razu.",
  uk: "Добрий день, сьогодні ви приїжджаєте, а в путівнику досі бракує часу зустрічі біля будинку, способу приїзду і підтвердження правил. Без цих даних ми не можемо сьогодні вас поселити чи передати апартаменти, а якщо ви приїдете автомобілем, то не зможете припаркуватися. Якщо ви їх не доповните, це може закінчитися неприїздом (no-show). Відкрийте путівник і доповніть їх негайно.",
  'zh-Hant': "您好，您今天抵達，但指南中仍缺少在門口見面的時間、抵達方式以及住宿規則的確認。沒有這些資料，我們今天無法讓您入住，也無法交付公寓；若您開車前來，也將無法停車。若未補齊，可能會被視為未入住（no-show）。請立即打開指南並補齊。",
  sv: "Hej, ni kommer i dag och i guiden saknas fortfarande tiden då vi ses vid huset, hur ni kommer och bekräftelse av husreglerna. Utan dessa uppgifter kan vi inte ta emot er i dag eller lämna över lägenheten, och om ni kommer med bil kan ni inte parkera. Om de inte fylls i kan det sluta som utebliven ankomst (no-show). Öppna guiden och fyll i dem genast.",
  es: "Hola, llegan hoy y en la guía todavía falta la hora del encuentro en la casa, el modo de llegada y la confirmación de las normas. Sin estos datos no podemos alojarles hoy ni entregarles el apartamento, y si vienen en coche, no podrán aparcar. Si no los completan, esto puede acabar como no presentado (no-show). Abran la guía y complétenlos ahora mismo.",
  fr: "Bonjour, vous arrivez aujourd’hui et il manque encore dans votre guide l’heure de notre rendez-vous à la maison, votre mode d’arrivée ainsi que la confirmation du règlement. Sans ces informations, nous ne pouvons ni vous héberger aujourd’hui ni vous remettre l’appartement, et si vous venez en voiture, vous ne pourrez pas vous garer. S’ils ne sont pas complétés, cela peut se terminer en non-présentation (no-show). Ouvrez le guide et complétez-les tout de suite.",
  it: "Buongiorno, arrivate oggi e nella guida mancano ancora l’orario dell’incontro alla casa, il modo di arrivo e la conferma delle regole. Senza questi dati oggi non possiamo ospitarvi né consegnarvi l’appartamento e, se arrivate in auto, non potrete parcheggiare. Se non li completate, potrebbe finire come mancata presentazione (no-show). Aprite la guida e completateli subito.",
  pt: "Olá, chegam hoje e no vosso guia ainda faltam a hora do encontro na casa, a forma como vêm e a confirmação das regras da casa. Sem estes dados não vos podemos alojar hoje nem entregar o apartamento e, se vierem de carro, não poderão estacionar. Se não estiverem completos, pode acabar numa não comparência. Abram o guia e completem-no já.",
  hu: "Jó napot, ma érkeznek, és az útmutatóban még mindig hiányzik a találkozás ideje a háznál, az érkezés módja és a házirend elfogadása. Ezek nélkül ma nem tudjuk Önöket elszállásolni, sem átadni az apartmant, és ha autóval jönnek, nem tudnak parkolni. Ha nem pótolják, ez meg nem jelenésként (no-show) végződhet. Nyissák meg az útmutatót, és pótolják azonnal.",
  da: "Hej, I kommer i dag, og i jeres guide mangler stadig tidspunktet for mødet ved huset, hvordan I kommer, og bekræftelsen af husreglerne. Uden disse oplysninger kan vi ikke tage imod jer i dag eller overdrage lejligheden, og hvis I kommer i bil, kan I ikke parkere. Hvis de ikke udfyldes, kan det ende som udeblivelse. Åbn guiden og udfyld dem med det samme.",
  fi: "Hyvää päivää, saavutte tänään, ja oppaasta puuttuu yhä tapaamisaika talolla, saapumistapa sekä sääntöjen vahvistus. Ilman näitä tietoja emme voi majoittaa teitä tänään emmekä luovuttaa asuntoa, ja jos tulette autolla, ette voi pysäköidä. Jos tietoja ei täydennetä, varaus voidaan katsoa saapumatta jääneeksi (no-show). Avatkaa opas ja täydentäkää tiedot heti.",
};

/** E · den příjezdu, čas známe (nahrazuje DEN_CAS). */
export const ZPRAVA_DEN_CAS: Record<GuideLang, string> = {
  cs: "Dobrý den, dnes se u domu potkáme v {čas}. V tu dobu tam budeme a počkáme na vás 10 minut. Když nám asi 15 minut předem napíšete, že jste blízko, budeme připravení přesně na váš příjezd. Kdyby se čas změnil, upravte ho v průvodci nejpozději hodinu předem, potom nám napište nebo zavolejte.",
  en: "Hello, today we meet at the house at {čas}. We will be there at that time and wait for you for 10 minutes. If you message us about 15 minutes beforehand that you are close, we will be ready exactly for your arrival. If the time changes, update it in the guide no later than one hour before, after that write to us or call us.",
  de: "Guten Tag, heute treffen wir uns um {čas} am Haus. Zu dieser Zeit sind wir dort und warten 10 Minuten auf Sie. Wenn Sie uns etwa 15 Minuten vorher schreiben, dass Sie in der Nähe sind, sind wir genau zu Ihrer Ankunft bereit. Falls sich die Zeit ändert, passen Sie sie spätestens eine Stunde vorher im Führer an, danach schreiben Sie uns oder rufen Sie an.",
  pl: "Dzień dobry, dziś spotykamy się przy domu o {čas}. O tej porze tam będziemy i poczekamy na Was 10 minut. Jeśli napiszecie nam około 15 minut wcześniej, że jesteście blisko, będziemy gotowi dokładnie na Wasz przyjazd. Gdyby godzina się zmieniła, zmieńcie ją w przewodniku najpóźniej godzinę wcześniej, potem napiszcie albo zadzwońcie.",
  uk: "Добрий день, сьогодні ми зустрічаємося біля будинку о {čas}. У цей час ми будемо там і зачекаємо на вас 10 хвилин. Якщо приблизно за 15 хвилин напишете, що ви поруч, ми будемо готові саме до вашого приїзду. Якщо час зміниться, змініть його в путівнику не пізніше ніж за годину, потім напишіть або зателефонуйте нам.",
  'zh-Hant': "您好，我們今天 {čas} 在門口見面。屆時我們會在那裡等候您 10 分鐘。若您約提前 15 分鐘告訴我們您快到了，我們會準時迎接您。若時間有變，請最晚提前一小時在指南中修改，之後請寫信或打電話給我們。",
  sv: "Hej, i dag ses vi vid huset kl. {čas}. Då är vi där och väntar på er i 10 minuter. Om ni skriver ungefär 15 minuter innan att ni är nära, är vi redo precis när ni kommer. Om tiden ändras, ändra den i guiden senast en timme innan, därefter skriver ni eller ringer oss.",
  es: "Hola, hoy nos vemos en la casa a las {čas}. A esa hora estaremos allí y les esperaremos 10 minutos. Si nos escriben unos 15 minutos antes que están cerca, estaremos listos justo para su llegada. Si la hora cambia, cámbienla en la guía como muy tarde una hora antes; después, escríbannos o llámennos.",
  fr: "Bonjour, aujourd’hui nous nous retrouvons à la maison à {čas}. Nous y serons à cette heure-là et vous attendrons 10 minutes. Si vous nous écrivez environ 15 minutes avant que vous êtes tout près, nous serons prêts pile à votre arrivée. Si l’heure change, modifiez-la dans le guide au plus tard une heure avant, ensuite écrivez-nous ou appelez-nous.",
  it: "Buongiorno, oggi ci vediamo alla casa alle {čas}. A quell’ora saremo lì e vi aspetteremo 10 minuti. Se ci scrivete circa 15 minuti prima che siete vicini, saremo pronti proprio per il vostro arrivo. Se l’orario cambia, modificatelo nella guida al più tardi un’ora prima, poi scriveteci o chiamateci.",
  pt: "Olá, hoje encontramo-nos na casa às {čas}. Estaremos lá a essa hora e esperamos por vocês 10 minutos. Se nos escreverem cerca de 15 minutos antes a avisar que estão perto, estaremos prontos exatamente para a vossa chegada. Se a hora mudar, alterem-na no guia até uma hora antes; depois, escrevam-nos ou liguem-nos.",
  hu: "Jó napot, ma a háznál találkozunk {čas} órakor. Akkor ott leszünk, és 10 percet várunk Önökre. Ha nagyjából 15 perccel előtte megírják, hogy közel vannak, pontosan az érkezésükre készen leszünk. Ha az időpont változik, módosítsák az útmutatóban legkésőbb egy órával előtte, utána írjanak vagy telefonáljanak nekünk.",
  da: "Hej, i dag mødes vi ved huset kl. {čas}. På det tidspunkt er vi der og venter på jer i 10 minutter. Hvis I skriver til os omkring 15 minutter før, at I er tæt på, står vi klar lige til jeres ankomst. Hvis tidspunktet ændrer sig, så ret det i guiden senest en time før, derefter skriver eller ringer I til os.",
  fi: "Hyvää päivää, tapaamme tänään talolla klo {čas}. Olemme silloin paikalla ja odotamme teitä 10 minuuttia. Kun kirjoitatte meille noin 15 minuuttia etukäteen, että olette lähellä, olemme valmiina juuri saapumisenne aikaan. Jos aika muuttuu, muuttakaa se oppaaseen viimeistään tuntia ennen, sen jälkeen kirjoittakaa tai soittakaa meille.",
};

/** F1 · autem, chybí telefon k bráně a SPZ. Pevný text (vždy obojí), schválil majitel 30. 10. */
export const ZPRAVA_BRANA_1: Record<GuideLang, string> = {
  cs: "Dobrý den, přijíždíte autem, ještě nám prosím v průvodci doplňte telefon, ze kterého budete otevírat bránu, a SPZ auta. Údaje musíme do brány zaregistrovat předem, bez toho nezaparkujete. Děkujeme.",
  en: "Hello, you are arriving by car, please still add in the guide the phone number you will use to open the gate and your car’s licence plate. We have to register these details at the gate in advance, otherwise you cannot park. Thank you.",
  de: "Guten Tag, Sie reisen mit dem Auto an, bitte ergänzen Sie im Führer noch die Telefonnummer, mit der Sie das Tor öffnen werden, und das Kennzeichen Ihres Autos. Wir müssen die Angaben vorab im Tor registrieren, sonst können Sie nicht parken. Danke.",
  pl: "Dzień dobry, przyjeżdżacie autem, prosimy jeszcze uzupełnić w przewodniku numer telefonu, którym będziecie otwierać bramę, oraz numer rejestracyjny auta. Dane musimy wcześniej zarejestrować w bramie, inaczej nie zaparkujecie. Dziękujemy.",
  uk: "Добрий день, ви приїжджаєте автомобілем, будь ласка, доповніть у путівнику номер телефону, з якого відкриватимете ворота, і номерний знак авто. Дані потрібно заздалегідь зареєструвати у воротах, інакше ви не зможете припаркуватися. Дякуємо.",
  'zh-Hant': "您好，您開車前來，請在指南中補上用來開啟大門的電話號碼及車牌號碼。我們必須事先在大門登記這些資料，否則無法停車。謝謝。",
  sv: "Hej, ni kommer med bil, fyll gärna i guiden telefonnumret ni öppnar grinden med och bilens registreringsnummer. Vi måste registrera uppgifterna i grinden i förväg, annars kan ni inte parkera. Tack.",
  es: "Hola, llegan en coche, añadan todavía en la guía el teléfono con el que abrirán la barrera y la matrícula del coche. Tenemos que registrar estos datos en la barrera con antelación; si no, no podrán aparcar. Gracias.",
  fr: "Bonjour, vous arrivez en voiture, merci d’ajouter encore dans le guide le numéro de téléphone avec lequel vous ouvrirez le portail et la plaque d’immatriculation de la voiture. Nous devons enregistrer ces informations au portail à l’avance, sinon vous ne pourrez pas vous garer. Merci.",
  it: "Buongiorno, arrivate in auto, aggiungete ancora nella guida il numero di telefono con cui aprirete il cancello e la targa dell’auto. Dobbiamo registrare questi dati al cancello in anticipo, altrimenti non potrete parcheggiare. Grazie.",
  pt: "Olá, vêm de carro, por isso acrescentem ainda no guia o número de telefone que vão usar para abrir o portão e a matrícula do carro. Temos de registar estes dados no portão com antecedência, caso contrário não podem estacionar. Obrigado.",
  hu: "Jó napot, autóval érkeznek, kérjük, pótolják még az útmutatóban a telefonszámot, amelyről a kaput nyitni fogják, és az autó rendszámát. Az adatokat előre regisztrálnunk kell a kapunál, különben nem tudnak parkolni. Köszönjük.",
  da: "Hej, I kommer i bil, så tilføj stadig i guiden det telefonnummer, I åbner porten med, og jeres bils nummerplade. Vi skal registrere oplysningerne ved porten på forhånd, ellers kan I ikke parkere. Tak.",
  fi: "Hyvää päivää, tulette autolla. Lisätkää vielä oppaaseen puhelinnumero, jolla avaatte portin, ja auton rekisterinumero. Tiedot pitää rekisteröidä porttiin etukäteen, muuten ette voi pysäköidä. Kiitos.",
};

/** F2 · brána, 2. stupeň. */
export const ZPRAVA_BRANA_2: Record<GuideLang, string> = {
  cs: "Dobrý den, stále nám chybí telefon pro bránu a SPZ auta. Bez registrace vás brána nepustí a parkovací stání vám nemůžeme zajistit. Doplňte to prosím v průvodci co nejdříve.",
  en: "Hello, we are still missing the phone number for the gate and your car’s licence plate. Without registration the gate will not let you in and we cannot secure a parking space for you. Please add them in the guide as soon as possible.",
  de: "Guten Tag, uns fehlen noch die Telefonnummer für das Tor und das Kennzeichen Ihres Autos. Ohne Registrierung lässt Sie das Tor nicht hinein und wir können Ihnen keinen Stellplatz sichern. Bitte ergänzen Sie das so bald wie möglich im Führer.",
  pl: "Dzień dobry, wciąż brakuje nam numeru telefonu do bramy i numeru rejestracyjnego auta. Bez rejestracji brama Was nie wpuści i nie możemy zapewnić Wam miejsca parkingowego. Prosimy uzupełnić to w przewodniku jak najszybciej.",
  uk: "Добрий день, нам досі бракує номера телефону для воріт і номерного знака авто. Без реєстрації ворота вас не пропустять, і ми не зможемо забезпечити вам паркомісце. Будь ласка, доповніть це в путівнику якнайшвидше.",
  'zh-Hant': "您好，我們仍缺少開門用的電話號碼及車牌號碼。未登記的話，大門不會讓您進入，我們也無法為您保留車位。請盡快在指南中補上。",
  sv: "Hej, vi saknar fortfarande telefonnumret till grinden och bilens registreringsnummer. Utan registrering släpper grinden inte in er och vi kan inte säkra en parkeringsplats åt er. Fyll i det i guiden så snart som möjligt.",
  es: "Hola, todavía nos falta el teléfono para la barrera y la matrícula del coche. Sin registro la barrera no les dejará pasar y no podemos garantizarles una plaza de aparcamiento. Añádanlo en la guía lo antes posible, por favor.",
  fr: "Bonjour, il nous manque toujours le numéro de téléphone pour le portail et la plaque d’immatriculation. Sans enregistrement, le portail ne vous laissera pas entrer et nous ne pouvons pas vous garantir de place de parking. Merci de les ajouter dans le guide au plus vite.",
  it: "Buongiorno, ci mancano ancora il numero di telefono per il cancello e la targa dell’auto. Senza registrazione il cancello non vi farà entrare e non possiamo garantirvi un posto auto. Aggiungeteli nella guida il prima possibile, per favore.",
  pt: "Olá, ainda nos faltam o número de telefone para o portão e a matrícula do carro. Sem registo o portão não vos deixa entrar e não podemos garantir-vos lugar de estacionamento. Acrescentem-nos no guia o mais depressa possível.",
  hu: "Jó napot, még mindig hiányzik a kapuhoz tartozó telefonszám és az autó rendszáma. Regisztráció nélkül a kapu nem engedi be Önöket, és nem tudunk parkolóhelyet biztosítani. Kérjük, pótolják az útmutatóban minél előbb.",
  da: "Hej, vi mangler stadig telefonnummeret til porten og jeres bils nummerplade. Uden registrering lukker porten jer ikke ind, og vi kan ikke sikre jer en parkeringsplads. Tilføj dem i guiden så hurtigt som muligt.",
  fi: "Hyvää päivää, meiltä puuttuu yhä puhelinnumero porttia varten ja auton rekisterinumero. Ilman rekisteröintiä portti ei päästä teitä sisään, emmekä voi varata teille paikkaa. Lisätkää tiedot oppaaseen mahdollisimman pian.",
};

/** F3 · brána, den příjezdu. */
export const ZPRAVA_BRANA_3: Record<GuideLang, string> = {
  cs: "Dobrý den, dnes přijíždíte a pořád nám chybí telefon pro bránu a SPZ auta. Bez nich vás brána parkoviště nepustí a parkovací stání vám nebudeme moci dát. Budete pak muset parkovat jinde, na vlastní náklady. Doplňte to prosím hned v průvodci.",
  en: "Hello, you are arriving today and we are still missing the phone number for the gate and your car’s licence plate. Without them the car park gate will not let you in and we will not be able to give you a parking space. You would then have to park elsewhere at your own expense. Please add them in the guide right away.",
  de: "Guten Tag, Sie reisen heute an und uns fehlen immer noch die Telefonnummer für das Tor und das Kennzeichen Ihres Autos. Ohne diese Angaben lässt Sie das Parkplatztor nicht hinein und wir können Ihnen keinen Stellplatz geben. Sie müssten dann woanders auf eigene Kosten parken. Bitte ergänzen Sie das sofort im Führer.",
  pl: "Dzień dobry, dziś przyjeżdżacie, a wciąż brakuje nam numeru telefonu do bramy i numeru rejestracyjnego auta. Bez nich brama parkingu Was nie wpuści i nie będziemy mogli dać Wam miejsca parkingowego. Będziecie wtedy musieli zaparkować gdzie indziej na własny koszt. Prosimy uzupełnić to od razu w przewodniku.",
  uk: "Добрий день, сьогодні ви приїжджаєте, а нам досі бракує номера телефону для воріт і номерного знака авто. Без них ворота паркування вас не пропустять, і ми не зможемо надати вам паркомісце. Тоді вам доведеться паркуватися деінде власним коштом. Будь ласка, доповніть це в путівнику негайно.",
  'zh-Hant': "您好，您今天抵達，我們仍缺少開門用的電話號碼及車牌號碼。沒有這些資料，停車場大門不會讓您進入，我們也無法提供車位，您將需要自費到其他地方停車。請立即在指南中補上。",
  sv: "Hej, ni kommer i dag och vi saknar fortfarande telefonnumret till grinden och bilens registreringsnummer. Utan dem släpper parkeringsgrinden inte in er och vi kan inte ge er en parkeringsplats. Ni måste då parkera någon annanstans på egen bekostnad. Fyll i det i guiden genast.",
  es: "Hola, llegan hoy y todavía nos falta el teléfono para la barrera y la matrícula del coche. Sin ellos la barrera del aparcamiento no les dejará pasar y no podremos darles una plaza. Tendrán que aparcar en otro sitio por su cuenta. Añádanlo en la guía ahora mismo, por favor.",
  fr: "Bonjour, vous arrivez aujourd’hui et il nous manque toujours le numéro de téléphone pour le portail et la plaque d’immatriculation. Sans eux, le portail du parking ne vous laissera pas entrer et nous ne pourrons pas vous attribuer de place. Vous devrez alors vous garer ailleurs à vos frais. Merci de les ajouter tout de suite dans le guide.",
  it: "Buongiorno, arrivate oggi e ci mancano ancora il numero di telefono per il cancello e la targa dell’auto. Senza questi dati il cancello del parcheggio non vi farà entrare e non potremo darvi un posto auto. Dovrete quindi parcheggiare altrove a vostre spese. Aggiungeteli subito nella guida, per favore.",
  pt: "Olá, chegam hoje e ainda nos faltam o número de telefone para o portão e a matrícula do carro. Sem eles o portão do parque de estacionamento não vos deixa entrar e não poderemos dar-vos lugar. Teriam então de estacionar noutro local por vossa conta. Acrescentem-nos no guia já.",
  hu: "Jó napot, ma érkeznek, és még mindig hiányzik a kapuhoz tartozó telefonszám és az autó rendszáma. Ezek nélkül a parkoló kapuja nem engedi be Önöket, és nem tudunk parkolóhelyet adni. Ilyenkor máshol kell parkolniuk, saját költségen. Kérjük, pótolják azonnal az útmutatóban.",
  da: "Hej, I kommer i dag, og vi mangler stadig telefonnummeret til porten og jeres bils nummerplade. Uden dem lukker parkeringsporten jer ikke ind, og vi kan ikke give jer en parkeringsplads. I skal så parkere et andet sted for egen regning. Tilføj dem i guiden med det samme.",
  fi: "Hyvää päivää, saavutte tänään, ja meiltä puuttuu yhä puhelinnumero porttia varten ja auton rekisterinumero. Ilman niitä pysäköintialueen portti ei päästä teitä sisään, emmekä voi antaa teille paikkaa. Silloin teidän pitää pysäköidä muualle omalla kustannuksellanne. Lisätkää tiedot oppaaseen heti.",
};

/** J · dotaz na odjezd (nahrazuje text „a“ v odjezd.ts). */
export const ZPRAVA_ODJEZD: Record<GuideLang, string> = {
  cs: "Dobrý den, zítra vás čeká odjezd. Vyberte prosím v průvodci, v kolik budete odjíždět, ať se s vámi můžeme osobně rozloučit a převzít apartmán. Kdyby vám to v průvodci nešlo, napište nám čas sem. Běžný odjezd je do 10:00, pozdější po domluvě.",
  en: "Hello, your departure is tomorrow. Please choose in the guide what time you will leave, so we can say goodbye in person and take over the apartment. If it does not work in the guide, just write us the time here. Regular check-out is by 10:00, later only by agreement.",
  de: "Guten Tag, morgen steht Ihre Abreise an. Bitte wählen Sie im Führer, wann Sie abreisen, damit wir uns persönlich verabschieden und das Apartment übernehmen können. Falls es im Führer nicht klappt, schreiben Sie uns die Uhrzeit einfach hier. Regulärer Check-out bis 10:00, später nur nach Absprache.",
  pl: "Dzień dobry, jutro czeka Was wyjazd. Prosimy wybrać w przewodniku, o której będziecie wyjeżdżać, abyśmy mogli osobiście się pożegnać i odebrać apartament. Gdyby w przewodniku się nie udało, napiszcie nam godzinę tutaj. Zwykły wyjazd do 10:00, późniejszy po uzgodnieniu.",
  uk: "Добрий день, завтра у вас виїзд. Будь ласка, виберіть у путівнику, о котрій виїжджатимете, щоб ми могли особисто попрощатися й прийняти апартаменти. Якщо в путівнику не вийде, напишіть нам час тут. Звичайний виїзд до 10:00, пізніший за домовленістю.",
  'zh-Hant': "您好，您明天退房。請在指南中選擇離開的時間，方便我們親自道別並接收公寓。若在指南中無法選擇，請直接在這裡告訴我們時間。一般退房時間為 10:00 前，延後需事先說好。",
  sv: "Hej, i morgon är det dags för avresa. Välj i guiden när ni åker, så att vi kan säga hej då personligen och ta över lägenheten. Om det inte går i guiden, skriv tiden till oss här. Vanlig utcheckning senast 10:00, senare efter överenskommelse.",
  es: "Hola, mañana es su salida. Elijan en la guía a qué hora se irán, para que podamos despedirnos en persona y recoger el apartamento. Si en la guía no les funciona, escríbannos la hora aquí. La salida normal es hasta las 10:00; más tarde, solo si lo acordamos.",
  fr: "Bonjour, votre départ est demain. Merci de choisir dans le guide à quelle heure vous partirez, pour que nous puissions vous dire au revoir et reprendre l’appartement. Si cela ne fonctionne pas dans le guide, écrivez-nous simplement l’heure ici. Départ habituel avant 10:00, plus tard uniquement sur accord.",
  it: "Buongiorno, domani è il giorno della partenza. Scegliete nella guida a che ora partirete, così potremo salutarvi di persona e riprendere l’appartamento. Se nella guida non funziona, scriveteci l’orario qui. Il check-out normale è entro le 10:00, più tardi solo previo accordo.",
  pt: "Olá, a vossa saída é amanhã. Escolham no guia a que horas saem, para nos despedirmos pessoalmente e recebermos o apartamento. Se não funcionar no guia, escrevam-nos aqui a hora. O check-out habitual é até às 10:00, mais tarde só por acordo.",
  hu: "Jó napot, holnap lesz a távozás. Kérjük, válasszák ki az útmutatóban, hánykor indulnak, hogy személyesen elköszönhessünk és átvehessük az apartmant. Ha az útmutatóban nem megy, írják meg nekünk itt az időpontot. A szokásos távozás 10:00-ig, később csak megbeszélés szerint.",
  da: "Hej, I rejser i morgen. Vælg i guiden, hvornår I tager af sted, så vi kan sige farvel personligt og overtage lejligheden. Hvis det ikke virker i guiden, så skriv bare tidspunktet til os her. Almindelig check-out er senest 10:00, senere kun efter aftale.",
  fi: "Hyvää päivää, lähtönne on huomenna. Valitkaa oppaassa, mihin aikaan lähdette, jotta voimme hyvästellä teidät henkilökohtaisesti ja ottaa asunnon vastaan. Jos se ei onnistu oppaassa, kirjoittakaa aika meille tähän. Tavallinen lähtö on klo 10:00 mennessä, myöhäisempi sopimuksen mukaan.",
};

export const BRANA_TELEFON: Record<GuideLang, string> = {
  cs: "telefon, ze kterého budete otevírat bránu",
  en: "the phone number you will use to open the gate",
  de: "die Telefonnummer, mit der Sie das Tor öffnen",
  pl: "numer telefonu, z którego będziecie otwierać bramę",
  uk: "номер телефону, з якого відкриватимете ворота",
  'zh-Hant': "用來開啟大門的電話號碼",
  sv: "telefonnumret ni öppnar grinden med",
  es: "el teléfono con el que abrirán la barrera",
  fr: "le numéro de téléphone avec lequel vous ouvrirez le portail",
  it: "il numero di telefono con cui aprirete il cancello",
  pt: "o número de telefone que vão usar para abrir o portão",
  hu: "a telefonszámot, amelyről a kaput nyitják",
  da: "det telefonnummer, I åbner porten med",
  fi: "puhelinnumero, jolla avaatte portin",
};

export const BRANA_SPZ: Record<GuideLang, string> = {
  cs: "SPZ auta",
  en: "your licence plate",
  de: "das Kennzeichen",
  pl: "numer rejestracyjny auta",
  uk: "номерний знак авто",
  'zh-Hant': "車牌號碼",
  sv: "bilens registreringsnummer",
  es: "la matrícula del coche",
  fr: "la plaque d’immatriculation",
  it: "la targa dell’auto",
  pt: "a vossa matrícula",
  hu: "az autó rendszámát",
  da: "jeres nummerplade",
  fi: "auton rekisterinumero",
};

export const BRANA_A: Record<GuideLang, string> = {
  cs: "a",
  en: "and",
  de: "und",
  pl: "i",
  uk: "та",
  'zh-Hant': "及",
  sv: "och",
  es: "y",
  fr: "et",
  it: "e",
  pt: "e",
  hu: "és",
  da: "og",
  fi: "ja",
};
/** {odkaz} bez známé URL: jedna univerzální věta pro všechny zdroje (schválil majitel 30. 10.). */
export const ODKAZ_UNIVERZALNI: Record<GuideLang, string> = {
  cs: "Odkaz vám přišel e-mailem nebo do zpráv na webu či v aplikaci, kde jste rezervovali.",
  en: "You received the link by e-mail or in your messages on the website or app where you booked.",
  de: "Den Link haben Sie per E-Mail oder in den Nachrichten auf der Website bzw. in der App erhalten, über die Sie gebucht haben.",
  pl: "Link otrzymaliście e-mailem lub w wiadomościach na stronie albo w aplikacji, w której dokonaliście rezerwacji.",
  uk: "Посилання надійшло вам електронною поштою або в повідомленнях на сайті чи в застосунку, де ви бронювали.",
  'zh-Hant': "連結已透過電子郵件，或在您訂房的網站或應用程式訊息中寄給您。",
  sv: "Länken har ni fått via e-post eller i meddelandena på webbplatsen eller i appen där ni bokade.",
  es: "El enlace les llegó por correo electrónico o en los mensajes de la web o la aplicación donde reservaron.",
  fr: "Vous avez reçu le lien par e-mail ou dans vos messages sur le site ou l’application où vous avez réservé.",
  it: "Il link vi è arrivato via e-mail o nei messaggi del sito o dell’app dove avete prenotato.",
  pt: "Receberam o link por e-mail ou nas mensagens do site ou da aplicação onde fizeram a reserva.",
  hu: "A linket e-mailben vagy üzenetben kapták meg azon az oldalon vagy alkalmazásban, ahol foglaltak.",
  da: "I fik linket på e-mail eller i jeres beskeder på det website eller den app, hvor I bookede.",
  fi: "Linkki tuli teille sähköpostilla tai viesteihin sillä sivustolla tai sovelluksessa, jonka kautta varasitte.",
};
/** A4 · Poslední výzva u check-inu (po 3. stupni, den před / den příjezdu). {odkaz} jako u A1–A3, {telefon} = stávající TELEFON. Schválil majitel 30. 10. */
export const ZPRAVA_CHECKIN_NEDOJEZD: Record<GuideLang, string> = {
  cs: "Dobrý den, stále od vás nemáme online check-in a na naše zprávy nereagujete. Pokud ho nevyplníte a do 20:00 nedorazíte, budeme rezervaci považovat za nedojezd (no-show) a pobyt propadá. {odkaz}\n\nHned po check-inu vám přijde průvodce k příjezdu. Otevřete ho a vyberte v něm, v kolik se u domu potkáme, a způsob příjezdu. Bez toho vás nemůžeme ubytovat, a pokud přijedete autem, ani vám zajistit parkování.\n\nNapište nám hned na {telefon}. Děkujeme.",
  en: "Hello, we still do not have your online check-in and you are not replying to our messages. If it is not completed and you do not arrive by 20:00, we will treat the booking as a no-show and the stay will be forfeited. {odkaz}\n\nRight after the check-in you will receive your arrival guide. Open it and choose what time we meet at the house and how you are coming. Without this we cannot accommodate you and, if you come by car, we cannot arrange parking either.\n\nPlease write to us right away at {telefon}. Thank you.",
  de: "Guten Tag, Ihr Online-Check-in fehlt uns immer noch und Sie antworten nicht auf unsere Nachrichten. Wenn er nicht ausgefüllt wird und Sie bis 20:00 Uhr nicht ankommen, betrachten wir die Buchung als Nichtanreise (No-Show) und der Aufenthalt verfällt. {odkaz}\n\nDirekt nach dem Check-in erhalten Sie Ihren Anreiseführer. Öffnen Sie ihn und wählen Sie, um wie viel Uhr wir uns am Haus treffen, und die Art der Anreise. Ohne diese Angaben können wir Sie nicht unterbringen und, wenn Sie mit dem Auto kommen, auch keinen Parkplatz sichern.\n\nBitte schreiben Sie uns sofort unter {telefon}. Danke.",
  pl: "Dzień dobry, wciąż nie mamy od Was odprawy online i nie odpowiadacie na nasze wiadomości. Jeśli jej nie wypełnicie i nie przyjedziecie do 20:00, uznamy rezerwację za niestawienie się (no-show) i pobyt przepada. {odkaz}\n\nZaraz po odprawie otrzymacie przewodnik przyjazdu. Otwórzcie go i wybierzcie, o której spotkamy się przy domu, oraz sposób przyjazdu. Bez tego nie możemy Was zakwaterować, a jeśli przyjedziecie autem, także zapewnić parkowania.\n\nNapiszcie do nas od razu na {telefon}. Dziękujemy.",
  uk: "Добрий день, ми досі не маємо вашої онлайн-реєстрації, і ви не відповідаєте на наші повідомлення. Якщо ви її не заповните і не приїдете до 20:00, ми вважатимемо бронювання неприїздом (no-show), і проживання анулюється. {odkaz}\n\nОдразу після реєстрації ви отримаєте путівник до приїзду. Відкрийте його та виберіть, о котрій ми зустрінемося біля будинку, і спосіб приїзду. Без цього ми не можемо вас поселити, а якщо ви приїдете автомобілем, то й забезпечити паркування.\n\nНапишіть нам негайно на {telefon}. Дякуємо.",
  'zh-Hant': "您好，我們仍未收到您的線上入住登記，您也沒有回覆我們的訊息。若您未完成登記且未在 20:00 前抵達，我們將視此訂單為未入住（no-show），住宿將被取消且不退款。{odkaz}\n\n完成登記後，您會立刻收到抵達指南。請打開指南，選擇在門口見面的時間與抵達方式。沒有這些資料，我們無法讓您入住；若您開車前來，也無法安排停車。\n\n請立即傳訊息至 {telefon}。謝謝。",
  sv: "Hej, vi har fortfarande inte fått er incheckning online och ni svarar inte på våra meddelanden. Om den inte fylls i och ni inte anländer senast 20:00 betraktar vi bokningen som utebliven ankomst (no-show) och vistelsen förfaller. {odkaz}\n\nDirekt efter incheckningen får ni er ankomstguide. Öppna den och välj vilken tid vi ses vid huset och hur ni kommer. Utan detta kan vi inte ta emot er och, om ni kommer med bil, inte heller ordna parkering.\n\nSkriv till oss genast på {telefon}. Tack.",
  es: "Hola, todavía no tenemos su check-in online y no responden a nuestros mensajes. Si no lo completan y no llegan antes de las 20:00, consideraremos la reserva como no presentada (no-show) y la estancia se perderá. {odkaz}\n\nJusto después del check-in recibirán su guía de llegada. Ábranla y elijan a qué hora nos vemos en la casa y el modo de llegada. Sin esto no podemos alojarles y, si vienen en coche, tampoco garantizarles aparcamiento.\n\nEscríbannos ahora mismo al {telefon}. Gracias.",
  fr: "Bonjour, nous n’avons toujours pas votre enregistrement en ligne et vous ne répondez pas à nos messages. S’il n’est pas fait et que vous n’arrivez pas avant 20h00, nous considérerons la réservation comme une non-présentation (no-show) et le séjour sera perdu. {odkaz}\n\nJuste après l’enregistrement, vous recevrez votre guide d’arrivée. Ouvrez-le et choisissez l’heure de notre rendez-vous à la maison et votre mode d’arrivée. Sans cela, nous ne pouvons pas vous héberger et, si vous venez en voiture, nous ne pouvons pas non plus vous garantir une place de parking.\n\nÉcrivez-nous tout de suite au {telefon}. Merci.",
  it: "Buongiorno, non abbiamo ancora il vostro check-in online e non rispondete ai nostri messaggi. Se non lo completate e non arrivate entro le 20:00, considereremo la prenotazione come mancata presentazione (no-show) e il soggiorno andrà perso. {odkaz}\n\nSubito dopo il check-in riceverete la guida all’arrivo. Apritela e scegliete a che ora ci vediamo alla casa e il modo di arrivo. Senza questo non possiamo ospitarvi e, se arrivate in auto, nemmeno garantirvi il parcheggio.\n\nScriveteci subito al {telefon}. Grazie.",
  pt: "Olá, ainda não temos o vosso check-in online e não respondem às nossas mensagens. Se não estiver concluído e não chegarem até às 20:00, consideramos a reserva uma não comparência e a estadia perde-se. {odkaz}\n\nLogo após o check-in recebem o guia de chegada. Abram-no e escolham a que horas nos encontramos na casa e como vêm. Sem isto não vos podemos alojar e, se vierem de carro, também não podemos tratar do estacionamento.\n\nEscrevam-nos já para {telefon}. Obrigado.",
  hu: "Jó napot, az online bejelentkezésük még mindig nincs meg, és nem válaszolnak az üzeneteinkre. Ha nem töltik ki, és 20:00-ig nem érkeznek meg, a foglalást meg nem jelenésnek (no-show) tekintjük, és a szállás elvész. {odkaz}\n\nA bejelentkezés után rögtön megkapják az érkezési útmutatót. Nyissák meg, és válasszák ki benne, hánykor találkozunk a háznál, valamint az érkezés módját. Enélkül nem tudjuk Önöket elszállásolni, és ha autóval jönnek, parkolást sem tudunk biztosítani.\n\nKérjük, írjanak nekünk azonnal a {telefon} számra. Köszönjük.",
  da: "Hej, vi har stadig ikke jeres online check-in, og I svarer ikke på vores beskeder. Hvis det ikke er gennemført, og I ikke er ankommet senest 20:00, behandler vi bookingen som udeblivelse, og opholdet fortabes. {odkaz}\n\nLige efter check-in får I jeres ankomstguide. Åbn den og vælg, hvornår vi mødes ved huset, og hvordan I kommer. Uden det kan vi ikke tage imod jer, og hvis I kommer i bil, kan vi heller ikke ordne parkeringen.\n\nSkriv til os med det samme på {telefon}. Tak.",
  fi: "Hyvää päivää, emme ole vieläkään saaneet online-sisäänkirjautumistanne, ettekä ole vastanneet viesteihimme. Jos sitä ei ole täytetty ettekä saavu klo 20:00 mennessä, katsomme varauksen saapumatta jääneeksi (no-show) ja majoitus raukeaa. {odkaz}\n\nHeti sisäänkirjautumisen jälkeen saatte saapumisoppaan. Avatkaa se ja valitkaa siinä, mihin aikaan tapaamme talolla, sekä saapumistapa. Muuten emme voi majoittaa teitä, ja jos tulette autolla, emme voi järjestää pysäköintiä.\n\nKirjoittakaa meille heti numeroon {telefon}. Kiitos.",
};

/** B1–B3 a neotevřel · byt bez PINů (apt.piny === false). Texty z V6-ZPRAVY-BEZ-PINU-TEXTY.json. */
export const ZPRAVA_PRUVODCE_1_V6: Record<GuideLang, string> = {
  cs: "Dobrý den, děkujeme, online check-in je hotový. Teď ještě otevřete průvodce, vyberte, v kolik se u domu potkáme, jestli jedete autem nebo pěšky, a potvrďte pravidla. Bez toho neuvidíte navigaci, parkování ani další pokyny k příjezdu. Klíče vám předáme osobně u domu.",
  en: "Hello, thank you, your online check-in is done. Now open the guide, choose what time we meet at the house, whether you are coming by car or on foot, and confirm the house rules. Without that you will not see the directions, parking or the other arrival instructions. We will hand you the keys in person at the house.",
  de: "Guten Tag, vielen Dank, Ihr Online-Check-in ist erledigt. Öffnen Sie jetzt den Anreiseführer, wählen Sie, um wie viel Uhr wir uns am Haus treffen, ob Sie mit dem Auto oder zu Fuß kommen, und bestätigen Sie die Hausregeln. Ohne das sehen Sie weder die Navigation noch die Parkhinweise noch die weiteren Anreiseangaben. Die Schlüssel übergeben wir Ihnen persönlich am Haus.",
  pl: "Dzień dobry, dziękujemy, odprawa online jest gotowa. Otwórzcie teraz przewodnik, wybierzcie, o której spotkamy się przy domu, czy jedziecie autem czy pieszo, i potwierdźcie regulamin. Bez tego nie zobaczycie nawigacji, parkowania ani innych wskazówek do przyjazdu. Klucze przekażemy Wam osobiście przy domu.",
  uk: "Добрий день, дякуємо, онлайн-реєстрацію завершено. Тепер відкрийте путівник, виберіть, о котрій ми зустрінемося біля будинку, чи їдете автомобілем або пішки, і підтвердіть правила. Без цього ви не побачите навігацію, паркування та інші вказівки до приїзду. Ключі передамо вам особисто біля будинку.",
  'zh-Hant': "您好，謝謝，線上入住登記已完成。請打開指南，選擇幾點在門口見面、開車或步行，並確認住宿規則。沒有這些資料，您看不到導航、停車或其他抵達說明。鑰匙會在門口當面交給您。",
  sv: "Hej, tack, er incheckning online är klar. Öppna nu guiden, välj vilken tid vi ses vid huset, om ni kommer med bil eller till fots, och bekräfta husreglerna. Utan det ser ni varken vägbeskrivning, parkering eller övriga ankomstinstruktioner. Nycklarna lämnar vi över personligen vid huset.",
  es: "Hola, gracias, el check-in online está hecho. Abran ahora la guía, elijan a qué hora nos vemos en la casa, si vienen en coche o a pie, y confirmen las normas. Sin eso no verán la navegación, el aparcamiento ni las demás instrucciones de llegada. Las llaves se las entregamos en persona en la casa.",
  fr: "Bonjour, merci, votre enregistrement en ligne est terminé. Ouvrez maintenant le guide, choisissez l’heure de notre rendez-vous à la maison, si vous venez en voiture ou à pied, et confirmez le règlement. Sans cela, vous ne verrez ni la navigation, ni le stationnement, ni les autres consignes d’arrivée. Nous vous remettrons les clés en personne à la maison.",
  it: "Buongiorno, grazie, il check-in online è completato. Aprite ora la guida, scegliete a che ora ci vediamo alla casa, se venite in auto o a piedi, e confermate le regole. Senza questo non vedrete navigazione, parcheggio né le altre indicazioni di arrivo. Le chiavi ve le consegniamo di persona alla casa.",
  pt: "Olá, obrigado, o check-in online está concluído. Abram agora o guia, escolham a que horas nos encontramos na casa, se vêm de carro ou a pé, e confirmem as regras. Sem isso não verão a navegação, o estacionamento nem as outras indicações de chegada. As chaves entregamos-vos pessoalmente na casa.",
  hu: "Jó napot, köszönjük, az online bejelentkezés kész. Nyissák meg az útmutatót, válasszák ki, hánykor találkozunk a háznál, hogy autóval vagy gyalog jönnek, és fogadják el a házirendet. Enélkül nem látják a navigációt, a parkolást és a többi érkezési tudnivalót. A kulcsokat személyesen adjuk át a háznál.",
  da: "Hej, tak, jeres online check-in er gennemført. Åbn nu guiden, vælg, hvornår vi mødes ved huset, om I kommer i bil eller til fods, og bekræft husreglerne. Uden det ser I hverken vejvisningen, parkeringen eller de øvrige anvisninger til ankomsten. Nøglerne giver vi jer personligt ved huset.",
  fi: "Hyvää päivää, kiitos, online-sisäänkirjautuminen on tehty. Avatkaa nyt opas, valitkaa, mihin aikaan tapaamme talolla, tuletteko autolla vai jalan, ja vahvistakaa säännöt. Muuten ette näe navigointia, pysäköintiä ettekä muita saapumisohjeita. Avaimet luovutamme teille henkilökohtaisesti talolla.",
};

export const ZPRAVA_PRUVODCE_2_V6: Record<GuideLang, string> = {
  cs: "Dobrý den, v průvodci k příjezdu nám stále chybí čas setkání u domu, způsob příjezdu a potvrzení pravidel. Bez toho nevíme, kdy vás čekat. Otevřete prosím průvodce a doplňte to co nejdříve.",
  en: "Hello, your arrival guide is still missing the time we meet at the house, how you are coming and the confirmation of the house rules. Without this we do not know when to expect you. Please open the guide and complete it as soon as possible.",
  de: "Guten Tag, in Ihrem Anreiseführer fehlen uns noch die Zeit unseres Treffens am Haus, die Art der Anreise und die Bestätigung der Hausregeln. Ohne diese Angaben wissen wir nicht, wann wir Sie erwarten sollen. Bitte öffnen Sie den Führer und ergänzen Sie das so bald wie möglich.",
  pl: "Dzień dobry, w przewodniku przyjazdu wciąż brakuje godziny spotkania przy domu, sposobu przyjazdu oraz potwierdzenia regulaminu. Bez tego nie wiemy, kiedy na Was czekać. Otwórzcie przewodnik i uzupełnijcie to jak najszybciej.",
  uk: "Добрий день, у путівнику досі бракує часу зустрічі біля будинку, способу приїзду і підтвердження правил. Без цього ми не знаємо, коли вас чекати. Будь ласка, відкрийте путівник і доповніть це якнайшвидше.",
  'zh-Hant': "您好，您的抵達指南仍缺少在門口見面的時間、抵達方式以及住宿規則的確認。沒有這些資料，我們不知道何時迎接您。請打開指南並盡快補齊。",
  sv: "Hej, i ankomstguiden saknas fortfarande tiden då vi ses vid huset, hur ni kommer och bekräftelse av husreglerna. Utan det vet vi inte när vi ska vänta er. Öppna guiden och fyll i det så snart som möjligt.",
  es: "Hola, en la guía de llegada todavía nos falta la hora del encuentro en la casa, el modo de llegada y la confirmación de las normas. Sin ello no sabemos cuándo esperarles. Abran la guía y complétenlo lo antes posible, por favor.",
  fr: "Bonjour, dans votre guide d’arrivée, il nous manque encore l’heure de notre rendez-vous à la maison, votre mode d’arrivée ainsi que la confirmation du règlement. Sans cela, nous ne savons pas quand vous attendre. Merci d’ouvrir le guide et de le compléter au plus vite.",
  it: "Buongiorno, nella guida all’arrivo ci mancano ancora l’orario dell’incontro alla casa, il modo di arrivo e la conferma delle regole. Senza questi dati non sappiamo quando aspettarvi. Aprite la guida e completatela il prima possibile, per favore.",
  pt: "Olá, no vosso guia de chegada ainda faltam a hora do encontro na casa, a forma como vêm e a confirmação das regras da casa. Sem isto não sabemos quando vos esperar. Abram o guia e completem-no o mais depressa possível.",
  hu: "Jó napot, az érkezési útmutatóban még mindig hiányzik a találkozás ideje a háznál, az érkezés módja és a házirend elfogadása. Enélkül nem tudjuk, mikor várjuk Önöket. Kérjük, nyissák meg az útmutatót, és pótolják minél előbb.",
  da: "Hej, i jeres ankomstguide mangler stadig tidspunktet for mødet ved huset, hvordan I kommer, og bekræftelsen af husreglerne. Uden det ved vi ikke, hvornår vi skal vente jer. Åbn guiden og udfyld den så hurtigt som muligt.",
  fi: "Hyvää päivää, saapumisoppaasta puuttuu vielä tapaamisaika talolla, saapumistapa sekä sääntöjen vahvistus. Ilman niitä emme tiedä, milloin odottaa teitä. Avatkaa opas ja täydentäkää tiedot mahdollisimman pian.",
};

export const ZPRAVA_PRUVODCE_3_V6: Record<GuideLang, string> = {
  cs: "Dobrý den, dnes máte přijet a v průvodci stále chybí čas setkání u domu, způsob příjezdu a potvrzení pravidel. Bez těchto údajů vás dnes nemůžeme ubytovat ani vám předat apartmán. Pokud je nedoplníte, může to skončit jako nedojezd (no-show). Otevřete průvodce a doplňte je hned.",
  en: "Hello, you are arriving today and your guide is still missing the time we meet at the house, how you are coming and the confirmation of the house rules. Without these details we cannot accommodate you today or hand over the apartment. If they are not completed, this may end as a no-show. Open the guide and complete them right away.",
  de: "Guten Tag, Sie reisen heute an und in Ihrem Führer fehlen noch die Zeit unseres Treffens am Haus, die Art der Anreise und die Bestätigung der Hausregeln. Ohne diese Angaben können wir Sie heute weder unterbringen noch Ihnen das Apartment übergeben. Wenn Sie sie nicht ergänzen, kann das als Nichtanreise (No-Show) enden. Öffnen Sie den Führer und ergänzen Sie sie sofort.",
  pl: "Dzień dobry, dziś przyjeżdżacie, a w przewodniku wciąż brakuje godziny spotkania przy domu, sposobu przyjazdu oraz potwierdzenia regulaminu. Bez tych danych nie możemy Was dziś zakwaterować ani przekazać apartamentu. Jeśli ich nie uzupełnicie, może się to skończyć jako niestawienie się (no-show). Otwórzcie przewodnik i uzupełnijcie je od razu.",
  uk: "Добрий день, сьогодні ви приїжджаєте, а в путівнику досі бракує часу зустрічі біля будинку, способу приїзду і підтвердження правил. Без цих даних ми не можемо сьогодні вас поселити чи передати апартаменти. Якщо ви їх не доповните, це може закінчитися неприїздом (no-show). Відкрийте путівник і доповніть їх негайно.",
  'zh-Hant': "您好，您今天抵達，但指南中仍缺少在門口見面的時間、抵達方式以及住宿規則的確認。沒有這些資料，我們今天無法讓您入住，也無法交付公寓。若未補齊，可能會被視為未入住（no-show）。請立即打開指南並補齊。",
  sv: "Hej, ni kommer i dag och i guiden saknas fortfarande tiden då vi ses vid huset, hur ni kommer och bekräftelse av husreglerna. Utan dessa uppgifter kan vi inte ta emot er i dag eller lämna över lägenheten. Om de inte fylls i kan det sluta som utebliven ankomst (no-show). Öppna guiden och fyll i dem genast.",
  es: "Hola, llegan hoy y en la guía todavía falta la hora del encuentro en la casa, el modo de llegada y la confirmación de las normas. Sin estos datos no podemos alojarles hoy ni entregarles el apartamento. Si no los completan, esto puede acabar como no presentado (no-show). Abran la guía y complétenlos ahora mismo.",
  fr: "Bonjour, vous arrivez aujourd’hui et il manque encore dans votre guide l’heure de notre rendez-vous à la maison, votre mode d’arrivée ainsi que la confirmation du règlement. Sans ces informations, nous ne pouvons ni vous héberger aujourd’hui ni vous remettre l’appartement. S’ils ne sont pas complétés, cela peut se terminer en non-présentation (no-show). Ouvrez le guide et complétez-les tout de suite.",
  it: "Buongiorno, arrivate oggi e nella guida mancano ancora l’orario dell’incontro alla casa, il modo di arrivo e la conferma delle regole. Senza questi dati oggi non possiamo ospitarvi né consegnarvi l’appartamento. Se non li completate, potrebbe finire come mancata presentazione (no-show). Aprite la guida e completateli subito.",
  pt: "Olá, chegam hoje e no vosso guia ainda faltam a hora do encontro na casa, a forma como vêm e a confirmação das regras da casa. Sem estes dados não vos podemos alojar hoje nem entregar o apartamento. Se não estiverem completos, pode acabar numa não comparência. Abram o guia e completem-no já.",
  hu: "Jó napot, ma érkeznek, és az útmutatóban még mindig hiányzik a találkozás ideje a háznál, az érkezés módja és a házirend elfogadása. Ezek nélkül ma nem tudjuk Önöket elszállásolni, sem átadni az apartmant. Ha nem pótolják, ez meg nem jelenésként (no-show) végződhet. Nyissák meg az útmutatót, és pótolják azonnal.",
  da: "Hej, I kommer i dag, og i jeres guide mangler stadig tidspunktet for mødet ved huset, hvordan I kommer, og bekræftelsen af husreglerne. Uden disse oplysninger kan vi ikke tage imod jer i dag eller overdrage lejligheden. Hvis de ikke udfyldes, kan det ende som udeblivelse. Åbn guiden og udfyld dem med det samme.",
  fi: "Hyvää päivää, saavutte tänään, ja oppaasta puuttuu yhä tapaamisaika talolla, saapumistapa sekä sääntöjen vahvistus. Ilman näitä tietoja emme voi majoittaa teitä tänään emmekä luovuttaa asuntoa. Jos tietoja ei täydennetä, varaus voidaan katsoa saapumatta jääneeksi (no-show). Avatkaa opas ja täydentäkää tiedot heti.",
};

export const NEOTEVREL_V6: Record<GuideLang, string> = {
  cs: "Dobrý den, váš průvodce k příjezdu je připravený. Otevřete ho prosím, vyberte čas setkání u domu a způsob příjezdu a potvrďte pravidla. Najdete v něm cestu k nám i parkování. Děkujeme a těšíme se na setkání.",
  en: "Hello, your arrival guide is ready. Please open it, choose when we meet at the house and how you arrive, and confirm the rules. You will find the way to us and the parking there. Thank you, and we look forward to seeing you.",
  de: "Guten Tag, Ihr Anreiseleitfaden ist bereit. Bitte öffnen Sie ihn, wählen Sie die Zeit unseres Treffens am Haus und die Art der Anreise und bestätigen Sie die Regeln. Darin finden Sie den Weg zu uns und das Parken. Vielen Dank, wir freuen uns auf Sie.",
  pl: "Dzień dobry, Wasz przewodnik do przyjazdu jest gotowy. Otwórzcie go, proszę, wybierzcie godzinę spotkania przy domu i sposób przyjazdu i potwierdźcie zasady. Znajdziecie w nim drogę do nas i parking. Dziękujemy i do zobaczenia.",
  uk: "Добрий день, ваш путівник до приїзду готовий. Будь ласка, відкрийте його, виберіть час зустрічі біля будинку і спосіб приїзду та підтвердьте правила. У ньому ви знайдете дорогу до нас і паркування. Дякуємо і до зустрічі.",
  'zh-Hant': "您好，您的抵達指南已準備好。請打開指南，選擇在門口見面的時間和抵達方式，並確認規則。指南裡有前往我們這裡的路線和停車資訊。謝謝，期待與您見面。",
  sv: "Hej, er ankomstguide är klar. Öppna den, välj när vi ses vid huset och hur ni kommer, och bekräfta reglerna. Där hittar ni vägen till oss och parkeringen. Tack, vi ser fram emot att träffas.",
  es: "Hola, su guía de llegada está lista. Ábranla, por favor, elijan a qué hora nos vemos en la casa y cómo llegan, y confirmen las reglas. En ella encontrarán el camino hasta nosotros y el aparcamiento. Gracias, nos alegramos de verles.",
  fr: "Bonjour, votre guide d’arrivée est prêt. Ouvrez-le, choisissez l’heure du rendez-vous à la maison et le mode d’arrivée, et confirmez les règles. Vous y trouverez le chemin jusqu’à nous et le stationnement. Merci, nous nous réjouissons de vous voir.",
  it: "Buongiorno, la vostra guida all’arrivo è pronta. Apritela, scegliete l’orario dell’incontro alla casa e il modo di arrivo e confermate le regole. Vi trovate la strada per arrivare da noi e il parcheggio. Grazie, vi aspettiamo.",
  pt: "Olá, o vosso guia de chegada está pronto. Abram-no, escolham a hora do encontro na casa e a forma de chegada e confirmem as regras. Nele encontram o caminho até nós e o estacionamento. Obrigado, estamos à vossa espera.",
  hu: "Jó napot, elkészült az érkezési útmutatójuk. Kérjük, nyissák meg, válasszák ki a találkozás idejét a háznál és az érkezés módját, és erősítsék meg a szabályokat. Megtalálják benne az utat hozzánk és a parkolást. Köszönjük, várjuk Önöket.",
  da: "Hej, jeres ankomstguide er klar. Åbn den, vælg, hvornår vi mødes ved huset, og hvordan I kommer, og bekræft reglerne. I den finder I vejen til os og parkeringen. Tak, vi glæder os til at se jer.",
  fi: "Hyvää päivää, saapumisoppaanne on valmis. Avatkaa se, valitkaa tapaamisaika talolla ja saapumistapa ja vahvistakaa säännöt. Oppaasta löydätte reitin luoksemme ja pysäköinnin. Kiitos, nähdään pian.",
};

/** Prompt 94. Byt bez PINů: v první výzvě ke check-inu pryč PINy a brána. */
export const CHECKIN_1_BEZ_PINU: Record<GuideLang, { pin: { stare: string; nove: string }; brana: { stare: string; nove: string } }> = {
  cs: { pin: { stare: " Později v něm najdete také přístupové PINy.", nove: "" }, brana: { stare: "připravit, případně aktivovat parkovací bránu, a osobně", nove: "připravit a osobně" } },
  en: { pin: { stare: " Later you will also find the access PIN codes there.", nove: "" }, brana: { stare: "in time, activate the parking gate if needed, and welcome", nove: "in time and welcome" } },
  de: { pin: { stare: " Später finden Sie darin auch die Zugangs-PINs.", nove: "" }, brana: { stare: "vorbereiten, bei Bedarf die Parkschranke freischalten und Sie", nove: "vorbereiten und Sie" } },
  pl: { pin: { stare: " Później znajdziecie w nim także kody PIN.", nove: "" }, brana: { stare: "przygotować, w razie potrzeby uruchomić bramę parkingową i powitać", nove: "przygotować i powitać" } },
  uk: { pin: { stare: " Пізніше в ньому з’являться також PIN-коди доступу.", nove: "" }, brana: { stare: "підготувати, за потреби відкрити паркувальну браму й особисто", nove: "підготувати й особисто" } },
  'zh-Hant': { pin: { stare: "稍後也會在其中看到門禁 PIN 碼。", nove: "" }, brana: { stare: "準備一切，必要時啟用停車閘門，並親自", nove: "準備一切，並親自" } },
  sv: { pin: { stare: " Senare hittar ni där också PIN-koderna.", nove: "" }, brana: { stare: "i tid, vid behov aktivera parkeringsgrinden och välkomna", nove: "i tid och välkomna" } },
  es: { pin: { stare: " Más adelante encontrarán también los códigos PIN de acceso.", nove: "" }, brana: { stare: "a tiempo, activar si hace falta la barrera del aparcamiento y recibirles", nove: "a tiempo y recibirles" } },
  fr: { pin: { stare: " Plus tard, vous y trouverez aussi les codes PIN d’accès.", nove: "" }, brana: { stare: "à temps, activer au besoin la barrière du parking, et vous accueillir", nove: "à temps et vous accueillir" } },
  it: { pin: { stare: " Più avanti troverete anche i codici PIN di accesso.", nove: "" }, brana: { stare: "per tempo, attivare se serve il cancello del parcheggio e darvi", nove: "per tempo e darvi" } },
  pt: { pin: { stare: " Mais tarde também encontram aí os códigos PIN de acesso.", nove: "" }, brana: { stare: "a tempo, ativar se for preciso o portão do estacionamento e receber-vos", nove: "a tempo e receber-vos" } },
  hu: { pin: { stare: " Később ott találják a belépő PIN-kódokat is.", nove: "" }, brana: { stare: "felkészülhetünk, szükség esetén aktiválhatjuk a parkolókaput, és személyesen", nove: "felkészülhetünk, és személyesen" } },
  da: { pin: { stare: " Senere finder I også PIN-koderne til adgangen der.", nove: "" }, brana: { stare: "i god tid, aktivere parkeringsporten, hvis det er nødvendigt, og tage", nove: "i god tid og tage" } },
  fi: { pin: { stare: " Myöhemmin löydätte sieltä myös sisäänpääsyn PIN-koodit.", nove: "" }, brana: { stare: "ajoissa, tarvittaessa aktivoida pysäköintialueen portin ja ottaa", nove: "ajoissa ja ottaa" } },
};

/** Prompt 94. Byt bez PINů: 2. stupeň check-inu bez PINů. */
export const CHECKIN_2_BEZ_PINU: Record<GuideLang, { stare: string; nove: string }> = {
  cs: { stare: "průvodce s PINy", nove: "průvodce k příjezdu" },
  en: { stare: "the guide with the PIN codes", nove: "your arrival guide" },
  de: { stare: "den Führer mit den PINs", nove: "den Anreiseführer" },
  pl: { stare: "przewodnika z kodami PIN", nove: "przewodnika przyjazdu" },
  uk: { stare: "путівник із PIN-кодами", nove: "путівник до приїзду" },
  'zh-Hant': { stare: "含 PIN 碼的指南", nove: "抵達指南" },
  sv: { stare: "guiden med PIN-koderna", nove: "ankomstguiden" },
  es: { stare: "la guía con los códigos PIN", nove: "la guía de llegada" },
  fr: { stare: "le guide avec les codes PIN", nove: "le guide d’arrivée" },
  it: { stare: "la guida con i codici PIN", nove: "la guida all’arrivo" },
  pt: { stare: "o guia com os códigos PIN", nove: "o guia de chegada" },
  hu: { stare: "a PIN-kódos útmutatót", nove: "az érkezési útmutatót" },
  da: { stare: "guiden med PIN-koderne", nove: "ankomstguiden" },
  fi: { stare: "opasta PIN-koodeineen", nove: "saapumisopasta" },
};

/** Prompt 94. Byt bez PINů: poslední výzva check-inu bez zajištění parkování. */
export const NEDOJEZD_BEZ_PINU_PARKOVANI: Record<GuideLang, { stare: string; nove: string }> = {
  cs: { stare: ", a pokud přijedete autem, ani vám zajistit parkování.", nove: "." },
  en: { stare: " and, if you come by car, we cannot arrange parking either.", nove: "." },
  de: { stare: " und, wenn Sie mit dem Auto kommen, auch keinen Parkplatz sichern.", nove: "." },
  pl: { stare: ", a jeśli przyjedziecie autem, także zapewnić parkowania.", nove: "." },
  uk: { stare: ", а якщо ви приїдете автомобілем, то й забезпечити паркування.", nove: "." },
  'zh-Hant': { stare: "；若您開車前來，也無法安排停車。", nove: "。" },
  sv: { stare: " och, om ni kommer med bil, inte heller ordna parkering.", nove: "." },
  es: { stare: " y, si vienen en coche, tampoco garantizarles aparcamiento.", nove: "." },
  fr: { stare: " et, si vous venez en voiture, nous ne pouvons pas non plus vous garantir une place de parking.", nove: "." },
  it: { stare: " e, se arrivate in auto, nemmeno garantirvi il parcheggio.", nove: "." },
  pt: { stare: " e, se vierem de carro, também não podemos tratar do estacionamento.", nove: "." },
  hu: { stare: ", és ha autóval jönnek, parkolást sem tudunk biztosítani.", nove: "." },
  da: { stare: ", og hvis I kommer i bil, kan vi heller ikke ordne parkeringen.", nove: "." },
  fi: { stare: ", ja jos tulette autolla, emme voi järjestää pysäköintiä.", nove: "." },
};
