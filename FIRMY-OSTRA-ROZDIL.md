# Firmy na větvi firmy-ostra

Větev vznikla z aktuálního masteru `9200f53`. Přinesla stav firem po `90bf9bb`. Kredit (`645e965`, `3de4dfd`, `5a78e00`, `970b10a`), útrata po odjezdu (`6092d0e`) a ostatní commity z větve doporuceni se sem znovu nedávaly. Master už kredit a útratu má pod jinými hashi. Ty tu zůstaly, protože větev z masteru vychází.

Zkušební firmy se při otevření tabulky nezakládají. Funkce z `418e074` tu není. Jsou jen v souboru `zkusebni-firmy.json` a do tabulky se berou importem.

## Společné soubory, a proč

- `src/lib/klub-klic.ts` Předpony `firma:` a `firma-seznam`. Bez nich by zkouška na Preview nebo na tomto počítači psala firemní záznamy do ostrých klíčů.
- `src/lib/klient-karta.ts` Jen smazání jedné karty. Když by odkaz karty obsahoval číslo firmy, založení se vrátí zpět. Zakládání karty už na masteru je, z kreditu se nic dalšího nebralo.
- `src/lib/doporucitel-karta.ts` Předvyplnění pozvánky z řádku firmy. Bez toho tabulka pozvánku neuloží.
- `src/app/api/doporucitel/pozvanka/route.ts` Formulář dostane předvyplnění. Když poznámka začíná `firma:`, řádek firmy se označí, že člověk údaje poslal a čeká se na schválení.
- `src/app/doporucitel/pozvanka/page.tsx` Formulář se vyplní z pozvánky a z adresy. Bez toho by doporučitel viděl prázdný formulář.
- `src/app/poptavka/page.tsx` Kód z odkazu firmy, který není ve starém seznamu, se dohledá v tabulce. Bez toho se poptávka otevře jako obecná.
- `src/lib/recenze-odkaz.ts` Odkaz na web a řádek s ním. Maily firem ho používají. Tlačítko recenzí se neměnilo, ať se nehnou maily hostům.
- `src/app/prehled/prehled.scss` Jen vzhled obrazovky Firmy. Stránka ten soubor načítá.
- `package.json` a `package-lock.json` Knihovna konektoru pro Clauda.

## Soubory jen pro Firmy, celé

- `KONEKTOR-STAV.md`
- `zkusebni-firmy.json`
- `scripts/ikony-kruhu-png.ts`
- `va-logo-vtisk-maska.png`
- `src/lib/karta-obrazek.ts` obrázek karty v mailu
- `src/app/api/email/karta/route.ts` adresa toho obrázku
- `src/app/api/prehled/firmy/route.ts`
- `src/app/prehled/firmy/FirmyClient.tsx`
- `src/app/prehled/firmy/page.tsx`
- `src/app/zkouska/email-firma/route.ts` na ostré jen po přihlášení do přehledu, jinak 404. Lokálně a na Preview zůstává otevřený
- `src/app/zkouska/email-firma/route.test.ts`
- `src/lib/firmy.ts`
- `src/lib/firmy.test.ts`
- `src/lib/firmy-email.ts`
- `src/lib/firmy-email-v7.ts`
- `src/lib/firmy-email-v7.test.ts`
- `src/lib/firmy-email-navrh.ts`
- `src/lib/firmy-vyhody.ts`
- `src/lib/firmy-ikony.ts`
- `src/lib/firmy-konektor.ts`
- `src/lib/firmy-konektor.test.ts`
- `src/lib/konektor-auth.ts`
- `src/lib/konektor-auth.test.ts`
- `src/app/api/mcp/route.ts`
- `src/app/api/mcp/oauth/authorize/route.ts`
- `src/app/api/mcp/oauth/register/route.ts`
- `src/app/api/mcp/oauth/token/route.ts`
- `src/app/.well-known/oauth-authorization-server/route.ts`
- `src/app/.well-known/oauth-protected-resource/route.ts`
- `src/app/.well-known/oauth-protected-resource/api/mcp/route.ts`
- `public/email/ikony/09995d1c2c02.png`
- `public/email/ikony/0f17ef8fdceb.png`
- `public/email/ikony/1347eb1e2ea6.png`
- `public/email/ikony/16f76f7e54e7.png`
- `public/email/ikony/2755d8ebc305.png`
- `public/email/ikony/2f5bb0f2c0d9.png`
- `public/email/ikony/2feae192d85a.png`
- `public/email/ikony/403608b05698.png`
- `public/email/ikony/41696f4e1f65.png`
- `public/email/ikony/58fe0638471e.png`
- `public/email/ikony/6045f09ae332.png`
- `public/email/ikony/6123238cb3a3.png`
- `public/email/ikony/62f2228d7154.png`
- `public/email/ikony/637092d0ac13.png`
- `public/email/ikony/65c8e0bfb502.png`
- `public/email/ikony/6abd16ce81a2.png`
- `public/email/ikony/6cc108c33f9b.png`
- `public/email/ikony/7098f9c4bd01.png`
- `public/email/ikony/7c9d6f7a3389.png`
- `public/email/ikony/85da1ab02c4e.png`
- `public/email/ikony/9231046afe34.png`
- `public/email/ikony/a5f9b1f348b7.png`
- `public/email/ikony/b6e7f99e86cb.png`
- `public/email/ikony/bcf490eb6ab2.png`
- `public/email/ikony/c09e6faa6316.png`
- `public/email/ikony/c452cbc89bc2.png`
- `public/email/ikony/ccfefa0fa93b.png`
- `public/email/ikony/d62471e9242a.png`
- `public/email/ikony/d748783688b6.png`
- `public/email/ikony/db9318296ea0.png`
- `public/email/ikony/e50769226792.png`
- `public/email/ikony/e8343b7a4ef7.png`
- `public/email/ikony/e884ccaf9523.png`
- `FIRMY-OSTRA-ROZDIL.md`

## Co se záměrně nebralo

Text pozvánky v přehledu doporučitelů, maily poptávky hostovi a starý mail po schválení doporučitele. Firmy posílají vlastní maily. Návod na samostatný projekt vivien-test taky ne.
