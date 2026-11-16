# Jurnal AI - Etapa 8: Navigare și stilizare pe componente

## 1. Scopul utilizării AI
Am utilizat asistentul AI (Claude Code) pentru:
- Rezumarea cerințelor din ghidul Etapei 8 și identificarea deciziilor specifice proiectului meu.
- Împărțirea aplicației în pagini cu React Router și scrierea layout-ului comun.
- Mutarea stilurilor din fișierul global (aproape 2.000 de linii) în fișiere `.module.css` pe componente.
- Testarea în browser a navigării, a paginii de detaliu, a paginii 404 și reverificarea cerințelor din Etapa 7.

## 2. Prompt-uri principale folosite
- *"Vreau sa imi zici ce se vrea in etapa 8, apoi ma intrebi ce e de intrebat ulterior implementam"*
- *"Incepe etapa 8"* → asistentul a pornit cu variantele recomandate.
- Asistentul a observat modificări începute anterior (`db.json` cu `brand` și `descriere`, `App.css` redenumit în `index.css`, foldere goale `context/` și `hooks/`) și m-a întrebat cum continuă; am ales să construiască peste ele, cu `useOutletContext` în loc de React Context.

## 3. Decizii luate și motivul lor
- **Starea coșului în Layout + `useOutletContext`:** coșul, comenzile și tema trebuie să funcționeze pe toate paginile (butonul Coș stă în antetul comun) și să nu se piardă la navigare. Layout-ul este singura componentă care rămâne montată, deci starea stă acolo, iar paginile primesc `onAddToCart` și `onScoateDinCos` prin `<Outlet context>`. Nu am introdus React Context, pentru a rămâne la conceptele din ghid.
- **Ruta de detaliu `/instrumente/:id`:** numele vine din `resource` din `tw.json`, deoarece verificarea automată deschide direct această adresă.
- **Pagina de detaliu arată mai mult decât cardul:** poză mare, marcă, descriere, disponibilitate, livrare, cod produs și buton „Adaugă în coș” (dezactivat când instrumentul e epuizat). Formularul a primit câmpurile opționale **Marcă** și **Descriere**.
- **CSS Modules cu `localsConvention: "camelCaseOnly"`:** clasele au rămas `kebab-case` în CSS (ca înainte), iar în JSX se scriu `styles.cardBody`. Astfel regulile s-au putut muta fără să fie rescrise.
- **Antet:** logo, `NavLink` „Catalog” și „Despre”, butoanele Comenzi / Coș / Temă. Bannerul hero și statistica stocului au rămas doar pe pagina catalogului.

## 4. Ce am preluat și cum am adaptat
- **`main.jsx`:** `BrowserRouter` în jurul aplicației și importul `index.css`.
- **`App.jsx`:** doar harta rutelor (`/`, `/instrumente/:id`, `/despre`, `*`) în interiorul rutei cu `Layout`.
- **`components/Layout.jsx`:** antet, navigație (`data-testid="nav"`, `end` pe linkul către `/`), coș, checkout, istoric comenzi, notificare, subsol și `<Outlet />`.
- **`pages/InstrumentePage.jsx`:** conținutul din `App.jsx` de la Etapa 7 (încărcare, adăugare, bifare, ștergere, filtre), mutat fără schimbări de logică.
- **`pages/InstrumentDetaliuPage.jsx`:** `useParams()`, `fetchInstrument(id)` cu `.then/.catch/.finally`, efect cu dependența `[id]`, stările de încărcare și eroare (`loading`, `error`, `detail`, `detail-title`).
- **`pages/DesprePage.jsx`, `pages/NotFoundPage.jsx`** (`data-testid="not-found"`).
- **`InstrumentCard.jsx`:** titlul devine `Link` cu `data-testid="item-link"` (înlocuiește `item-title`); `label` din jurul titlului a devenit `div`, iar checkbox-ul are `aria-label`.
- **`constants.js`:** `CATEGORII`, `ETICHETE_CATEGORIE` (cu `Object.fromEntries`) și `CATEGORII_FILTRU`.
- **CSS:** `index.css` cu variabile și clase comune; câte un `.module.css` pentru `Layout`, `InstrumentCard`, `InstrumentList`, `InstrumentForm`, `CartDrawer`, `CheckoutModal`, `OrdersModal` și pentru fiecare pagină. Clasele globale folosite într-un modul sunt marcate cu `:global(...)`.
- Instrumentele fără poză afișează 🎵 și în coș și în rezumatul comenzii.

## 5. Verificare și testare
Teste rulate automat în browser (Playwright):
- Antetul are 2 linkuri în `[data-testid=nav]`; `NavLink` marchează „Catalog” pe `/` și „Despre” pe `/despre`.
- Click pe titlul unui card → adresa devine `/instrumente/1`, iar `detail-title` este același cu titlul din card.
- Butonul Înapoi al browserului revine la detaliu și apoi la catalog; la navigare **nu s-a făcut nicio cerere de document HTML**.
- Reîncărcarea pe `/instrumente/1` afișează pagina de detaliu; `/instrumente/999` → „Instrumentul nu a putut fi încărcat: Eroare server: 404”.
- `/ceva/inventat` → pagina 404 (`not-found`), fără niciun link activ în antet.
- Coșul se păstrează la schimbarea paginii (produs adăugat din detaliu, badge-ul „1” rămâne pe `/despre`).
- Etapa 7 reverificată: validare, adăugare (cu marcă și descriere), bifare și ștergere care rămân după reîncărcare.
- Un script a verificat că fiecare `styles.x` folosit în JSX există în fișierul `.module.css` al componentei.
- Fără scroll orizontal la 390px lățime (catalog și detaliu). `npm run lint` și `npm run build` trec fără erori. După teste, `db.json` a fost readus la datele inițiale.
