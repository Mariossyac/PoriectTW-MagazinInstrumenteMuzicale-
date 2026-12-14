## Status
- [x] Etapa 1: Mockup static
- [x] Etapa 2: Logica datelor în JavaScript
- [x] Etapa 3: Proiect Vite și React
- [x] Etapa 4: Componente
- [x] Etapa 5: State local și evenimente
- [x] Etapa 6: Date de la un mock API
- [x] Etapa 7: Formular și validare
- [x] Etapa 8: Rutare și pagină de detaliu
- [x] Etapa 9: Server propriu cu Express
- [x] Etapa 10: MariaDB și CRUD complet
- [x] Etapa 11: Autentificare cu JWT
- [x] Etapa 12: Docker Compose
- [ ] Etapa 13: Prezentarea finală

## Etapa 2: Logica datelor
JavaScript simplu, fără manipulare DOM. Fișierul `script.js` conține array-ul și funcțiile care îl citesc și îl modifică. Rezultatele sunt afișate în consola browserului (F12).

## Listă de verificare Etapa 2

| ID | Cerință | Unde | Cum se verifică |
|---|---|---|---|
| S2-R1 | Fișierul JS este legat de HTML, afișează mesaje la încărcarea paginii | index.html | deschide pagina, F12 |
| S2-R2 | 3+ elemente de test cu id, nume, stare și categorie | script.js (liniile 1-5) | citește codul |
| S2-R3 | listare, numărare, căutare, adăugare, comutare stare, ștergere | script.js (liniile 9-53) | output-ul din consolă |
| S2-R4 | adăugarea respinge un nume gol și o categorie invalidă | script.js (liniile 72-73) | ultimele 2 rânduri din consolă |
| S2-R5 | array-ul original rămâne neschimbat după adăugare | script.js (linia 64) | rând în consolă |
| S2-R6 | Secțiunea Etapa 2 în README + jurnal AI adăugat | README.md, ai-log/etapa-02.md | citește fișierele |
| S2-R7 | Commit-ul pentru "Etapa 2" a fost publicat | Istoricul Git | istoricul de commit-uri |


## Etapa 3: Inițializarea proiectului (Vite și React)

Aplicația se află acum în folderul `frontend/`, construită cu Vite și React. Datele din Etapa 2 au fost mutate în componenta principală (`App.jsx`), iar stilurile din Etapa 1 au fost integrate în `App.css`. Lista de instrumente muzicale este afișată temporar ca text brut (JSON), urmând ca în Etapa 4 să fie transformată în componente cu carduri de produs.

## Etapa 4: Componente
Lista de instrumente este randată dinamic din date prin intermediul a două componente React modulare:
- `InstrumentList`: Primește întregul array prin `props`, verifică dacă lista este goală (randare condiționată cu mesaj explicit) și parcurge elementele folosind `.map()` și atributul unicitate `key={instrument.id}`.
- `InstrumentCard`: Primește un singur obiect prin `props` și afișează detaliile cardului, badge-ul de categorie și starea disponibilității (în stoc / stoc epuizat, modificând aspectul vizual conform stării).

