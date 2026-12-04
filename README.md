# Web Žákovského parlamentu SPŠE a VOŠ Pardubice

Statický web (HTML, CSS, JavaScript) bez sestavování a bez externích knihoven. Je určený pro GitHub Pages a pro libovolnou podsložku na školním serveru. Otestován byl přes místní webový server; otevření dvojklikem na `index.html` ověřené není.

## 1. Informační architektura

| Menu | Sekce na `index.html` |
|---|---|
| (úvod) | Představení, Nejbližší zasedání, 3 akční tlačítka, stanovy; Jak funguje podnět; Co se podařilo |
| Aktuality | Články s filtrem a shrnutími „Co jsme řešili / Co nás čeká“ |
| Kalendář | Měsíční zobrazení, seznam, detail události |
| Krajská setkání | Připravované a proběhlé akce, role Pardubického kraje |
| Dokumenty | Základní dokumenty a archiv zápisů po školních letech |
| O nás | Vedení, kdy se na nás obrátit, zapojení nečlenů |
| Mám nápad | Formulář a oddělený blok krizové pomoci |

Podstránky: `admin.html` (správa), `pristupnost.html` (přístupnost, GDPR), `plakat.html` (QR na nástěnku).

## 2. Řešení administrace a proč je bezpečné

Zvolena je **Supabase** (přihlášení, PostgreSQL, úložiště souborů).

- GitHub Pages umí jen posílat soubory, proto o oprávnění **nerozhoduje web, ale databáze** (Row Level Security v `supabase/schema.sql`). Kdo si upraví JavaScript v prohlížeči, stejně nic nezapíše.
- V kódu není žádné heslo ani tajný klíč. Klíč `anon` / `publishable` je určený ke zveřejnění.
- Zapisovat smí jen potvrzené účty `svoboda@spse.cz` a `kopack.li24@zaci.spse.cz`.
- Podněty může kdokoli odeslat, ale číst je smějí jen tito dva.
- Obsah se na stránku vkládá jako text (ne HTML), odkazy se kontrolují a stránky mají Content-Security-Policy.
- Při přesunu na spse.cz zůstává databáze stejná, stěhují se jen soubory.

Dokud databáze není zapojená, web běží z `data/obsah.js`. Formulář podnětů v té době **nic neodesílá** a říká to uživateli.

## 3. Struktura

```
index.html  admin.html  pristupnost.html  plakat.html
assets/  logo.svg  logo-white.svg  css/  js/  fonts/  img/
data/obsah.js          výchozí a záložní obsah
docs/stanovy-zp.pdf    stanovy
docs/zapisy/           PDF zápisy nahrávané ručně
supabase/schema.sql    databáze a bezpečnostní pravidla
```

`assets/logo.svg` vychází z oficiálního primárního loga; nápis je převedený na křivky z písma IBM Plex Sans, aby vypadal stejně na každém zařízení. Písmo je přibalené (licence OFL v `assets/fonts/OFL.txt`).

## 4. Nasazení na GitHub Pages (fáze 1)

1. Na github.com založ repozitář (např. `zakovsky-parlament`). Pro bezplatné Pages musí být veřejný.
2. *Add file → Upload files*: přetáhni **obsah** této složky (tak, aby `index.html` byl v kořeni) a potvrď *Commit changes*.
3. *Settings → Pages → Source: Deploy from a branch → `main`, `/ (root)` → Save*.
4. Za chvíli web běží na `https://UCET.github.io/zakovsky-parlament/`.

Na účtu zapni dvoufázové ověření. Repozitář ideálně patří škole (organizaci), ne jednomu studentovi.

## 5. Zapnutí ostrého přihlášení (asi 10 minut)

1. Na supabase.com založ projekt, region v EU. Podmínky služby a zpracování údajů nejdřív proberte se školou.
2. *SQL Editor* → vlož celý `supabase/schema.sql` → *Run*. Výsledkem jsou dva e-maily.
3. *Authentication → Sign In / Providers*: **vypni „Allow new users to sign up“**. Nech zapnuté potvrzování e-mailu.
4. *Authentication → Users → Add user → Create new user*: vytvoř `svoboda@spse.cz` a `kopack.li24@zaci.spse.cz`, zaškrtni *Auto Confirm User*. Nastav zatím dočasné heslo a předej ho osobně nebo přes Teams, ne e-mailem. **Každý si po prvním přihlášení změní heslo tlačítkem „Změnit heslo“ v administraci**, takže ho pak nezná nikdo jiný. Hesla nikdy nepiš do repozitáře.
5. *Project Settings → API Keys*: zkopíruj **Publishable key** (`sb_publishable_…`) do `assets/js/config.js`. Adresa projektu je `https://<Project ID>.supabase.co`, Project ID najdeš na stránce *General*. Soubor pak nahraj na GitHub. **Nikdy sem nedávej Secret key (`sb_secret_…`) ani `service_role`** – ty obcházejí všechna bezpečnostní pravidla a repozitář je veřejný.
6. Otevři `admin.html`, přihlas se a klikni **Nahrát výchozí obsah do databáze**. Ukázkové záznamy pak uprav nebo smaž.

Používáte-li vlastní doménu pro Supabase, doplň ji do `connect-src` v `index.html` a `admin.html`.

