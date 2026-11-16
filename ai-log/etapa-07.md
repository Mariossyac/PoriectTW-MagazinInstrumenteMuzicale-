# Jurnal AI - Etapa 7: Formular și validare

## 1. Scopul utilizării AI
Am utilizat asistentul AI (Claude Code) pentru:
- Analiza ghidului Etapei 7 și adaptarea lui la tema magazinului de instrumente muzicale.
- Identificarea punctelor în care trebuia să aleg eu (câmpul de stare, poziția formularului, câmpurile formularului).
- Scrierea formularului controlat, a funcțiilor CRUD din `api.js` și mutarea bifării și ștergerii pe server.
- Testarea automată în browser a scenariilor din pasul 7 (validare, adăugare, bifare, ștergere, server indisponibil).

## 2. Prompt-uri principale folosite
- *"Haide sa incepem cu etapa 7, daca exista lucruri unde crezi ca pot alege ceva opreste te si spune mi."*
- Am răspuns la întrebările asistentului: câmp nou `epuizat`, formular în coloana din stânga, câmpurile Nume + Categorie + Preț.
- *"Pune si loc in formular unde as putea pune poza, dar sa nu fie obligatoriu"* → am ales varianta upload din calculator.

## 3. Decizii luate și motivul lor
- **`inStoc` → `epuizat`:** checkbox-ul era bifat când produsul *nu* era în stoc (`checked={!inStoc}`), deci nu corespundea valorii din `db.json`. Verificarea automată bifează checkbox-ul și citește câmpul `done`, așa că am redenumit câmpul în `epuizat` (bifat = epuizat). Aspectul paginii a rămas identic, iar un instrument nou pornește cu `epuizat: false`, ca în ghid.
- **Formular în coloana din stânga:** ca în mockup-ul din Etapa 1 și în ghid; pe ecrane sub 900px panourile se așază unul sub altul.
- **Câmpuri:** nume (titlul), categorie (select), preț (validarea suplimentară: între 1 și 100.000 RON).
- **Poză opțională, din calculator:** fișierul este citit cu `FileReader` și transformat în data URL (base64), salvat în câmpul `imagine` din `db.json`. Am limitat tipurile la JPG/PNG/WEBP și dimensiunea la 1 MB, ca `db.json` să nu crească prea mult (json-server 0.17 acceptă cereri de până la 10 MB). Câmpul de tip `file` este singurul care nu poate fi controlat prin `value` în React (browserul nu permite setarea lui din cod), așa că se golește printr-un `ref`; poza aleasă stă însă în state. Fără poză, cardul folosește placeholder-ul 🎵 existent.

## 4. Ce am preluat și cum am adaptat
- **`api.js`:** funcția comună `request` (antet JSON, eroare la răspuns non-2xx, tratarea 204) și funcțiile `fetchInstrumente`, `createInstrument`, `updateInstrument`, `deleteInstrument`; `salveazaComanda` și `fetchComenzi` folosesc și ele `request`.
- **`InstrumentForm.jsx` (nou):** formular controlat cu `noValidate`, `e.preventDefault()`, validare cu mesaj în pagină, câmpul greșit marcat cu `aria-invalid`, buton dezactivat cu textul „Se salvează...”, golire doar după `await` reușit.
- **`App.jsx`:** `handleAdd` (fără `try`, ca eroarea să ajungă în formular), `handleToggle` și `handleDelete` trimit întâi cererea și pun în state obiectul întors de server. Un instrument marcat epuizat sau șters este scos și din coș. Lista rămâne pe ecran când o bifare/ștergere eșuează.
- **`InstrumentCard.jsx` / `InstrumentList.jsx`:** atributele `data-testid` din tabelul 7.3 (`item` cu `data-id`, `item-title`, `item-toggle`, `item-delete`, `empty`).
- **`tw.json`:** `resource: instrumente`, `title: nume`, `done: epuizat`, `sample: { categorie: suflat, pret: 1500 }`.
- **`App.css`:** layout pe două coloane (`1fr 2fr`), panoul formularului, buton dezactivat, câmp invalid. Am adăugat și stilurile `.info`, `.error`, `.retry-btn`, `.loading-spinner` și variabilele `--error-bg` / `--error-border`, care lipseau din Etapa 6.

## 5. Verificare și testare
Testele din pasul 7 au fost rulate automat în browser (Playwright), cu API-ul pornit cu `--delay 1500`:
- Formular gol → „Numele instrumentului este obligatoriu.”, câmpul marcat, **nicio cerere** în rețea.
- Preț `-5` → mesajul pentru interval, nicio cerere.
- Adăugare validă → butonul devine „Se salvează...” și dezactivat; elementul apare la final cu id-ul de la server (`id: 10`), formularul se golește; în `db.json` valorile sunt `categorie: "suflat"`, `pret: 1500`, `epuizat: false`.
- Bifare + reîncărcare → bifa rămâne. Ștergere + reîncărcare → elementul rămâne șters.
- Server indisponibil → eroarea apare în formular, textul introdus rămâne în câmpuri, butonul revine activ; o bifare eșuată afișează eroarea deasupra listei, iar lista rămâne pe ecran.
- Poză: un fișier `.txt` → „Imaginea trebuie să fie JPG, PNG sau WEBP.”; un PNG de 1,5 MB → „Imaginea are maximum 1 MB.”; o poză validă apare în previzualizare, se salvează, câmpul se golește după salvare și poza apare pe card și după reîncărcare. Un instrument adăugat fără poză afișează 🎵.
- `npm run lint` și `npm run build` trec fără erori. După teste, `db.json` a fost readus la datele inițiale.
