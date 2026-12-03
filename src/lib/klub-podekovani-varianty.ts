/**
 * Osobní poděkování podle počtu dokončených pobytů.
 * 1. návštěva / 2. návštěva / 3+ pět variant (stabilní ke pobytu).
 */

import { t } from './i18n';
import type { KlubPobytRadek } from './klub-ukazka';
import type { GuideLang, LText } from './types';

export type PodekovaniVariantaId = '1' | '2' | 'd1' | 'd2' | 'd3' | 'd4' | 'd5';

const DALSÍ: PodekovaniVariantaId[] = ['d1', 'd2', 'd3', 'd4', 'd5'];

/** CS + EN + všechny jazyky průvodce (žádná anglická záloha u de/fi…). */
function L(cs: string, en: string, rest: Partial<Record<GuideLang, string>>): LText {
  return {
    cs,
    en,
    de: rest.de || en,
    pl: rest.pl || en,
    uk: rest.uk || en,
    'zh-Hant': rest['zh-Hant'] || en,
    sv: rest.sv || en,
    es: rest.es || en,
    hu: rest.hu || en,
    da: rest.da || en,
    fi: rest.fi || en,
    fr: rest.fr || en,
    it: rest.it || en,
    pt: rest.pt || en,
  };
}

export const podekovaniNadpis: Record<PodekovaniVariantaId, LText> = {
  '1': L('Děkujeme za návštěvu.', 'Thank you for your visit.', {
    de: 'Danke für Ihren Besuch.',
    pl: 'Dziękujemy za wizytę.',
    uk: 'Дякуємо за візит.',
    'zh-Hant': '感謝您的來訪。',
    es: 'Gracias por su visita.',
    fr: 'Merci pour votre visite.',
    it: 'Grazie per la visita.',
    pt: 'Obrigado pela visita.',
    sv: 'Tack för ert besök.',
    hu: 'Köszönjük a látogatást.',
    da: 'Tak for jeres besøg.',
    fi: 'Kiitos vierailustanne.',
  }),
  '2': L('Děkujeme, že jste se k nám vrátili.', 'Thank you for coming back to us.', {
    de: 'Danke, dass Sie wieder zu uns gekommen sind.',
    pl: 'Dziękujemy, że wróciliście do nas.',
    uk: 'Дякуємо, що повернулися до нас.',
    'zh-Hant': '感謝您再次光臨。',
    es: 'Gracias por volver a visitarnos.',
    fr: 'Merci d’être revenus nous voir.',
    it: 'Grazie per essere tornati da noi.',
    pt: 'Obrigado por terem voltado.',
    sv: 'Tack för att ni kom tillbaka till oss.',
    hu: 'Köszönjük, hogy visszatértek hozzánk.',
    da: 'Tak fordi I kom tilbage til os.',
    fi: 'Kiitos, että palasitte luoksemme.',
  }),
  d1: L('Zase někdy na viděnou.', 'See you again sometime.', {
    de: 'Auf ein baldiges Wiedersehen.',
    pl: 'Do zobaczenia kiedyś.',
    uk: 'До зустрічі колись знову.',
    'zh-Hant': '期待再次見面。',
    es: 'Hasta otra vez.',
    fr: 'À une prochaine fois.',
    it: 'A presto, speriamo.',
    pt: 'Até uma próxima.',
    sv: 'Vi ses igen någon gång.',
    hu: 'Találkozunk még egyszer.',
    da: 'Vi ses igen engang.',
    fi: 'Nähdään joskus taas.',
  }),
  d2: L('Děkujeme za další návštěvu.', 'Thank you for another visit.', {
    de: 'Danke für einen weiteren Besuch.',
    pl: 'Dziękujemy za kolejną wizytę.',
    uk: 'Дякуємо за наступний візит.',
    'zh-Hant': '感謝您再次來訪。',
    es: 'Gracias por otra visita.',
    fr: 'Merci pour une nouvelle visite.',
    it: 'Grazie per un’altra visita.',
    pt: 'Obrigado por mais uma visita.',
    sv: 'Tack för ännu ett besök.',
    hu: 'Köszönjük a következő látogatást.',
    da: 'Tak for endnu et besøg.',
    fi: 'Kiitos uudesta vierailusta.',
  }),
  d3: L('Těšíme se zase příště.', 'We look forward to seeing you again.', {
    de: 'Wir freuen uns auf das nächste Mal.',
    pl: 'Cieszymy się na następne spotkanie.',
    uk: 'Чекаємо знову наступного разу.',
    'zh-Hant': '期待下次再見。',
    es: 'Esperamos verle de nuevo.',
    fr: 'Au plaisir de vous revoir.',
    it: 'Non vediamo l’ora di rivedervi.',
    pt: 'Esperamos vê-los novamente.',
    sv: 'Vi ser fram emot att ses igen.',
    hu: 'Örömmel várjuk a következő alkalmat.',
    da: 'Vi glæder os til at se jer igen.',
    fi: 'Nähdään taas ensi kerralla.',
  }),
  d4: L('Ať se vám daří.', 'All the best.', {
    de: 'Alles Gute für Sie.',
    pl: 'Wszystkiego dobrego.',
    uk: 'Нехай вам щастить.',
    'zh-Hant': '祝您一切順利。',
    es: 'Que le vaya bien.',
    fr: 'Bonne continuation.',
    it: 'Tutto il meglio.',
    pt: 'Desejamos o melhor.',
    sv: 'Allt gott.',
    hu: 'Minden jót kívánunk.',
    da: 'Al det bedste.',
    fi: 'Kaikkea hyvää.',
  }),
  d5: L('U nás jste vždy vítáni.', 'You are always welcome here.', {
    de: 'Bei uns sind Sie immer willkommen.',
    pl: 'U nas zawsze jesteście mile widziani.',
    uk: 'У нас вам завжди раді.',
    'zh-Hant': '我們隨時歡迎您。',
    es: 'Siempre es bienvenido aquí.',
    fr: 'Vous êtes toujours les bienvenus chez nous.',
    it: 'Siete sempre i benvenuti da noi.',
    pt: 'São sempre bem-vindos connosco.',
    sv: 'Ni är alltid välkomna hos oss.',
    hu: 'Nálunk mindig szívesen látjuk.',
    da: 'I er altid velkomne hos os.',
    fi: 'Olette aina tervetulleita luoksemme.',
  }),
};