### Kontrola zabezpečení (udělej po zapnutí)

- V anonymním okně pošli podnět z webu. Musí se objevit v administraci v *Doručené podněty*.
- Nepřihlášený uživatel nesmí podněty číst. Otevři v prohlížeči `https://PROJEKT.supabase.co/rest/v1/podnety?apikey=VEREJNY_KLIC` – musí přijít chyba oprávnění.
- Totéž zkus se seznamem administrátorů `…/rest/v1/admins?apikey=VEREJNY_KLIC` – také musí odmítnout.
- Přihlášení jiným e-mailem nesmí jít.

### Na co si dát pozor

- Bezplatný projekt Supabase se po zhruba týdnu bez provozu **pozastaví** (hrozí o prázdninách). Obnovíš ho tlačítkem v dashboardu. Web mezitím ukazuje záložní obsah, formulář nefunguje. Aktuální podmínky tarifu si ověř.
- O prázdninách a jednou za pololetí klikni v administraci na **Stáhnout zálohu** a soubor nahraj do `data/obsah.js`. Záloha neobsahuje podněty, skryté záznamy ani samotné nahrané soubory.
- Formulář přijme nejvýše 30 podnětů za 10 minut **dohromady za celý web**. Chrání to databázi před zahlcením, ale znamená to, že někdo může formulář na deset minut zablokovat ostatním. Chystáte-li anketu pro celou školu, limit v `schema.sql` (funkce `limit_podnetu`) dočasně zvyšte.
- Podněty mažte průběžně. Jinak při zahlcení narůstá databáze a bezplatný tarif má omezenou velikost.
- Smazáním záznamu se nahraný soubor nesmaže; odstraň ho v *Storage → soubory*.
- Zapomenuté heslo: koordinátor nastaví nové v *Authentication → Users* a jeho majitel si ho pak v administraci hned změní. Web vlastní stránku pro obnovu hesla nemá.
- Nahrané soubory jsou veřejné. Nenahrávej zápisy s citlivými údaji.

## 6. Správa obsahu

| Chci | Postup |
|---|---|
| Přidat aktualitu s odkazem | admin → Aktuality → Přidat; vyplň „Odkaz“ a „Text odkazu“ |
| Naplánovat schůzi | admin → Kalendář → typ **Schůze ŽP**; nejbližší se sama ukáže na úvodu |
| Nahrát PDF zápis | admin → Zápisy a dokumenty → Přidat → druh *Zápis*, datum, vybrat PDF, počkat na nahrání, Uložit |
| Krajské setkání / výsledek | příslušná záložka; událost do kalendáře přidej zvlášť |
| Vyměnit stanovy | přepiš `docs/stanovy-zp.pdf` na GitHubu (stejný název) a uprav shrnutí v `index.html` |
| Schránka důvěry | doplň `schrankaDuveryUrl` v `config.js` |
| Změnit si heslo | admin → **Změnit heslo** (nejméně 10 znaků) |

Doporučený název zápisu: `Zápis č. 3 ze schůze ŽP – 16. 12. 2026`.

**Bez databáze:** úpravy v `admin.html` zůstávají jen v tvém prohlížeči. Stáhni `obsah.js` a nahraj ho na GitHub do `data/`. Zveřejnit tak může jen ten, kdo má práva k repozitáři.

## 7. Předání dalším generacím

Každý rok (nejpozději s volbou nového předsedy):

1. **Nový administrátor:** v SQL Editoru
   ```sql
   insert into public.admins (email) values ('novy.email@zaci.spse.cz');
   ```
   a v *Authentication → Users* mu vytvoř účet. E-mail piš malými písmeny.
2. **Odebrání:**
   ```sql
   delete from public.admins where email = 'stary.email@zaci.spse.cz';
   ```
   a smaž účet v *Users*.
3. Uprav vedení v administraci, kontakty v `config.js` a v `index.html` / `pristupnost.html` (vyhledej starý e-mail), seznam v `schema.sql`.
4. Zkontroluj přístupy ke GitHubu a Supabase. Koordinátor musí být vždy vlastníkem obou.

## 8. Přesun na www.spse.cz (fáze 2)

1. Zkopíruj celou složku na školní server, např. do `www.spse.cz/zakovsky-parlament/`. Všechny cesty jsou relativní.
2. Server musí posílat `.js`, `.css`, `.svg`, `.ttf` a `.pdf` se správným typem (běžné nastavení).
3. `config.js` zůstává. V Supabase nastav *Authentication → URL Configuration → Site URL* na novou adresu.
4. Nelze-li nahrát soubory do CMS, nech web na GitHubu a ve školním webu na něj odkaž (spolehlivější než iframe).
5. Na staré adrese nech přesměrování a vytvoř nový QR kód.

## 9. Před spuštěním doplnit

- [ ] Skutečný termín, čas a učebnu nejbližší schůze
- [ ] Jména místopředsedů a tajemníka, fotografie (se souhlasem)
- [ ] Skutečné zápisy, aktuality, výsledky a krajská setkání (smazat ukázky)
- [ ] Odkaz na schránku důvěry a ověření jména školní psycholožky
- [ ] Kontrola textu GDPR pověřencem školy
- [ ] `assets/img/qr.png` pro plakát