### Tabel de verificare - Etapa 4

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| **S4-R1** | 2+ componente în `src/components/` | [frontend/src/components/](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/tree/main/frontend/src/components) | deschide folderul |
| **S4-R2** | cardul primește date prin props | [InstrumentCard.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/main/frontend/src/components/InstrumentCard.jsx#L10) | citește codul |
| **S4-R3** | `map` + `key={id}`, fără avertismente în consolă | [InstrumentList.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/main/frontend/src/components/InstrumentList.jsx#L11-L13) | F12, Consolă |
| **S4-R4** | mesaj pentru lista golită | [InstrumentList.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/main/frontend/src/components/InstrumentList.jsx#L5-L7) | setează array-ul la `[]` |
| **S4-R5** | starea modifică aspectul cardului | [InstrumentCard.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/main/frontend/src/components/InstrumentCard.jsx#L12) | comută flag-ul `inStoc` |
| **S4-R6** | secțiunea Stage 4 în README + Jurnal AI | [README.md](README.md), [ai-log/etapa4.md](ai-log/etapa4.md) | citește |
| **S4-R7** | commit-ul "Stage 4" urcat pe GitHub | [Commit Stage 4](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/commit/84dcc6b) | istoric commit-uri |

## Etapa 5: State local și evenimente
Aplicația permite interacțiunea dinamică cu utilizatorul prin evenimente și stare locală:
- Modificarea stocului unui instrument prin buton dedicat (`handleToggle`), actualizând imutabil starea.
- Ștergerea unui instrument din catalog (`handleDelete`).
- Filtrarea dinamică pe categorii (toate, corzi, clape, percuție, suflat).
- Coș de cumpărături interactiv (`CartDrawer`), cu adăugare de produse, ajustare cantități și calcul automat de total.
- Comutare temă Dark / Light cu salvarea preferinței pe document.

## Etapa 6: Date de la un mock API
Datele catalogului sunt servite dintr-un server REST simulat cu `json-server` din fișierul `db.json`. Aplicația preia datele la montarea componentei folosind `useEffect` și `fetch` asincron, tratând stările de încărcare, succes și eroare.

### Cum se rulează aplicația (în două terminale paralele):
1. **Terminal 1 - Pornire API REST (port 3001)**:
   ```bash
   cd frontend
   npm run api
   ```
2. **Terminal 2 - Pornire aplicație React Vite (port 5173)**:
   ```bash
   cd frontend
   npm run dev
   ```

### Tabel de verificare - Etapa 6

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| **S6-R1** | `npm run api` pornește, iar ruta resursei afișează JSON în browser | `frontend/package.json`, `frontend/db.json` | deschide `http://localhost:3001/instrumente` |
| **S6-R2** | Datele nu mai sunt scrise în codul React | [frontend/src/App.jsx](frontend/src/App.jsx) (`useState([])`) | citește codul |
| **S6-R3** | La încărcare apare mesajul de așteptare | [frontend/src/App.jsx](frontend/src/App.jsx), [frontend/src/App.css](frontend/src/App.css) | rulează `npx json-server --watch db.json --port 3001 --delay 4000` |
| **S6-R4** | Cu API-ul oprit apare mesajul de eroare explicit, nu o pagină goală | [frontend/src/App.jsx](frontend/src/App.jsx), [frontend/src/App.css](frontend/src/App.css) | oprește `npm run api`, reîncarcă pagina |
| **S6-R5** | `fetch` apare doar în `api.js`, iar adresa se citește din variabilă de mediu | [frontend/src/api.js](frontend/src/api.js), [frontend/.env.example](frontend/.env.example) | căutare după `fetch` |
| **S6-R6** | README-ul conține secțiunea etapei, iar `ai-log/etapa-06.md` este completat | [README.md](README.md), [ai-log/etapa-06.md](ai-log/etapa-06.md) | citește fișierele |
| **S6-R7** | Commit-ul „Stage 6: data from a mock API” este publicat pe GitHub | Istoricul Git | `git log` |

## Etapa 7: Formular și validare
Instrumentele noi se adaugă direct din pagină, prin formularul `InstrumentForm` (coloana din stânga). Formularul este controlat (fiecare câmp are `value` și `onChange`), validează datele înainte de trimitere și afișează mesajul de eroare în pagină, nu cu `alert`:
- **Nume** obligatoriu, între 3 și 100 de caractere;
- **Categorie** din lista derulantă (corzi, clape, percuție, suflat);
- **Preț** obligatoriu, număr între 1 și 100.000 RON (validarea suplimentară a temei);
- **Poză** opțională, încărcată din calculator (JPG, PNG sau WEBP, maximum 1 MB), cu previzualizare; se salvează în `db.json` ca text base64. Fără poză, cardul afișează 🎵.

Toate modificările trec întâi prin API și abia apoi ajung pe ecran, cu obiectul întors de server:
- adăugare: `POST /instrumente` (id-ul este generat de json-server);
- marcare stoc epuizat: `PATCH /instrumente/:id` cu `{ epuizat }`;
- ștergere: `DELETE /instrumente/:id`.

Cererile folosesc funcția comună `request` din `api.js`. Butonul de trimitere este dezactivat cât timp se salvează, iar câmpurile se golesc doar dacă salvarea a reușit. Starea de stoc a fost redenumită din `inStoc` în `epuizat` (checkbox bifat = stoc epuizat), iar fișierul `tw.json` și atributele `data-testid` pregătesc aplicația pentru verificarea automată.

### Tabel de verificare - Etapa 7

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| **S7-R1** | Formular controlat: `value` + `onChange` pe fiecare câmp | [InstrumentForm.jsx#L84-L122](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/7e70dbb/frontend/src/components/InstrumentForm.jsx#L84-L122) | citește codul |
| **S7-R2** | Numele gol produce un mesaj de eroare și nu se trimite nimic | [InstrumentForm.jsx#L24-L51 (valideaza)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/7e70dbb/frontend/src/components/InstrumentForm.jsx#L24-L51) | trimite formularul gol, urmărește fila Network |
| **S7-R3** | Instrumentul adăugat apare în listă și rămâne după reîncărcare | [App.jsx#L91-L94 (handleAdd)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/7e70dbb/frontend/src/App.jsx#L91-L94), [api.js#L24-L26](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/7e70dbb/frontend/src/api.js#L24-L26) | adaugă, reîncarcă pagina |
| **S7-R4** | Bifarea (`epuizat`) și ștergerea rămân după reîncărcare | [App.jsx#L96-L120](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/7e70dbb/frontend/src/App.jsx#L96-L120) | bifează / șterge, reîncarcă pagina |
| **S7-R5** | Buton dezactivat în timpul trimiterii, formular golit doar la succes | [InstrumentForm.jsx#L54-L71](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/7e70dbb/frontend/src/components/InstrumentForm.jsx#L54-L71) | `--delay 3000`; oprește API-ul și trimite |
| **S7-R6** | `tw.json` și atributele `data-testid` din tabelul 7.3 | [tw.json](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/7e70dbb/tw.json), [InstrumentCard.jsx#L14-L80](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/7e70dbb/frontend/src/components/InstrumentCard.jsx#L14-L80) | `querySelectorAll` în consolă |
| **S7-R7** | Secțiunea Etapa 7 în README + jurnal AI | [README.md](README.md), [ai-log/etapa-07.md](ai-log/etapa-07.md) | citește |
| **S7-R8** | Commit-ul „Stage 7” publicat pe GitHub | [Commit Stage 7](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/commit/7e70dbb) | istoricul de commit-uri |

## Etapa 8: Rutare și pagină de detaliu
Aplicația are acum mai multe pagini, cu **React Router** (`BrowserRouter` în `main.jsx`, harta rutelor în `App.jsx`):

| Adresă | Pagină | Ce conține |
| :--- | :--- | :--- |
| `/` | `InstrumentePage` | hero, formularul de adăugare și catalogul (CRUD-ul din Etapa 7) |
| `/instrumente/:id` | `InstrumentDetaliuPage` | poză mare, marcă, descriere, preț, disponibilitate, buton „Adaugă în coș” |
| `/despre` | `DesprePage` | prezentarea aplicației și tehnologiile folosite |
| `*` | `NotFoundPage` | pagina 404 pentru orice adresă inexistentă |

- **Layout comun** (`components/Layout.jsx`): antetul cu `NavLink` (Catalog, Despre), butoanele Comenzi / Coș / Temă, subsolul și `<Outlet />`. Coșul, comenzile și tema stau în Layout, deci se păstrează la navigarea între pagini; paginile primesc funcțiile coșului prin `useOutletContext()`.
- **Pagina de detaliu** citește id-ul cu `useParams()` și cere exact acel instrument prin `fetchInstrument(id)`; efectul depinde de `[id]`. Pentru un id inexistent (ex. `/instrumente/999`) afișează un mesaj de eroare și un link înapoi.
- Titlul fiecărui card este un `Link` către pagina lui de detaliu; navigarea nu reîncarcă documentul.
- Formularul are două câmpuri opționale noi, **Marcă** și **Descriere**, afișate pe pagina de detaliu.
- **CSS Modules:** fiecare componentă și pagină are fișierul ei `.module.css`. `index.css` păstrează doar variabilele de culoare (temele luminoasă/întunecată), elementele de bază și clasele comune (`.panel`, `.error`, `.info`, `.empty`, `.btn-danger`, badge-urile, câmpurile de formular). În `vite.config.js`, `localsConvention: "camelCaseOnly"` permite clase `kebab-case` în CSS și `styles.camelCase` în JSX.
- Valorile fixe (categoriile și etichetele lor) sunt în `src/constants.js`.

### Tabel de verificare - Etapa 8

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| **S8-R1** | Navigarea din antet schimbă pagina fără reîncărcare | [App.jsx#L13-L20](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/App.jsx#L13-L20), [Layout.jsx#L187-L194](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/components/Layout.jsx#L187-L194) | click pe linkuri, urmărește fila Network |
| **S8-R2** | Un click pe un instrument deschide pagina lui de detaliu | [InstrumentCard.jsx#L50-L56](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/components/InstrumentCard.jsx#L50-L56), [InstrumentDetaliuPage.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/pages/InstrumentDetaliuPage.jsx) | click pe un titlu |
| **S8-R3** | Reîncărcarea pe adresa de detaliu funcționează; un id inexistent afișează eroare | [InstrumentDetaliuPage.jsx#L18-L64](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/pages/InstrumentDetaliuPage.jsx#L18-L64) | reîncarcă `/instrumente/1`, deschide `/instrumente/999` |
| **S8-R4** | O adresă inexistentă duce la pagina 404 a aplicației | [App.jsx#L18 (path="*")](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/App.jsx#L18), [NotFoundPage.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/pages/NotFoundPage.jsx) | deschide `/ceva` |
| **S8-R5** | Fiecare componentă are `.module.css`; `index.css` doar stiluri comune | [src/components](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/tree/843fe20/frontend/src/components), [src/pages](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/tree/843fe20/frontend/src/pages), [index.css](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/index.css) | citește |
| **S8-R6** | Atributele `data-testid` din tabelele 7.3 și 8.2; ruta `/instrumente/:id` | [Layout.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/components/Layout.jsx), [InstrumentCard.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/components/InstrumentCard.jsx), [InstrumentDetaliuPage.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/pages/InstrumentDetaliuPage.jsx), [NotFoundPage.jsx](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/843fe20/frontend/src/pages/NotFoundPage.jsx) | `querySelector` în consolă |
| **S8-R7** | Secțiunea Etapa 8 în README + jurnal AI | [README.md](README.md), [ai-log/etapa-08.md](ai-log/etapa-08.md) | citește |
| **S8-R8** | Commit-ul „Stage 8” publicat pe GitHub | [Commit Stage 8](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/commit/843fe20) | istoricul de commit-uri |

## Etapa 9: Server propriu (Node.js și Express)
`json-server` a dispărut din proiect. API-ul este un server Express în `backend/`, cu rute REST, validare pe server și CORS. Datele stau încă în memorie (`backend/src/store.js`) și revin la valorile inițiale la repornire.

| Metodă și rută | Ce face | Coduri |
| :--- | :--- | :--- |
| `GET /instrumente` | lista instrumentelor | 200 |
| `GET /instrumente/:id` | un instrument | 200, 400, 404 |
| `POST /instrumente` | adăugare | 201, 400 |
| `PATCH /instrumente/:id` | modificare parțială | 200, 400, 404 |
| `DELETE /instrumente/:id` | ștergere | 204, 400, 404 |
| `GET /comenzi`, `GET /comenzi/:id` | istoricul comenzilor | 200, 400, 404 |
| `POST /comenzi` | plasarea unei comenzi | 201, 400 |
| `GET /health` | verificare rapidă că serverul rulează | 200 |

- **Lista albă de câmpuri:** `validation.js` păstrează doar câmpurile cunoscute (`nume`, `categorie`, `pret`, `epuizat`, `brand`, `descriere`, `imagine`); orice altceva (`id`, `user_id`) este ignorat. Categoriile sunt aceleași ca în `frontend/src/constants.js`.
- **Comenzile nu au încredere în client:** frontendul trimite doar datele de livrare și `{ id, cantitate }`. Serverul ia numele și prețul din catalog, calculează totalul, generează numărul comenzii și refuză cu 400 instrumentele inexistente sau epuizate.
- **Poze:** limita `express.json` este 2 MB (o poză de 1 MB are ~1,4 MB în base64); se acceptă doar `data:image/jpeg|png|webp` sau o cale `/images/...`.
- **Erori:** toate răspunsurile de eroare au forma `{ "error": "..." }`, iar `api.js` afișează mesajul primit (ex. „Instrumentul nu există”). JSON stricat → 400, corp prea mare → 413.

### Cum se rulează (Etapa 9; din Etapa 10 vezi secțiunea de mai jos)
```bash
cd backend && npm install && npm run dev     # terminal 1, port 3001
cd frontend && npm install && npm run dev    # terminal 2, port 5173
```

### Testare cu curl (Git Bash)
```bash
curl -s -w ' -> %{http_code}
' http://localhost:3001/instrumente
curl -s -w ' -> %{http_code}
' -X POST http://localhost:3001/instrumente   -H "Content-Type: application/json" -d '{"nume":"Vioara Yamaha V5","categorie":"corzi","pret":1500}'
curl -s -w ' -> %{http_code}
' -X POST http://localhost:3001/instrumente   -H "Content-Type: application/json" -d '{"nume":""}'
curl -s -w ' -> %{http_code}
' -X PATCH http://localhost:3001/instrumente/10   -H "Content-Type: application/json" -d '{"epuizat":true}'
curl -s -w ' -> %{http_code}
' http://localhost:3001/instrumente/999
curl -s -w ' -> %{http_code}
' -X DELETE http://localhost:3001/instrumente/10
```
Rezultat așteptat: 200, 201, 400, 200, 404, 204.

### Tabel de verificare - Etapa 9

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| **S9-R1** | `npm run dev` în `backend/` pornește API-ul pe 3001 | [backend/package.json](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/38edffb/backend/package.json), [server.js#L5-L9](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/38edffb/backend/src/server.js#L5-L9) | rulează, deschide `/health` |
| **S9-R2** | toate cele cinci rute răspund cu codurile corecte | [routes/instrumente.js#L9-L67](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/38edffb/backend/src/routes/instrumente.js#L9-L67) | comenzile `curl` de mai sus |
| **S9-R3** | datele invalide primesc 400 cu un mesaj clar | [validation.js#L35-L106](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/38edffb/backend/src/validation.js#L35-L106), [routes/instrumente.js#L36-L44](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/38edffb/backend/src/routes/instrumente.js#L36-L44) | POST cu nume gol |
| **S9-R4** | aplicația React funcționează fără json-server | [frontend/package.json](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/38edffb/frontend/package.json), [api.js#L11-L15](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/38edffb/frontend/src/api.js#L11-L15) | oprește tot în afară de backend |
| **S9-R5** | fără erori CORS în consola browserului | [app.js#L10-L12 (cors)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/38edffb/backend/src/app.js#L10-L12) | deschide consola |
| **S9-R6** | secțiunea Etapa 9 în README + jurnal AI | [README.md](README.md), [ai-log/etapa-09.md](ai-log/etapa-09.md) | citește |
| **S9-R7** | commit-ul „Stage 9” publicat pe GitHub | [Commit Stage 9](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/commit/38edffb) | istoricul de commit-uri |

## Etapa 10: Persistență și CRUD complet (MariaDB)
Datele stau acum într-o bază **MariaDB 11.4**, rulată în Docker (`docker-compose.yml`), și nu se mai pierd la repornire. Backendul folosește un pool de conexiuni (`backend/src/db.js`), interogări parametrizate peste tot și un `LEFT JOIN` care aduce numele mărcii la fiecare instrument. CRUD-ul este complet: modificarea se face din pagina de detaliu, cu același formular ca la adăugare.

### Schema (`database/schema.sql`)
| Tabelă | Ce conține | Legături |
| :--- | :--- | :--- |
| `users` | utilizatorii (demo în Etapa 10, autentificare în Etapa 11) | – |
| `branduri` | mărcile (Yamaha, Fender, Roland...), `nume UNIQUE` | – |
| `instrumente` | entitatea: `categorie ENUM('corzi','clape','percutie','suflat')`, `epuizat BOOLEAN`, preț, descriere, poză | `user_id` → `users` (`ON DELETE CASCADE`), `brand_id` → `branduri` (`ON DELETE SET NULL`) |
| `comenzi` | datele de livrare, `plata ENUM('card','ramburs')`, totalul calculat de server | – |
| `comanda_articole` | articolele unei comenzi, cu numele și prețul copiate la plasare | `comanda_id` → `comenzi` (`CASCADE`), `instrument_id` → `instrumente` (`SET NULL`) |

- **Rute noi:** `GET /branduri` (select-ul din formular). Răspunsurile de la `/instrumente` conțin `brand_id` și `brand_nume` (prin JOIN) și `created_at`.
- **Ordinea din catalog** o stabilește serverul: întâi instrumentele în stoc, apoi cele epuizate; cele mai noi primele.
- **Cheie străină invalidă** (`brand_id` inexistent) → 400 „Marca nu există”, nu 500.
- **Comenzile** se scriu într-o tranzacție (`beginTransaction` / `commit` / `rollback`), iar rândurile instrumentelor sunt blocate cu `SELECT ... FOR UPDATE` cât timp se verifică stocul. Ștergerea unui instrument nu strică istoricul comenzilor.
- **Pagina de detaliu** are butoanele *Editează* (`detail-edit`) și *Șterge* (`detail-delete`, cu confirmare). La salvare se trimit cu `PATCH` doar câmpurile modificate; după ștergere se revine la catalog. Coșul se actualizează și el (preț nou, instrument devenit epuizat sau șters).
- **Imaginea bazei** este `mariadb:11.4` cu o singură setare în plus (`database/Dockerfile`): clientul din container nu verifică certificatul TLS generat la prima pornire, altfel inițializarea eșua uneori cu „certificate is not yet valid” și `schema.sql` nu mai rula.
- **Utilizatorul aplicației nu este `root`:** containerul creează utilizatorul `armonico`, cu parola din `.env`. Fișierele `.env` nu sunt pe Git, doar `.env.example`.

### Cum se rulează
```bash
cp .env.example .env                  # în rădăcină, apoi se schimbă parolele
docker compose up -d                  # pornește MariaDB și rulează schema.sql la prima pornire
cd backend && cp .env.example .env    # aceleași DB_USER / DB_PASSWORD / DB_NAME / DB_PORT
npm install && npm run dev            # terminal 1, port 3001 ("Conectat la MariaDB")
cd frontend && npm install && npm run dev   # terminal 2, port 5173
```
| Comandă | Ce face |
| :--- | :--- |
| `docker compose ps` | arată dacă baza rulează și este `healthy` |
| `docker compose down` | oprește containerul, datele rămân în volum |
| `docker compose down -v` | șterge datele; la următorul `up -d` revin datele din `schema.sql` |

### Testare cu curl (Git Bash)
```bash
curl -s -w ' -> %{http_code}\n' http://localhost:3001/branduri
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/instrumente \
  -H "Content-Type: application/json" -d '{"nume":"Lab","categorie":"corzi","pret":5,"brand_id":99}'
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/instrumente \
  -H "Content-Type: application/json" -d "{\"nume\":\"x'); DROP TABLE instrumente; --\",\"categorie\":\"corzi\",\"pret\":5}"
curl -s -w ' -> %{http_code}\n' "http://localhost:3001/instrumente/1%20OR%201=1"
docker compose exec db mariadb -u armonico -p armonico -t -e "SELECT i.id, i.nume, i.epuizat, b.nume AS marca FROM instrumente i LEFT JOIN branduri b ON b.id = i.brand_id"
```
Rezultat așteptat: 200, 400 („Marca nu există”), 201 (titlul este salvat ca text, tabela rămâne), 400 („Id invalid”).

### Tabel de verificare - Etapa 10

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| **S10-R1** | tabele cu chei primare și chei străine | [database/schema.sql#L21-L84](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/database/schema.sql#L21-L84) | citește; `SHOW TABLES` |
| **S10-R2** | datele rămân după repornirea serverului și a containerului | [docker-compose.yml#L18-L31 (volum)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/docker-compose.yml#L18-L31) | repornește, reîncarcă |
| **S10-R3** | lista afișează numele mărcii, adus prin JOIN | [routes/instrumente.js#L12-L18 (SELECT_INSTRUMENT)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/backend/src/routes/instrumente.js#L12-L18) | deschide catalogul |
| **S10-R4** | adăugare, editare, bifare, ștergere din interfață | [InstrumentDetaliuPage.jsx#L47-L130](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/frontend/src/pages/InstrumentDetaliuPage.jsx#L47-L130), [InstrumentePage.jsx#L73](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/frontend/src/pages/InstrumentePage.jsx#L73) | încearcă fiecare |
| **S10-R5** | niciun SQL construit din valori de la client | [routes/instrumente.js](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/backend/src/routes/instrumente.js), [routes/comenzi.js](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/backend/src/routes/comenzi.js) (toate cu `?`) | caută `${` în interogări |
| **S10-R6** | `.env` nu este pe GitHub, aplicația nu folosește `root` | [.gitignore](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/.gitignore), [backend/.env.example](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/backend/.env.example) | lista de fișiere din repo |
| **S10-R7** | `up -d` pornește baza, `down -v` o resetează | [docker-compose.yml](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/docker-compose.yml), [database/Dockerfile](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/bc22451/database/Dockerfile) | rulează ambele |
| **S10-R8** | secțiunea Etapa 10 în README + jurnal AI | [README.md](README.md), [ai-log/etapa-10.md](ai-log/etapa-10.md) | citește |
| **S10-R9** | commit-ul „Stage 10” publicat pe GitHub | [Commit Stage 10](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/commit/bc22451) | istoricul de commit-uri |

## Etapa 11: Autentificare (JWT)
Aplicația are conturi: înregistrare, autentificare și ieșire. Parolele se salvează doar ca hash **bcrypt** (cost 10), iar serverul emite un **token JWT** (valabil 2 ore), trimis automat de `api.js` în antetul `Authorization: Bearer ...`. Rutele `/instrumente` și `/comenzi` sunt protejate de middleware-ul `requireAuth`; `/branduri` rămâne publică.

**Fiecare cont este un magazin separat:** își vede și își gestionează doar propriile instrumente și comenzi. Id-ul utilizatorului vine **exclusiv din token** (`req.user.id`), niciodată din corpul cererii; fiecare interogare are `AND user_id = ?`. Instrumentul sau comanda altui cont răspunde cu **404** (nu 403), deci nici existența lor nu se confirmă.

| Cont demo | Parolă | Magazinul |
| :--- | :--- | :--- |
| `ana@armonico.local` | `parola123` | corzi și accesorii (57 de instrumente) |
| `bogdan@armonico.local` | `parola123` | clape, percuție și suflat (52 de instrumente) |

| Rută | Ce face | Coduri |
| :--- | :--- | :--- |
| `POST /auth/register` | `{ nume, email, parola }` → cont nou + token | 201, 400, 409 (email folosit) |
| `POST /auth/login` | `{ email, parola }` → `{ token, user }` | 200, 401 (același mesaj pentru email inexistent și parolă greșită) |
| `GET /auth/me` | utilizatorul din token (verificarea sesiunii la reîncărcare) | 200, 401 |

- **Server:** refuză să pornească dacă `JWT_SECRET` lipsește sau are sub 32 de caractere; hash-ul parolei nu este trimis niciodată clientului; la un email inexistent se rulează tot un `bcrypt.compare` (cu un hash fals), ca timpul de răspuns să nu trădeze ce conturi există.
- **Comenzi pe cont:** tabela `comenzi` are `user_id`; fereastra „Comenzi” afișează comenzile contului din baza de date. O comandă poate conține doar instrumentele contului curent (ale altui cont apar ca inexistente).
- **Frontend:** `AuthContext` (utilizatorul curent, `login`, `register`, `logout`), `ProtectedRoute` (trimite la `/login` și reține pagina cerută), paginile `/login` și `/register`, antetul cu numele utilizatorului și butonul *Ieșire*. Reîncărcarea păstrează sesiunea; un token expirat scoate utilizatorul din cont fără ecrane de eroare. Coșul se păstrează la ieșirea din cont (alegere de proiect).
- **Token în `localStorage`:** simplu pentru proiect, dar orice script rulat în pagină îl poate citi; aplicațiile reale preferă cookie-uri `httpOnly`.

### Datele importate din proiectul de Baze de date
Catalogul are 109 instrumente: cele 9 de la început (cu poze și descrieri) și 100 importate din baza `inventory_system` a proiectului de Baze de date. Din baza veche s-au păstrat numărul de produse, categoria și prețul (rotunjit la lei, cu ordinea prețurilor din fiecare categorie); numele și mărcile, generate automat cu Faker, au fost înlocuite cu modele și mărci reale. A apărut categoria nouă **accesorii** (ENUM, `validation.js`, `constants.js`). Produsele importate nu au descrieri.

### Ilustrațiile produselor importate
Cele 100 de produse importate au câte o ilustrație SVG (`frontend/public/images/instrument-10.svg` … `instrument-109.svg`), desenată de scriptul `tools/ilustratii/genereaza.mjs`: același decor ca fotografiile primelor 9 instrumente (studio întunecat, lumină caldă, podea de lemn), desenul tipului de instrument (chitară acustică sau electrică, vioară, pian, set de tobe, amplificator, pedală etc.) și un finisaj ales după id, ca produsele de același tip să nu arate identic. Sunt ilustrații stilizate, nu fotografii, și arată tipul produsului, nu modelul exact. În `schema.sql`, un `UPDATE` leagă fiecare produs de ilustrația lui.

```bash
node tools/ilustratii/genereaza.mjs   # regenerează toate cele 100 de ilustrații din schema.sql
```

### Cum se rulează
```bash
docker compose down -v && docker compose up -d   # schema nouă: utilizatorii demo și datele lor
cd backend && cp .env.example .env               # apoi un JWT_SECRET nou, generat cu:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm install && npm run dev
```

### Testare cu curl (Git Bash)
```bash
TOKEN=$(curl -s -X POST localhost:3001/auth/login -H "Content-Type: application/json"   -d '{"email":"ana@armonico.local","parola":"parola123"}'   | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
curl -s -w ' -> %{http_code}
' localhost:3001/instrumente                                   # 401
curl -s -o /dev/null -w '%{http_code}
' -H "Authorization: Bearer $TOKEN" localhost:3001/instrumente     # 200, doar ale Anei
curl -s -w ' -> %{http_code}
' -H "Authorization: Bearer $TOKEN" localhost:3001/instrumente/2  # al lui Bogdan: 404
curl -s -w ' -> %{http_code}
' -X POST localhost:3001/auth/login -H "Content-Type: application/json"   -d '{"email":"ana@armonico.local","parola":"gresita1"}'                                     # 401
```

### Tabel de verificare - Etapa 11

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| **S11-R1** | înregistrarea creează cont; parola se salvează doar ca hash bcrypt | [routes/auth.js#L34-L69](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/backend/src/routes/auth.js#L34-L69) | `SELECT parola_hash FROM users` |
| **S11-R2** | autentificarea greșită dă 401, fără să spună ce a fost greșit | [routes/auth.js#L72-L90](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/backend/src/routes/auth.js#L72-L90) | parolă greșită, email inexistent |
| **S11-R3** | ruta protejată dă 401 fără token | [app.js#L29-L30](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/backend/src/app.js#L29-L30), [middleware/auth.js](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/backend/src/middleware/auth.js) | `curl` fără antet |
| **S11-R4** | doi utilizatori văd liste diferite | [routes/instrumente.js#L9-L10 (req.user.id)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/backend/src/routes/instrumente.js#L9-L10), [schema.sql#L279](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/database/schema.sql#L279) | Ana, apoi Bogdan |
| **S11-R5** | elementul altui utilizator dă 404 la citire, modificare și ștergere | [routes/instrumente.js#L34-L46 (loadInstrument)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/backend/src/routes/instrumente.js#L34-L46) | `curl` cu token-ul Anei pe un id al lui Bogdan |
| **S11-R6** | `user_id` vine doar din `req.user.id` | [routes/instrumente.js](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/backend/src/routes/instrumente.js), [routes/comenzi.js](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/backend/src/routes/comenzi.js) | caută `DEMO_USER_ID`, `req.body.user_id` |
| **S11-R7** | reîncărcarea păstrează sesiunea, *Ieșire* o închide | [AuthContext.jsx#L13-L28](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/ab71728/frontend/src/auth/AuthContext.jsx#L13-L28) | reîncarcă, apoi *Ieșire* |
| **S11-R8** | secțiunea Etapa 11 în README + jurnal AI | [README.md](README.md), [ai-log/etapa-11.md](ai-log/etapa-11.md) | citește |
| **S11-R9** | commit-ul „Stage 11” publicat pe GitHub | [Commit Stage 11](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/commit/ab71728) | istoricul de commit-uri |

## Etapa 12: Containerizare (Docker Compose)
Toată aplicația pornește cu o singură comandă: nginx servește frontendul construit, Node rulează API-ul, MariaDB păstrează datele. Nu e nevoie de Node instalat pe calculator.

```bash
cp .env.example .env      # apoi se schimbă parolele și JWT_SECRET
docker compose up --build
```

Aplicație: http://localhost:8080 · API: http://localhost:3001 · Cont demo: `ana@armonico.local` / `parola123`

- `backend/Dockerfile`: `node:22-alpine`, `npm ci --omit=dev`, rulează ca utilizatorul `node`, nu ca root.
- `frontend/Dockerfile`: build în doi pași; Node construiește `dist/`, imaginea finală conține doar nginx și fișierele statice.
- `frontend/nginx.conf`: `try_files ... /index.html`, deci reîncărcarea pe `/instrumente/5` nu dă 404.
- `VITE_API_URL` este argument de build, `http://localhost:3001`: cererile le face browserul, care nu cunoaște numele `backend` din rețeaua compose.
- Backendul pornește după ce baza raportează că e sănătoasă (`depends_on: condition: service_healthy`) și, în plus, reîncearcă legătura de 10 ori (`server.js`).
- Baza nu mai publică portul 3306. Secretele sunt obligatorii (`${JWT_SECRET:?...}`): fără ele, compose refuză să pornească.

| Comandă | Ce face |
| :--- | :--- |
| `docker compose up --build` | construiește imaginile și pornește tot |
| `docker compose ps` | starea celor trei servicii |
| `docker compose logs -f backend` | ce scrie backendul |
| `docker compose down` | oprește tot, păstrează datele |
| `docker compose down -v` | șterge și baza, deci `schema.sql` rulează din nou |

### Dezvoltare locală (npm run dev)
Pentru backendul pornit cu `npm run dev`, portul bazei se publică dintr-un fișier local, `docker-compose.override.yml` (în `.gitignore`, citit automat de compose):

```yaml
services:
  db:
    ports:
      - "${DB_PORT:-3306}:3306"
```

Apoi `docker compose up -d db`, iar în `backend/` și `frontend/`: `npm run dev`. Dacă portul 8080 sau 3001 e ocupat, se schimbă `FRONTEND_PORT` / `BACKEND_PORT` în `.env`.

### Tabel de verificare - Etapa 12

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| **S12-R1** | pe o clonă curată, `compose up --build` pornește toate cele trei servicii | [docker-compose.yml](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/docker-compose.yml), [backend/Dockerfile](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/backend/Dockerfile), [frontend/Dockerfile](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/frontend/Dockerfile), [server.js#L16-L31 (reîncercări)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/backend/src/server.js#L16-L31) | clone, `cp .env.example .env`, `docker compose up --build` |
| **S12-R2** | aplicația se deschide pe 8080, iar autentificarea funcționează | [docker-compose.yml#L35 (CORS_ORIGIN)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/docker-compose.yml#L35), [docker-compose.yml#L54 (VITE_API_URL)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/docker-compose.yml#L54) | deschide `localhost:8080`, intră cu `ana@armonico.local` |
| **S12-R3** | reîncărcarea unei pagini de detaliu nu dă 404 | [frontend/nginx.conf#L9 (try_files)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/frontend/nginx.conf#L9) | reîncarcă `/instrumente/1` |
| **S12-R4** | datele rămân după `compose down` + `up` | [docker-compose.yml#L19 și #L63 (db_data)](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/docker-compose.yml#L19) | adaugă un instrument, `down`, `up -d`, verifică |
| **S12-R5** | `.env.example` în repository, `.env` nu | [.env.example](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/.env.example), [.gitignore#L3](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/.gitignore#L3) | lista de fișiere |
| **S12-R6** | `package-lock.json` publicat pentru ambele proiecte | [backend/package-lock.json](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/backend/package-lock.json), [frontend/package-lock.json](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/blob/c370539/frontend/package-lock.json) | lista de fișiere |
| **S12-R7** | secțiunea Etapa 12 în README + jurnal AI | [README.md](README.md), [ai-log/etapa-12.md](ai-log/etapa-12.md) | citește |
| **S12-R8** | commit-ul „Stage 12” publicat pe GitHub | [Commit Stage 12](https://github.com/Mariossyac/PoriectTW-MagazinInstrumenteMuzicale-/commit/c370539) | istoricul de commit-uri |
