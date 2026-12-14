# Retro anii '70 cu corzi care sună

Data: 2026-12-14 · Branch: `retro-corzi` (din `main`)

## De ce

Redesignul „atelier de lutier” (branch `redesign-atelier`) a ieșit prea sobru: lipsesc culorile calde din designul retro. Partea care a plăcut sunt corzile care sună din hero. Din trei direcții calde arătate ca machete, a fost aleasă **A: retro anii '70 exact ca pe `main`, cu corzile în locul apusului de soare**.

## Obiective

- Designul retro de pe `main` rămâne neschimbat: fundal crem, portocaliu ars, muștar, maro, fonturile Righteous și Nunito, contururi groase, umbre „tipărite”, butoane pastilă, logo cu disc de vinil, dungile anilor '70, poze Polaroid cu bandă adezivă, prețul scris pe card și tema întunecată maro-ciocolată.
- Hero-ul catalogului: apusul de soare din arcuri dispare. În locul lui vin cele 6 corzi (Mi La Re Sol Si Mi) pe o placă de nuc închis, cu ramă groasă și umbră plină, în stilul retro.
- Titlul hero-ului rămâne „Sunetul prinde viață”, la fel ca textul și statisticile de acum (propunere acceptată).
- Reparațiile din verificarea după regulile Vercel se păstrează și pe retro.

## Ce nu intră

- Nimic din aspectul de lutier: rozeta, eticheta kraft, fonturile Alegreya, paleta de hârtie de calc, butoanele sobre.
- Nicio schimbare în backend sau în baza de date.

## Ce n-are voie să se întâmple

- Să dispară sau să se schimbe vreun `data-testid` (verificarea automată depinde de ele).
- Sunet fără un gest al utilizatorului (nimic nu cântă singur).
- Ștergerea de pe card să ceară confirmare: testele Etapei 7 apasă `item-delete` și se așteaptă ca produsul să dispară imediat.

## Corzile (comportament, ca pe `redesign-atelier`)

- Se ciupesc cu clic, trăgând mouse-ul peste ele sau cu tastele 1–6 (nu când utilizatorul scrie într-un câmp).
- Sunet Karplus-Strong generat în browser. Contextul audio se creează la primul gest. Butonul Mut se ține minte în `localStorage`.
- Vibrația e o animație de `transform` care se stinge. Cu „mișcare redusă” activă, vibrația dispare și sunetul rămâne.
- Pe ecrane tactile, pagina se poate derula și peste corzi (`touch-action: manipulation`).
- Aspect retro: placă de nuc închis cu fibră, ramă groasă cu umbră plină, corzi aurii-muștar, note în Righteous sau Nunito italic, cuie de metal.

## Reparațiile păstrate (din `redesign-atelier`)

1. Ferestrele (coș, finalizare comandă, comenzi): rol de dialog, titlu legat, Escape le închide, focusul intră în fereastră și revine pe butonul care a deschis-o, `overscroll-behavior: contain` (hook-ul `useDialog.js`).
2. Formularul de livrare: `name` și `autoComplete` pe câmpuri, erori legate prin `aria-describedby` și `aria-invalid`, focus pe primul câmp greșit.
3. Formularul de adăugare: `name` pe câmpuri, `autoComplete="off"`.
4. Eticheta vizibilă „Epuizat” lângă bifa de pe card, cu eticheta și căsuța ca o singură zonă de clic; titlul rămâne în afara etichetei.
5. Confirmare la „Golește tot coșul”.
6. Link „Sari la conținut”; `main` cu `id="continut"`.
7. Butonul de temă fără `aria-pressed` (textul spune deja ce face). `color-scheme` pentru ambele teme, `theme-color` în `index.html`, actualizat la schimbarea temei.
8. `transition: all` înlocuit cu proprietăți explicite. Animațiile se opresc și ele la „mișcare redusă”, nu doar tranzițiile.
9. „...” devine „…” în mesajele de încărcare; „GRATUIT” devine „Gratuit”; titluri cu `text-wrap: balance`.
10. Poze cu `width` și `height`; poza de detaliu cu `fetchPriority="high"` (și `height: auto` în CSS, ca să-și păstreze proporția).
11. Nume lungi în coș: `min-width: 0` și rupere pe rânduri.
12. `touch-action: manipulation` și `-webkit-tap-highlight-color` pe elementele interactive.
13. Verificarea contrastului WCAG AA (4,5:1 pentru text normal) pe paleta retro, în ambele teme. Orice culoare care pică se închide cât e nevoie; schimbările se raportează.

Emoji-urile rămân cum sunt pe `main` (🛒, 🎵 etc.), pentru că fac parte din designul retro ales.

## Variante cântărite

1. **Branch nou din `main` și reparații aduse de mână** (aleasă): pornește din exact designul ales, iar istoricul arată ce s-a adăugat. Partea delicată: reparațiile sunt amestecate cu stilul de lutier în aceleași fișiere.
2. Continuat pe `redesign-atelier`, cu stilurile din `main` puse înapoi: componentele de acolo depind de designul de lutier (rozeta, eticheta kraft, clase noi), deci ar fi de curățat mai mult decât s-ar câștiga.
3. Anularea commit-ului de redesign cu `git revert`: commit-urile ulterioare ating aceleași linii, deci ar fi conflicte în aproape fiecare fișier.

`redesign-atelier` rămâne neatins.

## Lăsat la latitudinea celui care construiește

- Nuanțele exacte ale plăcii de nuc și ale corzilor în cele două teme, în paleta retro.
- Fontul notelor de lângă corzi (Righteous sau Nunito italic), după cum arată mai bine la dimensiune mică.
- Unde stă exact butonul Mut și textul de indicații sub placă.

## Verificare

- Lint și build fără erori; lista de `data-testid` identică cu `main`.
- În browser: catalog, detaliu, coș, finalizare, comenzi, login, Despre, 404, în ambele teme. Corzile la clic și la tastele 1–6, fără erori în consolă. Escape și focusul în ferestre, focus pe primul câmp greșit, „Epuizat”, confirmarea la golirea coșului.
- Contrastul calculat pentru textele paletei retro.