export const podekovaniDopis: Record<PodekovaniVariantaId, LText> = {
  '1': L(
    'Byli jsme rádi, že jsme vás mohli poznat a přivítat u nás. Doufáme, že vám pobyt udělal radost a že se někdy znovu uvidíme.',
    'We were glad to meet you and welcome you. We hope you enjoyed your stay and that we will see each other again someday.',
    {
      de: 'Wir haben uns sehr gefreut, Sie bei uns begrüßen zu dürfen. Wir hoffen, dass Ihnen der Aufenthalt gefallen hat und wir uns bald wiedersehen.',
      pl: 'Cieszyliśmy się, że mogliśmy Was poznać i przyjąć u nas. Mamy nadzieję, że pobyt sprawił Wam radość i że kiedyś znów się zobaczymy.',
      uk: 'Ми були раді познайомитися з вами і зустріти вас у нас. Сподіваємося, що перебування принесло радість і що колись знову побачимося.',
      'zh-Hant': '很高興認識您並歡迎您到來。希望這次住宿讓您愉快，也期待將來再相見。',
      es: 'Nos alegró conocerle y recibirle. Esperamos que la estancia le haya gustado y que nos volvamos a ver algún día.',
      fr: 'Nous avons été heureux de faire votre connaissance et de vous accueillir. Nous espérons que le séjour vous a plu et que nous nous reverrons un jour.',
      it: 'Siamo stati felici di conoscervi e di accogliervi. Speriamo che il soggiorno vi abbia fatto piacere e che ci rivediamo un giorno.',
      pt: 'Ficámos contentes por vos conhecer e receber. Esperamos que a estadia vos tenha agradado e que nos voltemos a ver um dia.',
      sv: 'Vi var glada att få träffa er och välkomna er. Vi hoppas att vistelsen gjorde er glada och att vi ses igen någon gång.',
      hu: 'Örültünk, hogy megismerhettük és fogadhattuk Önöket. Reméljük, hogy a tartózkodás örömet szerzett, és egyszer újra találkozunk.',
      da: 'Vi var glade for at møde jer og byde jer velkommen. Vi håber, at opholdet glædede jer, og at vi ses igen engang.',
      fi: 'Olimme iloisia, että saimme tutustua teihin ja toivottaa teidät tervetulleiksi. Toivomme, että majoitus tuotti iloa ja että tapaamme joskus uudelleen.',
    },
  ),
  '2': L(
    'Moc nás těší, že jste si pro svůj pobyt znovu vybrali VIVIEN. Doufáme, že jste se u nás i tentokrát cítili dobře. Budeme se těšit na další setkání.',
    'We are really glad you chose VIVIEN again. We hope you felt at home this time too. We look forward to seeing you again.',
    {
      de: 'Es freut uns sehr, dass Sie für Ihren Aufenthalt wieder VIVIEN gewählt haben. Wir hoffen, dass Sie sich auch diesmal bei uns wohlgefühlt haben. Wir freuen uns auf das nächste Treffen.',
      pl: 'Bardzo cieszy nas, że znowu wybraliście VIVIEN. Mamy nadzieję, że i tym razem czuliście się u nas dobrze. Będziemy się cieszyć na kolejne spotkanie.',
      uk: 'Нам дуже приємно, що ви знову обрали VIVIEN. Сподіваємося, що й цього разу вам було добре в нас. Чекаємо на наступну зустріч.',
      'zh-Hant': '很高興您再次選擇 VIVIEN。希望這次您也住得愉快。期待再次相見。',
      es: 'Nos alegra mucho que haya elegido VIVIEN otra vez. Esperamos que se haya sentido bien también esta vez. Nos veremos en la próxima visita.',
      fr: 'Nous sommes très heureux que vous ayez choisi VIVIEN à nouveau. Nous espérons que vous vous êtes bien sentis chez nous cette fois aussi. Au plaisir de vous revoir.',
      it: 'Siamo molto contenti che abbiate scelto di nuovo VIVIEN. Speriamo che anche questa volta vi siate sentiti a vostro agio. Non vediamo l’ora di rivedervi.',
      pt: 'Ficámos muito contentes por terem escolhido novamente a VIVIEN. Esperamos que se tenham sentido bem também desta vez. Esperamos o próximo encontro.',
      sv: 'Vi är verkligen glada att ni valde VIVIEN igen. Vi hoppas att ni kände er hemma även den här gången. Vi ser fram emot nästa möte.',
      hu: 'Nagyon örülünk, hogy ismét a VIVIEN-t választották. Reméljük, hogy ezúttal is jól érezték magukat nálunk. Örömmel várjuk a következő találkozást.',
      da: 'Vi er meget glade for, at I valgte VIVIEN igen. Vi håber, at I også denne gang følte jer godt tilpas hos os. Vi glæder os til det næste møde.',
      fi: 'Olemme hyvin iloisia, että valitsitte VIVIENin uudelleen. Toivomme, että tunsitte olonne kotoisaksi myös tällä kerralla. Odotamme seuraavaa tapaamista.',
    },
  ),
  d1: L(
    'Bylo příjemné vás u nás opět přivítat. Přejeme šťastnou cestu a budeme se těšit příště.',
    'It was a pleasure to welcome you again. Safe travels, and we look forward to next time.',
    {
      de: 'Es war uns eine Freude, Sie wieder bei uns willkommen zu heißen. Wir wünschen eine gute Reise und freuen uns auf das nächste Mal.',
      pl: 'Miło było znów Was u nas przyjąć. Życzymy szczęśliwej drogi i cieszymy się na następnym razem.',
      uk: 'Було приємно знову зустріти вас у нас. Бажаємо щасливої дороги і чекаємо наступного разу.',
      'zh-Hant': '很高興再次歡迎您。祝旅途順利，期待下次再見。',
      es: 'Fue un placer recibirle de nuevo. Le deseamos buen viaje y nos veremos la próxima vez.',
      fr: 'Ce fut un plaisir de vous accueillir à nouveau. Bon voyage, et à la prochaine.',
      it: 'È stato un piacere accogliervi di nuovo. Buon viaggio, e a presto.',
      pt: 'Foi um prazer recebê-los novamente. Boa viagem, e até à próxima.',
      sv: 'Det var trevligt att välkomna er igen. Vi önskar er en bra resa och ser fram emot nästa gång.',
      hu: 'Öröm volt újra fogadni Önöket. Kellemes utat kívánunk, és várjuk a következő alkalmat.',
      da: 'Det var en fornøjelse at byde jer velkommen igen. Vi ønsker god rejse og glæder os til næste gang.',
      fi: 'Oli mukava toivottaa teidät taas tervetulleiksi. Toivotamme hyvää matkaa ja odotamme ensi kertaa.',
    },
  ),
  d2: L(
    'Doufáme, že vám u nás bylo i tentokrát příjemně. Ať se vám daří a brzy zase na viděnou.',
    'We hope you had a pleasant stay again. All the best, and see you soon.',
    {
      de: 'Wir hoffen, dass es Ihnen auch diesmal bei uns angenehm war. Alles Gute, und bis bald wieder.',
      pl: 'Mamy nadzieję, że i tym razem było Wam u nas przyjemnie. Wszystkiego dobrego i do szybkiego zobaczenia.',
      uk: 'Сподіваємося, що й цього разу вам у нас було приємно. Нехай вам щастить, і скоро знову до зустрічі.',
      'zh-Hant': '希望這次您也住得舒適。祝一切順利，期待很快再見。',
      es: 'Esperamos que también esta vez se haya sentido a gusto. Que le vaya bien, y hasta pronto.',
      fr: 'Nous espérons que vous avez passé un agréable séjour encore une fois. Bonne continuation, et à bientôt.',
      it: 'Speriamo che anche questa volta abbiate passato un soggiorno piacevole. Tutto il meglio, e a presto.',
      pt: 'Esperamos que também desta vez se tenham sentido bem. Desejamos o melhor, e até breve.',
      sv: 'Vi hoppas att det var trevligt hos oss även den här gången. Allt gott, och vi ses snart igen.',
      hu: 'Reméljük, hogy ezúttal is kellemesen érezték magukat nálunk. Minden jót, és hamarosan újra találkozunk.',
      da: 'Vi håber, at I også denne gang havde det rart hos os. Al det bedste, og vi ses snart igen.',
      fi: 'Toivomme, että teillä oli mukavaa luonamme myös tällä kerralla. Kaikkea hyvää, ja nähdään pian taas.',
    },
  ),
  d3: L(
    'Jsme rádi, že se k nám vracíte. Přejeme vám hezké dny a budeme se těšit na další setkání.',
    'We are glad you keep coming back. We wish you pleasant days and look forward to the next meeting.',
    {
      de: 'Wir freuen uns, dass Sie zu uns zurückkommen. Wir wünschen Ihnen schöne Tage und freuen uns auf das nächste Treffen.',
      pl: 'Cieszymy się, że do nas wracacie. Życzymy miłych dni i cieszymy się na kolejne spotkanie.',
      uk: 'Ми раді, що ви до нас повертаєтеся. Бажаємо гарних днів і чекаємо на наступну зустріч.',
      'zh-Hant': '很高興您一再光臨。祝您日子愉快，期待再次相見。',
      es: 'Nos alegra que vuelva a visitarnos. Le deseamos días agradables y nos veremos en la próxima visita.',
      fr: 'Nous sommes heureux de vous revoir. Nous vous souhaitons de beaux jours et au plaisir de la prochaine rencontre.',
      it: 'Siamo contenti che torniate da noi. Vi auguriamo belle giornate e non vediamo l’ora del prossimo incontro.',
      pt: 'Ficamos contentes por voltarem. Desejamos dias agradáveis e esperamos o próximo encontro.',
      sv: 'Vi är glada att ni kommer tillbaka till oss. Vi önskar er trevliga dagar och ser fram emot nästa möte.',
      hu: 'Örülünk, hogy visszatérnek hozzánk. Kellemes napokat kívánunk, és várjuk a következő találkozást.',
      da: 'Vi er glade for, at I kommer tilbage til os. Vi ønsker jer gode dage og glæder os til det næste møde.',
      fi: 'Olemme iloisia, että palaatte luoksemme. Toivotamme mukavia päiviä ja odotamme seuraavaa tapaamista.',
    },
  ),
  d4: L(
    'Doufáme, že jste si u nás opět dobře odpočinuli. Budeme rádi, když se naše cesty zase brzy potkají.',
    'We hope you rested well with us again. We would be glad if our paths cross again soon.',
    {
      de: 'Wir hoffen, dass Sie sich bei uns wieder gut erholt haben. Wir freuen uns, wenn sich unsere Wege bald wieder kreuzen.',
      pl: 'Mamy nadzieję, że znów dobrze odpoczęliście u nas. Będziemy się cieszyć, gdy nasze drogi znów się wkrótce zetkną.',
      uk: 'Сподіваємося, що ви знову добре відпочили в нас. Будемо раді, коли наші шляхи знову скоро зустрінуться.',
      'zh-Hant': '希望您這次也在我們這裡好好休息。期待很快再相遇。',
      es: 'Esperamos que haya descansado bien de nuevo. Nos alegrará que nuestros caminos se crucen pronto otra vez.',
      fr: 'Nous espérons que vous vous êtes bien reposés chez nous encore une fois. Nous serons heureux si nos chemins se croisent bientôt à nouveau.',
      it: 'Speriamo che abbiate riposato bene da noi ancora una volta. Saremo lieti se i nostri percorsi si incroceranno di nuovo presto.',
      pt: 'Esperamos que tenham descansado bem connosco outra vez. Ficaremos contentes se os nossos caminhos se cruzarem em breve.',
      sv: 'Vi hoppas att ni vilade er väl hos oss igen. Vi blir glada om våra vägar korsas snart igen.',
      hu: 'Reméljük, hogy újra jól kipihenték magukat nálunk. Örülünk, ha útjaink hamarosan újra találkoznak.',
      da: 'Vi håber, at I igen fik hvilet jer godt hos os. Vi bliver glade, hvis vores veje snart krydses igen.',
      fi: 'Toivomme, että lepäsitte luonamme taas hyvin. Olemme iloisia, jos tiemme kohtaavat pian uudelleen.',
    },
  ),
  d5: L(
    'Doufáme, že jste se u nás i tentokrát cítili dobře. Děkujeme za vaši přízeň a těšíme se zase někdy na viděnou.',
    'We hope you felt at home again. Thank you for your loyalty, and see you again sometime.',
    {
      de: 'Wir hoffen, dass Sie sich auch diesmal bei uns wohlgefühlt haben. Danke für Ihre Treue, und auf ein Wiedersehen irgendwann.',
      pl: 'Mamy nadzieję, że i tym razem czuliście się u nas dobrze. Dziękujemy za Waszą życzliwość i do zobaczenia kiedyś.',
      uk: 'Сподіваємося, що й цього разу вам було добре в нас. Дякуємо за вашу прихильність і до зустрічі колись знову.',
      'zh-Hant': '希望這次您也住得自在。感謝您的支持，期待將來再見。',
      es: 'Esperamos que se haya sentido bien también esta vez. Gracias por su confianza, y hasta otra vez.',
      fr: 'Nous espérons que vous vous êtes bien sentis chez nous cette fois aussi. Merci pour votre fidélité, et à une prochaine fois.',
      it: 'Speriamo che anche questa volta vi siate sentiti a vostro agio. Grazie per la vostra fiducia, e a presto un giorno.',
      pt: 'Esperamos que se tenham sentido bem também desta vez. Obrigado pela vossa preferência, e até uma próxima.',
      sv: 'Vi hoppas att ni kände er hemma även den här gången. Tack för er trohet, och vi ses igen någon gång.',
      hu: 'Reméljük, hogy ezúttal is jól érezték magukat nálunk. Köszönjük a hűségüket, és találkozunk még egyszer.',
      da: 'Vi håber, at I også denne gang følte jer godt tilpas hos os. Tak for jeres trofasthed, og vi ses igen engang.',
      fi: 'Toivomme, että tunsitte olonne kotoisaksi myös tällä kerralla. Kiitos uskollisuudestanne, ja nähdään joskus taas.',
    },
  ),
};

