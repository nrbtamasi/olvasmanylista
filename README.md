# Olvasmánylista

Webprogramozás IV. féléves feladat: **AngularJS 1.8 + TypeScript + Bootstrap 5**.

Egyoldalas alkalmazás a saját olvasmánylistám kezelésére. Felvehetek és szerkeszthetek könyveket, követhetem, hány oldalt olvastam el, kereshetek és szűrhetek a listában, és statisztikát is kapok (összesítés, műfajok szerinti bontás, hátralévő olvasási idő).

## Futtatás

Az alkalmazás az `assets/data.json` fájlt és a `views/*.html` sablonokat HTTP-n tölti be, ezért **webszerverről** kell megnyitni (nem `file://`-ról):

- **VS Code Live Server:** jobb klikk az `index.html` fájlon, majd *Open with Live Server*.
- **vagy npm-mel:**
  ```bash
  npm install
  npm start
  ```
  Ez a `http://localhost:8080` címen indítja el az oldalt (`http-server`, csak statikus fájlkiszolgálás).

A lefordított `dist/app-bundle.js` benne van a projektben, ezért futtatáshoz nem kell fordítani. Az AngularJS, az angular-route, a Bootstrap és a Bootstrap Icons CDN-ről töltődik be, ezért internetkapcsolat kell hozzá.

## TypeScript fordítása

```bash
npm install
npm run build
```

Folyamatos fordítás fejlesztés közben:

```bash
npm run watch
```

A `tsconfig.json` `files` listájában megadott sorrendben fordul le az összes `src/**/*.ts` fájl egyetlen bundle-be: `dist/app-bundle.js` (forrástérképpel együtt). Az `index.html` ezt az AngularJS után és a sablonok feldolgozása előtt tölti be.

## Projektszerkezet

```
index.html                  belépési pont: navigáció, értesítés, ng-view
views/                      nézetek (ngRoute sablonok)
  list.html                 lista, keresés, szűrés, gyors műveletek
  form.html                 új könyv / szerkesztés, élő előnézet
  stats.html                statisztika, olvasási idő, adatkezelés
src/                        TypeScript-források
  models/book.ts            típusok (Book, Genre, BookDraft, Totals…)
  logic/calc.ts             számítások: haladás %, státusz, monogram, összesítés, időbecslés
  logic/validation.ts       űrlap-ellenőrzés és piszkozat → könyv átalakítás
  logic/filtering.ts        kis-/nagybetű- és ékezetfüggetlen keresés, rendezés
  data/seed.ts              műfajok, tartalék adatok, JSON-előfeldolgozás
  services/book-store.service.ts  adatforrás (localStorage → data.json → tartalék)
  services/notify.service.ts      visszajelző üzenetek
  controllers/*.controller.ts     ControllerAs vezérlők (nav, list, form, stats)
  app.ts                    modul-regisztráció és útvonalak
dist/app-bundle.js          lefordított JavaScript
assets/data.json            mintaadatok
assets/css/styles.css       saját stílusok
```

## Funkciók és a követelmények

| Követelmény | Megvalósítás |
|---|---|
| Adatlista TS-ből | A `BookStore` tölti be az `assets/data.json`-t, a `Data.preprocess()` megtisztítja. Ha nem elérhető, a `Data.SEED_BOOKS` tömbből dolgozik. A lista `ng-repeat`-tel jelenik meg. |
| Hozzáadás / módosítás | *Új könyv* (`#!/uj`) és *Szerkesztés* (`#!/szerkeszt/:id`) űrlap. Hibás adat nem mentődik: az Angular validátorai és a `Validation.validateDraft()` is ellenőriz. |
| Eseménykezelés | `ng-submit` (Mentés gomb **vagy** Enter), `ng-click` (+10/+50, Kész, Törlés), `ng-change` (keresés, műfaj, rendezés, sebesség), `ng-keyup` (Esc törli a keresést, ugyanazt teszi, mint az × gomb). |
| Kétirányú kötés, interpoláció | Élő előnézeti kártya és karakterszámláló az űrlapon, számláló a fejlécben, összesítő kártyák, találatszám. |
| Szűrés | Valós idejű keresőmező címre és szerzőre (kis-/nagybetű- és ékezetfüggetlen), mellette műfajszűrő. |
| Számított értékek | `Calc.progressPercent`, `statusOf`, `toInitials`, `computeTotals`, `groupByGenre`, `estimateHours`: a sablon csak az eredményt írja ki. Üres, negatív vagy „abc” bemenetre sem omlik össze (lásd a Statisztika oldal sebességmezőjét). |
| Űrlap-validáció | Kötelező mezők, minimum-/maximumhossz, oldalszám-tartomány, „elolvasott ≤ összes”. A hibás mező piros, mellette üzenet jelenik meg, a mentés gomb pedig le van tiltva. |
| Vizuális visszajelzés | A kész könyv címe áthúzva jelenik meg (`is-done`). A státuszjelvény és a haladássáv színe az állapottól függ, a kártyacsík, a monogram és az űrlap színmintája a műfaj színét követi. |
| Bootstrap 5 | container/row/col rács, kártyák, űrlapok, input-group, jelvények, haladássávok, figyelmeztetések. |

Választható kiegészítések, amelyek szintén elkészültek:

- `ng-options` objektummodellel (műfaj, rendezés);
- `localStorage` állapotmegőrzés;
- `ngRoute` három aloldallal;
- JSON betöltése TS-es előfeldolgozással.

## Elfogadási próbák

1. **Statisztika → Lista ürítése**, utána a Lista oldalon az üres állapot üzenete jelenik meg. Új könyv felvétele után a könyv azonnal megjelenik a listában.
2. Az űrlapon egy 1 karakteres cím, vagy ha az elolvasott oldalak száma nagyobb az oldalszámnál, piros hibát ad, a gomb letiltva marad, és Enterre sem ment.
3. A keresőbe írt `TOLK` kifejezésre a lista azonnal „A hobbit”-ra szűkül. Esc-re vagy az × gombra visszaáll a teljes lista.
4. Az űrlap a *Hozzáadás* gombbal és Enterrel is ment.
5. A Statisztika oldal sebességmezőjébe írt `abc`, `-5`, üres vagy `0` érték esetén az eredmény „—”, a mező pedig piros.
6. A *Kész* gombra a könyv címe áthúzott lesz, és a fejléc számlálója nő.

A mintaadatok a **Statisztika → Mintaadatok visszaállítása** gombbal tölthetők vissza.
