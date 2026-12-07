# Konektor firem (7. 12. 2026)

Je jen na větvi doporuceni. Není nasazený. Z tohoto kroku se nic nespouštělo online.

## Jak se přihlásit

Stejné heslo jako do přehledu. Patří majiteli a Nikol. Heslo se nikam nezapisuje.

Návrat po heslu smí jen na Clauda, přesně na `https://claude.ai/api/mcp/auth_callback` a `https://claude.com/api/mcp/auth_callback`. Jiná adresa heslo nepřijme. Ověření PKCE (S256) je povinné. Token konektoru je jiný než přihlášení do přehledu, platí 30 dní a do přehledu s ním nikdo nevstoupí. Cookie z přehledu zase konektor neotevře.

Po pěti špatných heslech z jedné adresy je pauza 15 minut. Úspěšné přihlášení napíše majiteli do Telegramu „Konektor přihlášen“. Ve Firmách je tlačítko Odhlásit konektor. Tím staré připojení přestane platit.

## Co zadat, až to půjde připojit

Zatím nic nezapínejte. Až bude veřejná adresa a vy řeknete, ve vlastním konektoru u Clauda se zadá:

- Adresa serveru: `https://club.vivienapartments.cz/api/mcp` (nebo adresa zkoušky, až bude mít vlastní databázi).
- Client ID: `vivien-konektor`. Tajný klíč nechat prázdný.
- Claude se umí zaregistrovat sám na `/api/mcp/oauth/register`. Když se na Client ID nezeptá, nic dalšího se nevyplňuje. Když se zeptá, je to `vivien-konektor`.

Pak se otevře naše heslo. Dokumentace Clauda k 7. 12. 2026 chce u claude.ai přesně tu návratovou adresu výše. Claude Code na počítači používá localhost. Ten pouštíme jen mimo ostrou produkci.

## Adresa

Kořen nástrojů je `/api/mcp`. Přihlášení je na `/api/mcp/oauth/authorize`, výměna kódu na `/api/mcp/oauth/token`, registrace klienta na `/api/mcp/oauth/register`. Popis je na `/.well-known/oauth-authorization-server` a `/.well-known/oauth-protected-resource`.

Na tomto počítači to je `http://localhost:3011/api/mcp`, ale Claude na claude.ai na localhost nedosáhne. Potřebuje veřejnou adresu.

## Nástroje

Přesně těchto osm. Nic dalšího, žádné mazání, žádní hosté, žádné rezervace.

1. firmy_hledat
2. firma_detail
3. hovor_zapsat
4. karta_zalozit (podruhé vrátí stejnou kartu)
5. balik_vyhod (třicet výhod, čísla jsou pevná)
6. email_navrh_ulozit
7. email_nahled
8. email_odeslat jen při přesném slově pošli, se souhlasem, s návrhem, u objednatele s kartou, a ne na adresu booking, airbnb ani expedia. Za den nejvýš 20.

Odeslání je za vypínačem KONEKTOR_ODESLAT. Výchozí je vypnuto. Vypnuté posílá jen na info@vivienapartments.cz a předmět začíná [TEST pro: …]. Výjimka je seznam ZKUSEBNI_ADRESY. Adresa z něj jde doopravdy i při vypnutém přepínači. Ostatní dál jen na info@. Zapnuté posílá firmě. Stejně se chová mail z přehledu i mail karty po potvrzení zájmu. Ikony v kruzích jsou obrázky na club.vivienapartments.cz, stejný zlatý vzhled.

Zkouška bude na ostré, jen se dvěma zkušebními firmami. Nezakládají se samy v kódu. Do tabulky se berou importem souboru zkusebni-firmy.json, tlačítkem Jiný soubor. Jsou bez hovoru a bez karty. Jejich dva e-maily jsou v ZKUSEBNI_ADRESY. Návod na samostatný projekt vivien-test už pro tuhle zkoušku neplatí.

## Návrh, jak to zkusit bez ostrých dat

Nejbezpečnější je tento počítač bez ostré databáze. Když v prostředí není adresa Upstash, záznamy zůstanou v souboru na disku. Na živé firmy se nesáhne. Claude na internetu se sem ale nedostane.

Veřejná zkouška potřebuje nasazení, které **nemá** stejnou databázi jako ostrá. Preview na Vercelu to samo nezaručí.

Ověřeno v kódu, ne voláním na Vercel. Preview i ostrá berou úložiště stejně. Když se do Preview zkopíruje ostrá adresa databáze, je to **ta samá databáze**. Rozdíl je jen v názvu klíče. Na Preview a na tomto počítači dostanou klíče firem a karet předponu `test:`. Ostré klíče ji nemají. Rezervace se z Preview zapisovat nesmí. Předpona tedy drží záznamy vedle sebe, ale při chybě je to pořád jeden účet. Komentář u veřejné adresy, že testovací data nejsou na ostré, mluví o odkazu stránky, ne o oddělené databázi.

Proto Preview se stejnou databází jako ostrá neberte jako bezpečnou zkoušku. Až budete chtít, ať to Claude zkusí z mobilu, nejdřív samostatná databáze (jiný účet Upstash, nebo počítač bez ní) a teprve potom veřejná adresa. Bez vašeho slova se to nespouští.

## Co zůstalo schválně

Texty a vzhled tří mailů v7 se neměnily. Verze 6 je pořád v přepínači. Ikony v kruzích zůstaly ve schváleném mailu. Obrázky místo nich by vzhled v náhledu změnily, proto se do tohoto kroku nedávaly. Až budete chtít, doplní se stejně vypadající obrázky pro Gmail a Outlook, bez změny textu.

Po potvrzení zájmu doporučitele se založí karta a složí se mail karty z výhod prvního mailu. Odkaz vede na club.vivienapartments.cz. Pošta se nevolá a zpráva do Telegramu se neposílá. Opakované potvrzení kartu znovu nezakládá. Neplatný odkaz řekne, že už neplatí, a ukáže telefon +420 604 692 573.