/** Dokončené pobyty: započtené (ne čeká, ne storno). */
export function pocetDokoncenePobyty(pobyty: KlubPobytRadek[] | null | undefined): number {
  if (!pobyty?.length) return 0;
  return pobyty.filter((p) => p.barva === 'zapocteno' || p.barva === 'probiha').length;
}

/** Klíč posledního dokončeného pobytu (pro stabilní uložení varianty). */
export function klicPoslednihoDokonceneho(pobyty: KlubPobytRadek[] | null | undefined): string {
  if (!pobyty?.length) return '';
  const hotove = pobyty.filter((p) => p.barva === 'zapocteno' || p.barva === 'probiha');
  const radek = hotove[0] || pobyty[0];
  return `${radek?.nadpis || ''}|${radek?.podnadpis || ''}`;
}

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Výběr id varianty.
 * 1 → první, 2 → druhá, 3+ → d1–d5 (seed), ne stejná jako předchozí.
 */
export function vyberPodekovaniId(opts: {
  pocetDokoncene: number;
  seed: string;
  predchoziId?: PodekovaniVariantaId | null;
}): PodekovaniVariantaId {
  const n = Math.max(0, Math.floor(opts.pocetDokoncene || 0));
  if (n <= 1) return '1';
  if (n === 2) return '2';
  let idx = hashSeed(opts.seed || 'x') % DALSÍ.length;
  const pred = opts.predchoziId;
  if (pred && DALSÍ[idx] === pred) {
    idx = (idx + 1) % DALSÍ.length;
  }
  return DALSÍ[idx];
}

/** Query `?podekovani=1|2|d1…d5` pro náhled. */
export function parsePodekovaniQuery(raw: string | null | undefined): PodekovaniVariantaId | null {
  const v = (raw || '').trim().toLowerCase();
  if (v === '1' || v === 'prvni' || v === 'first') return '1';
  if (v === '2' || v === 'druha' || v === 'second') return '2';
  if (v === 'd1' || v === '3' || v === 'v1') return 'd1';
  if (v === 'd2' || v === '4' || v === 'v2') return 'd2';
  if (v === 'd3' || v === '5' || v === 'v3') return 'd3';
  if (v === 'd4' || v === '6' || v === 'v4') return 'd4';
  if (v === 'd5' || v === '7' || v === 'v5') return 'd5';
  return null;
}

export function textyPodekovaniVarianty(
  id: PodekovaniVariantaId,
  lang: GuideLang,
): { nadpis: string; dopis: string } {
  return {
    nadpis: t(podekovaniNadpis[id], lang),
    dopis: t(podekovaniDopis[id], lang),
  };
}
