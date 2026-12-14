# Retro anii '70 cu corzi care sună: plan de implementare

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Designul retro de pe `main` primește hero-ul cu 6 corzi care sună și reparațiile din verificarea Vercel, fără alte schimbări de aspect.

**Architecture:** Branch `retro-corzi` din `main`. Componenta `CorziHero` și hook-ul `useDialog` se aduc din `redesign-atelier` (`git show redesign-atelier:<cale>`), iar stilurile lor se rescriu pe variabilele retro din `main` (`--accent`, `--mustar`, `--maro`, `--ink`, `--shadow-retro`, `--font-display`). Reparațiile din celelalte fișiere se aplică de mână pe versiunea din `main`, nu se copiază fișierele din `redesign-atelier`, care conțin stilul de lutier.

**Tech Stack:** React 19 + Vite, CSS Modules (kebab-case în CSS, camelCase în JSX), Web Audio API.

**Spec:** `docs/superpowers/specs/2026-12-14-retro-corzi-design.md`

## Global Constraints

- Lista de `data-testid` din `frontend/src` rămâne identică cu `main` (comanda de verificare e în Task 5).
- Niciun sunet fără un gest al utilizatorului; contextul audio se creează la primul clic sau la prima tastă.
- `item-delete` de pe card șterge imediat, fără confirmare (testele Etapei 7).
- Nicio schimbare în `backend/` sau `database/`.
- Aspectul retro de pe `main` nu se schimbă în afara hero-ului și a punctelor din spec (emoji-urile rămân).
- Commit-urile **fără** linia `Co-Authored-By` (preferința proiectului).
- Frontendul nu are un test runner, iar adăugarea unuia nu e în spec. „Testul” fiecărui task e verificarea scriptată din browser (Playwright, `browser_evaluate` pe http://localhost:8081, logat ca `ana@armonico.local` / `parola123`), plus `npx eslint src` și `npx vite build` în `frontend/`, ambele fără erori.
- Mediu de test: backendul și baza din Docker (`docker compose up -d db backend`), Vite pe portul 8081 (`npx vite --port 8081 --strictPort` în `frontend/`), pentru că CORS-ul backendului din Docker acceptă doar `http://localhost:8081`.

## Review Focus

1. **Tastele 1–6 cât timp utilizatorul scrie** (ex. prețul „1500” în formularul de adăugare) nu ciupesc corzile. Test în Task 1, pasul 4.
2. **Escape în finalizarea comenzii după ce ai completat câmpuri** închide fereastra, dar datele rămân la redeschidere (componenta rămâne montată). Test în Task 2, pasul 3.
3. **Mut după reîncărcare:** butonul rămâne pe „Pornește sunetul”, iar fără `localStorage` (mod privat) pagina nu se strică. Test în Task 1, pasul 4.
4. **Tema întunecată retro:** notele și cifrele de lângă corzi rămân lizibile pe placa de nuc (contrast ≥ 4,5:1). Test în Task 5, pasul 1.
5. **Derularea pe ecran tactil peste placă:** corzile au `touch-action: manipulation`, nu `none`. Test în Task 1, pasul 4.

---

### Task 1: Hero cu corzi pe retro

**Files:**
- Create: `frontend/src/components/CorziHero.jsx` (din `redesign-atelier`, cu textele retro)
- Create: `frontend/src/components/CorziHero.module.css` (rescris pe paleta retro)
- Modify: `frontend/src/pages/InstrumentePage.jsx` (secțiunea „Hero Banner Magazin” înlocuită cu `<CorziHero />`)
- Modify: `frontend/src/pages/InstrumentePage.module.css` (se șterg `.hero-banner`, `::before`, `::after`, `.hero-content*`, `.hero-pill`, `.hero-accent`, `.header-stats`, `.stat-highlight` și regulile lor din `@media`)

**Interfaces:**
- Produces: `export default function CorziHero({ total, active, loading })`. `total` și `active` sunt numere, `loading` e boolean. Cheia `localStorage` pentru Mut: `"armonico-sunet-mut"` (`"1"` sau `"0"`).

- [ ] **Step 1: Verificarea care trebuie să pice înainte**

Pe http://localhost:8081/ rulează în `browser_evaluate`:
```js
() => ({
  corzi: document.querySelectorAll('button[aria-label^="Coarda "]').length,
  soare: !!document.querySelector('[class*="heroBanner"]')
})
```
Expected acum: `{ corzi: 0, soare: true }`.

- [ ] **Step 2: Creează `CorziHero.jsx`**

Pornește din `git show redesign-atelier:frontend/src/components/CorziHero.jsx`: păstrează `CORZI`, `sintetizeazaCoarda`, `mutInitial`, ascultătorul de taste și handler-ele de pointer. Partea de text se înlocuiește cu cea din hero-ul retro de pe `main`, la fel ca acolo:
- eticheta „Colecția Nouă 2026”;
- `<h2>Sunetul <span>prinde viață</span></h2>`;
- paragraful „Explorează instrumente muzicale profesionale atent selectate. Adaugă-le în coș și verifică disponibilitatea în timp real.”;
- statistica „Avem X instrumente, dintre care Y în stoc”.

Butonul Mut nu are `aria-pressed`: textul e „Mut” sau „Pornește sunetul”, iar starea activă se marchează vizual cu clasa `.mut-activ`.

- [ ] **Step 3: Scrie `CorziHero.module.css` pe paleta retro**

- Layout: două coloane, `minmax(0, 0.9fr) minmax(0, 1.1fr)`, și o singură coloană sub `900px`.
- Textul: stilurile retro existente din `main`, mutate din `InstrumentePage.module.css` (pastila muștar cu contur, titlul Righteous cu `text-shadow` muștar, accentul portocaliu, statistica în chenar punctat maro).
- Placa: nuc închis cu fibră (`repeating-linear-gradient` peste un gradient maro-roșcat în jurul `#8a4b22`/`#a35a28`), `border: 2px solid var(--ink)`, colțuri `14px`, `box-shadow: 5px 5px 0 var(--ink)`. Varianta întunecată e un nuc mai închis, pe `:root[data-theme="dark"]` și pe `@media (prefers-color-scheme: dark)` cu `:root:not([data-theme="light"])`.
- Corzile: gradient auriu-muștar (`#fff4d6` → `var(--mustar)` → `var(--maro)`); notele în crem (`#fbe7c4`).
- Rândul unei corzi: `grid-template-columns: 2.4rem 1fr 1.6rem`. Cuiul e `position: absolute`, deci nu ocupă o coloană.
- Butonul unei coarde: `touch-action: manipulation`. Vibrația și `@media (prefers-reduced-motion: reduce)` rămân ca în `redesign-atelier`.
- Butonul Mut: pastilă retro (contur `2px var(--ink)`, `var(--shadow-retro)`); `.mut-activ` are fundal `var(--accent)`.

- [ ] **Step 4: Rulează verificarea și testele din Review Focus**

`browser_evaluate` pe http://localhost:8081/:
```js
async () => {
  const sleep = (ms) => new Promise((s) => setTimeout(s, ms));
  const r = {};
  r.corzi = document.querySelectorAll('button[aria-label^="Coarda "]').length;            // 6
  r.soare = !!document.querySelector('[class*="heroBanner"]');                            // false
  r.touch = getComputedStyle(document.querySelector('button[aria-label^="Coarda "]')).touchAction; // "manipulation"
  // tasta 1 într-un câmp nu ciupește
  document.querySelector('button[aria-controls="panou-formular"]').click(); await sleep(100);
  const fir = () => document.querySelector('button[aria-label^="Coarda Mi grav"] span').className;
  const inainte = fir();
  const pret = document.getElementById('form-pret'); pret.focus();
  pret.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); await sleep(50);
  r.tastaInCamp = fir() === inainte;                                                       // true
  // tasta 1 în afara câmpurilor ciupește
  pret.blur(); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); await sleep(50);
  r.tastaInPagina = /vibreaza/.test(fir());                                               // true
  // Mut se ține minte
  [...document.querySelectorAll('button')].find((b) => b.textContent === 'Mut').click(); await sleep(50);
  r.mutSalvat = localStorage.getItem('armonico-sunet-mut');                                // "1"
  return r;
}
```
Apoi reîncarcă pagina și confirmă că butonul se numește „Pornește sunetul”. Apasă-l o dată, ca să revină la „Mut”. Lint, build și consola fără erori noi (în afară de `favicon.ico` 404, care exista deja). Captură de ecran a hero-ului în ambele teme.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/CorziHero.jsx frontend/src/components/CorziHero.module.css frontend/src/pages/InstrumentePage.jsx frontend/src/pages/InstrumentePage.module.css
git commit -m "Retro: hero cu corzi care suna"
```

---

### Task 2: Ferestre accesibile, formularul de livrare și coșul

**Files:**
- Create: `frontend/src/components/useDialog.js` (copiat din `redesign-atelier`, neschimbat)
- Modify: `frontend/src/components/CartDrawer.jsx`, `CheckoutModal.jsx`, `OrdersModal.jsx`
- Modify: `frontend/src/components/CartDrawer.module.css`, `CheckoutModal.module.css`, `OrdersModal.module.css`

**Interfaces:**
- Produces: `export default function useDialog(isOpen: boolean, onClose: () => void): React.RefObject<HTMLElement>`. Ref-ul se pune pe panoul ferestrei, care are `tabIndex={-1}`.
- Id-uri de titlu: `cos-titlu`, `checkout-titlu`, `comenzi-titlu`. Id-uri de eroare: `nume-eroare`, `telefon-eroare`, `oras-eroare`, `adresa-eroare`.

- [ ] **Step 1: Verificarea care trebuie să pice înainte**

Deschide coșul și rulează `() => !!document.querySelector('[role=dialog]')`. Expected: `false`.

- [ ] **Step 2: Aplică modificările**

- **Toate cele trei ferestre:** `useDialog` apelat înaintea lui `if (!isOpen) return null`. Pe panou: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` și `tabIndex={-1}`. În CSS, panoul primește `outline: none` (focusul e programatic), zona care se derulează primește `overscroll-behavior: contain`, iar `transition: all 0.2s ease` devine `background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease`.
- **`CartDrawer`:**
  - „Golește tot coșul” cere `window.confirm`. Mesajul e „Golești coșul? Se scot toate cele N instrumente.”, iar pentru un singur instrument „Golești coșul? Se scoate instrumentul din el.”
  - `.cart-item-details` primește `min-width: 0`, iar `.cart-item-name` primește `overflow-wrap: anywhere`.
  - Poza primește `width="65" height="65"`.
- **`CheckoutModal`:**
  - Câmpurile primesc `name` și `autoComplete`: `name`, `tel`, `email` (cu `spellCheck={false}`), `address-level2`, `street-address`. Observațiile primesc `off`.
  - `aria-invalid` și `aria-describedby` spre id-urile de eroare.
  - La validare eșuată, focusul merge pe primul câmp greșit, în ordinea `nume`, `telefon`, `oras`, `adresa`.
  - „GRATUIT” devine „Gratuit”, iar „Se procesează comanda...” devine „Se procesează comanda…”.
  - Miniatura primește `width="44" height="44"`.

- [ ] **Step 3: Rulează verificarea**

`browser_evaluate`, cu un produs adăugat în coș:
1. Deschide coșul. Expected: `[role=dialog]` cu `aria-labelledby="cos-titlu"`, focusul în fereastră.
2. Apasă Escape. Expected: fereastra s-a închis și focusul a revenit pe butonul „Coș”.
3. **Review Focus 2.** Deschide finalizarea, scrie „Ana Test” în `#nume`, apasă Escape, apoi redeschide. Expected: `#nume` are tot „Ana Test”.
4. Trimite formularul cu `#nume` gol. Expected: `document.activeElement.id === "nume"` și `aria-describedby="nume-eroare"`.
5. „Golește tot coșul” cu `window.confirm` înlocuit să întoarcă `false`. Expected: produsele rămân. Apoi cu `true`. Expected: coșul e gol.

Lint și build trebuie să treacă fără erori.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/useDialog.js frontend/src/components/CartDrawer.jsx frontend/src/components/CheckoutModal.jsx frontend/src/components/OrdersModal.jsx frontend/src/components/CartDrawer.module.css frontend/src/components/CheckoutModal.module.css frontend/src/components/OrdersModal.module.css
git commit -m "Retro: ferestre accesibile, formular de livrare, confirmare la golirea cosului"
```

---

### Task 3: Card, formularul de adăugare și pozele

**Files:**
- Modify: `frontend/src/components/InstrumentCard.jsx`, `InstrumentCard.module.css`
- Modify: `frontend/src/components/InstrumentForm.jsx`
- Modify: `frontend/src/pages/InstrumentDetaliuPage.jsx`, `InstrumentDetaliuPage.module.css`

**Interfaces:**
- Consumes: nimic din task-urile anterioare.
- Produces: clasa `.epuizat-toggle` (`styles.epuizatToggle`) pe `<label>` în jurul bifei cu `data-testid="item-toggle"`.

- [ ] **Step 1: Verificarea care trebuie să pice înainte**

```js
() => document.querySelector('[data-testid=item-toggle]').closest('label')?.textContent.trim()
```
Expected acum: `undefined`.

- [ ] **Step 2: Aplică modificările**

- **Card:**
  - Bifa iese din `.instrument-main` și intră în rândul `.tags`, într-un `<label className={styles.epuizatToggle}>` cu textul „Epuizat”, aliniat la dreapta (`margin-left: auto`).
  - `aria-label` și `data-testid="item-toggle"` rămân pe `<input>`. Titlul (link) rămâne în afara etichetei.
  - Stil retro: Nunito 700, `0.82rem`, culoarea textului de pe Polaroid. La hover, fundal crem-închis. Pe `.done`, culoarea `#b23a2b`.
  - Poza primește `width="600" height="600"`. `.product-img` are deja `height: 100%`.
- **Formularul de adăugare:**
  - `name` pe câmpuri: `nume`, `categorie`, `pret`, `brand_id`, `descriere`, `imagine`, `epuizat`.
  - `autoComplete="off"` pe `nume`, `pret` și `descriere`.
  - Previzualizarea primește `width="96" height="96"`.
  - „Se salvează...” devine „Se salvează…”.
- **Pagina de detaliu:**
  - Poza primește `width="800" height="800" fetchPriority="high"`, iar `.image, .placeholder` primesc `height: auto`.
  - „Se încarcă instrumentul...” devine „Se încarcă instrumentul…”.

- [ ] **Step 3: Rulează verificarea**

1. Pe catalog: eticheta are textul „Epuizat”. Clic pe eticheta celui de-al doilea card. Expected: bifa e bifată și cardul are clasa `done`. Clic din nou, ca să revină. `label.contains(link)` trebuie să fie `false`.
2. Pe `/instrumente/1`: raportul lățime/înălțime al pozei, `img.clientWidth / img.clientHeight`, e `1`.
3. Captură a cardurilor în ambele teme.

Lint și build trebuie să treacă fără erori.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/InstrumentCard.jsx frontend/src/components/InstrumentCard.module.css frontend/src/components/InstrumentForm.jsx frontend/src/pages/InstrumentDetaliuPage.jsx frontend/src/pages/InstrumentDetaliuPage.module.css
git commit -m "Retro: eticheta Epuizat pe card, campuri si poze cu dimensiuni"
```

---

### Task 4: Reguli globale, antet și „Sari la conținut”

**Files:**
- Modify: `frontend/index.html`, `frontend/src/index.css`, `frontend/src/components/Layout.jsx`, `frontend/src/components/Layout.module.css`
- Modify: `frontend/src/auth/ProtectedRoute.jsx`, `frontend/src/pages/InstrumentePage.jsx`, `frontend/src/pages/LoginPage.jsx`, `frontend/src/pages/RegisterPage.jsx` (doar „...” → „…”)

**Interfaces:**
- Produces: clasa globală `.skip-link`; `<main id="continut" tabIndex={-1}>`.

- [ ] **Step 1: Verificarea care trebuie să pice înainte**

```js
() => ({ skip: !!document.querySelector('.skip-link'), cs: getComputedStyle(document.documentElement).colorScheme })
```
Expected acum: `{ skip: false, cs: "normal" }`.

- [ ] **Step 2: Aplică modificările**

- **`index.html`:** două `<meta name="theme-color">`: `#f4e9d4` pentru `(prefers-color-scheme: light)` și `#21150f` pentru `dark` (fundalurile retro).
- **`index.css`:**
  - `color-scheme: light dark` pe `:root`, `light` pe `[data-theme="light"]` și `dark` pe `[data-theme="dark"]`.
  - `text-wrap: balance` pe `h1`–`h4`.
  - Bloc `touch-action: manipulation` și `-webkit-tap-highlight-color: rgba(224, 165, 38, 0.25)` pe `a, button, input, select, textarea, label`.
  - `.skip-link`: fundal `var(--accent)`, ascuns sus, vizibil la `:focus-visible`.
  - `main { scroll-margin-top: 5rem }`.
  - `.form-input:focus` devine `:focus-visible`.
  - `select` cu `background-color` și `color` explicite.
  - Un bloc `prefers-reduced-motion` care oprește tranzițiile și animațiile (`animation-duration` și `animation-iteration-count: 1`).
- **`Layout.jsx`:**
  - `<a href="#continut" className="skip-link">Sari la conținut</a>`, primul element.
  - `main` primește `id="continut"` și `tabIndex={-1}`, iar `Layout.module.css` primește `.main:focus { outline: none }`.
  - Butonul de temă pierde `aria-pressed`.
  - `handleTema` actualizează `content` pe toate `meta[name="theme-color"]`: `#21150f` pe dark, `#f4e9d4` pe light.
- **Celelalte fișiere:** „...” devine „…” în mesajele de încărcare.

- [ ] **Step 3: Rulează verificarea**

1. Expected: `{ skip: true, cs: "light dark" }`.
2. După „Mod întunecat”: `colorScheme === "dark"` și `theme-color` e `#21150f`.
3. Tab de la începutul paginii: primul element focusat e „Sari la conținut”, care devine vizibil.
4. `grep -rn '\.\.\."' frontend/src --include=*.jsx` nu mai găsește mesaje de încărcare.

Lint și build trebuie să treacă fără erori.

- [ ] **Step 4: Commit**

```bash
git add frontend/index.html frontend/src/index.css frontend/src/components/Layout.jsx frontend/src/components/Layout.module.css frontend/src/auth/ProtectedRoute.jsx frontend/src/pages/InstrumentePage.jsx frontend/src/pages/LoginPage.jsx frontend/src/pages/RegisterPage.jsx
git commit -m "Retro: tema, Sari la continut, reguli globale de accesibilitate"
```

---

### Task 5: Contrast și verificarea finală

**Files:**
- Modify (doar dacă o culoare pică): `frontend/src/index.css` și/sau modulul CSS în care e folosită culoarea
- Modify: `.gitignore` (linia `.superpowers/`, deja în lucru)

- [ ] **Step 1: Calculează contrastul**

Scriptul de contrast WCAG (luminanță relativă, `(L1 + 0.05) / (L2 + 0.05)`) rulează pe perechile text/fundal din paleta retro, în ambele teme:
- `--text`, `--muted` și `--accent` pe `--bg` și `--card`;
- textul butoanelor pe `--accent` și `--mustar`;
- badge-urile de categorie;
- notele și cifrele corzilor pe placa de nuc, în ambele teme (Review Focus 4);
- `--mare` pe `--error-bg`.

Prag: 4,5:1. Fiecare pereche care pică se închide sau se deschide minim, până trece. Schimbările se notează pentru raportul final.

- [ ] **Step 2: Verificarea finală**

- `diff <(git grep -ho 'data-testid="[a-z_-]*"' main -- frontend/src | sort) <(grep -rho 'data-testid="[a-z_-]*"' frontend/src | sort)` nu afișează nimic.
- Lint și build trec fără erori.
- Capturi de ecran în ambele teme: catalog, detaliu, coș, finalizare, comenzi, login, Despre, 404. Consola nu are erori noi.

- [ ] **Step 3: Commit**

```bash
git add frontend/src .gitignore
git commit -m "Retro: contrast verificat"
```
