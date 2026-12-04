/* ==========================================================================
   OBSAH WEBU (výchozí / záložní data)
   - Použije se, dokud není zapojená databáze, nebo když databáze neodpovídá.
   - Záznamy s "ukazka": true se na webu označí štítkem UKÁZKA. Nahraď je.
   - Soubor můžeš upravit ručně, nebo ho vygenerovat v admin.html.
   - Datumy ve tvaru RRRR-MM-DD, časy HH:MM.
   ========================================================================== */
window.ZP_DATA = {
  "udalosti": [
    { "id": "u1", "title": "Zasedání žákovského parlamentu", "date": "2026-12-16", "time": "13:30", "timeEnd": "14:15", "type": "schuze", "place": "učebna bude doplněna, budova Karla IV. 13 (7. vyučovací hodina)", "desc": "Podněty od tříd, plán akcí na druhé pololetí. Hosté jsou vítáni po domluvě.", "url": "", "ukazka": true },
    { "id": "u2", "title": "Vánoční akce školy", "date": "2026-12-21", "time": "08:00", "timeEnd": "12:00", "type": "akce", "place": "Karla IV. 13 a Do Nového", "desc": "Program doplníme.", "url": "", "ukazka": true },
    { "id": "u3", "title": "Setkání žákovských parlamentů Pardubického kraje", "date": "2027-01-21", "time": "09:00", "timeEnd": "14:00", "type": "kraj", "place": "Pardubice (místo bude upřesněno)", "desc": "Sdílení zkušeností mezi školami.", "url": "", "ukazka": true },
    { "id": "u4", "title": "Zasedání žákovského parlamentu", "date": "2027-02-10", "time": "13:30", "timeEnd": "14:15", "type": "schuze", "place": "učebna bude doplněna", "desc": "", "url": "", "ukazka": true },
    { "id": "u5", "title": "Volby předsedy / předsedkyně ŽP", "date": "2027-02-24", "time": "", "timeEnd": "", "type": "volby", "place": "bude doplněno", "desc": "Podle stanov (§ 4 odst. 14) se volba koná nejpozději na začátku posledního pololetí stávajícího předsedy.", "url": "", "ukazka": true }
  ],
  "aktuality": [
    { "id": "a1", "title": "Shrnutí ze schůze parlamentu", "date": "2026-11-18", "category": "Shrnutí schůzí", "perex": "Krátce a v bodech, co se řešilo.", "body": "", "resili": "Podněty k odpočinkovým zónám\nPříprava vánoční akce\nKomunikace s areálem Do Nového", "ceka": "Schůzka s vedením školy\nAnketa mezi třídami", "image": "", "linkUrl": "", "linkText": "", "ukazka": true },
    { "id": "a2", "title": "Hledáme posily do týmu PR a Web", "date": "2026-11-10", "category": "Oznámení", "perex": "Baví tě grafika, foto nebo psaní? Přidej se, nemusíš být zástupcem třídy.", "body": "Ozvi se předsedkyni e-mailem nebo přijď na nejbližší schůzi jako host.", "resili": "", "ceka": "", "image": "", "linkUrl": "mailto:kopack.li24@zaci.spse.cz", "linkText": "Chci pomáhat", "ukazka": true },
    { "id": "a3", "title": "Vánoční akce: přihlas svoji třídu", "date": "2026-11-27", "category": "Školní akce", "perex": "Chystáme společný program před prázdninami.", "body": "Odkaz na přihlašovací formulář doplníme.", "resili": "", "ceka": "", "image": "", "linkUrl": "", "linkText": "", "ukazka": true },
    { "id": "a4", "title": "Pozvánka na krajské setkání parlamentů", "date": "2026-12-01", "category": "Krajské akce", "perex": "V lednu se sejdeme se zástupci dalších škol Pardubického kraje.", "body": "", "resili": "", "ceka": "", "image": "", "linkUrl": "", "linkText": "", "ukazka": true }
  ],
  "vysledky": [
    { "id": "v1", "title": "Místo pro odpočinek o přestávkách", "year": "2026", "desc": "Ukázkový projekt: popište, co se změnilo a komu to pomohlo.", "cooperation": "Ve spolupráci s vedením školy.", "image": "", "ukazka": true },
    { "id": "v2", "title": "Přehlednější informace pro prváky", "year": "2025", "desc": "Ukázkový projekt: průvodce školou a oběma areály pro nové žáky.", "cooperation": "Zapojili se zástupci tříd z obou areálů.", "image": "", "ukazka": true },
    { "id": "v3", "title": "Studentská akce napříč obory", "year": "2025", "desc": "Ukázkový projekt: společný program pro obory M, L a H.", "cooperation": "Možná podpora Pardubického kraje – doplňte podle skutečnosti.", "image": "", "ukazka": true }
  ],
  "krajska": [
    { "id": "k1", "title": "Krajské setkání žákovských parlamentů", "date": "2027-01-21", "place": "Pardubice", "outputs": "Program: představení parlamentů, dílny, výměna zkušeností.", "practice": "", "url": "", "galleryUrl": "", "image": "", "ukazka": true },
    { "id": "k2", "title": "Podzimní setkání parlamentů", "date": "2026-10-15", "place": "bude doplněno", "outputs": "Ukázka: sem patří hlavní závěry setkání.", "practice": "Ukázka dobré praxe: pravidelné krátké shrnutí schůze pro všechny třídy.", "url": "", "galleryUrl": "", "image": "", "ukazka": true }
  ],
  "dokumenty": [
    { "id": "d1", "title": "Zápis č. 2 ze schůze ŽP – 18. 11. 2026", "kind": "zapis", "date": "2026-11-18", "number": "2", "file": "docs/zapisy/ukazka-zapis.pdf", "desc": "", "ukazka": true },
    { "id": "d2", "title": "Zápis č. 1 ze schůze ŽP – 23. 9. 2026", "kind": "zapis", "date": "2026-09-23", "number": "1", "file": "docs/zapisy/ukazka-zapis.pdf", "desc": "", "ukazka": true },
    { "id": "d3", "title": "Zápis č. 5 ze schůze ŽP – 10. 6. 2026", "kind": "zapis", "date": "2026-06-10", "number": "5", "file": "docs/zapisy/ukazka-zapis.pdf", "desc": "", "ukazka": true },
    { "id": "d4", "title": "Závěrečná (výroční) zpráva ŽP", "kind": "zakladni", "date": "", "number": "", "file": "", "desc": "Podle § 10 odst. 2 stanov se zveřejňuje na konci každého školního roku.", "ukazka": false },
    { "id": "d5", "title": "Jednací a volební řád", "kind": "zakladni", "date": "", "number": "", "file": "", "desc": "Zatím nezveřejněn. Pravidla jednání najdeš ve stanovách (§ 8).", "ukazka": false }
  ],
  "vedeni": [
    { "id": "l1", "order": "1", "name": "Linda Kopáčková", "role": "Předsedkyně parlamentu", "klass": "3.G", "field": "Informační technologie – Počítačová grafika", "area": "Vede jednání a mluví za parlament s vedením školy", "email": "kopack.li24@zaci.spse.cz", "photo": "" },
    { "id": "l2", "order": "2", "name": "Jméno doplníme", "role": "Statutární místopředseda/kyně pro obory M", "klass": "–", "field": "obory M", "area": "Areál Karla IV.", "email": "", "photo": "", "ukazka": true },
    { "id": "l3", "order": "3", "name": "Jméno doplníme", "role": "Místopředseda/kyně pro obory L a H", "klass": "–", "field": "obory L a H", "area": "Areál Do Nového (Židov)", "email": "", "photo": "", "ukazka": true },
    { "id": "l4", "order": "4", "name": "Jméno doplníme", "role": "Tajemník/tajemnice", "klass": "–", "field": "–", "area": "Zápisy z jednání", "email": "", "photo": "", "ukazka": true },
    { "id": "l5", "order": "5", "name": "Mgr. Lea Bednaříková", "role": "Pedagogická koordinátorka parlamentu", "klass": "", "field": "", "area": "Pedagožka školy. Pomáhá parlamentu s jednáním s vedením školy.", "email": "bednarikova@spse.cz", "web": "https://www.spse.cz/zamestnanci/bednarikova", "photo": "" }
  ]
};
