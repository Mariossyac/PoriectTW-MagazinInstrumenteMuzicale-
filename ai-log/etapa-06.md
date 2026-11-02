# Jurnal AI - Etapa 6: Date de la un API (useEffect)

## 1. Scopul utilizării AI
Am utilizat asistentul AI pentru:
- Decuplarea completă a datelor din codul React și mutarea lor pe un server mock REST folosind `json-server@0.17.4`.
- Structurarea apelurilor de rețea într-un modul izolat `frontend/src/api.js`, conform bunelor practici.
- Implementarea celor trei stări fundamentale ale încărcării asincrone (încărcare, succes, eroare) în `App.jsx` cu `useEffect` și protecție împotriva efectelor dublate (`ignore = true`).
- Îmbunătățirea experienței utilizatorului prin adăugarea unui mecanism de reîncercare (buton „Reîncearcă conexiunea”) și a unui spinner vizual, păstrând în același timp compatibilitatea cu baremul didactic.

## 2. Prompt-uri principale folosite
- *"Te rog sa mi explici ce trebuie facut si sa mi dai mai multe variante de integrare pentru proiectul meu, ulterior iti voi alege eu o varianta"*
- *"Varianta 2 mi se pare potrivita"*

## 3. Ce am preluat și cum am adaptat
- **Mock REST Server:** Am instalat dependența de dezvoltare `json-server@0.17.4` și am configurat scriptul `"api": "json-server --watch db.json --port 3001"` în `frontend/package.json`.
- **Datele în `db.json`:** Am creat fișierul `frontend/db.json` cu colecția `"instrumente"` formată din 9 produse diverse (corzi, clape, percuție, suflat).
- **Modulul API (`src/api.js`):** Am definit funcția asincronă `fetchInstrumente()`, singurul loc din aplicație unde este invocat `fetch`, citind URL-ul de bază din variabila de mediu `VITE_API_URL` (cu fallback pe `http://localhost:3001`).
- **Gestionarea stărilor în `App.jsx`:**
  - Am setat `useState([])` pentru lista inițială de instrumente.
  - Am adăugat stările `loading` și `error`.
  - Am implementat efectul secundar cu `useEffect`, funcția internă `load()` cu blocuri `try/catch/finally` și curățarea efectului prin `ignore = true`.
- **Interfață și stiluri (`App.css`):**
  - Am adăugat variabilele de culoare `--error-bg` și `--error-border` pentru ambele teme (light și dark).
  - Am stilizat mesajul de încărcare `.info` și mesajul explicit de eroare `.error`.
  - Am adăugat butonul de retry `.retry-btn` pentru remedierea rapidă a erorilor de conectare.

## 4. Verificare și testare manuală
- **Verificare rută API:** Rularea `npm run api` deschide serverul pe portul 3001, iar accesarea `http://localhost:3001/instrumente` returnează datele corecte în format JSON.
- **Verificare stare de eroare:** Oprirea serverului `json-server` afișează imediat mesajul de eroare stilizat `.error`: *"Nu am putut încărca datele: Failed to fetch. Rulează npm run api?"*.
- **Verificare stare de așteptare:** Pornirea serverului cu `--delay 4000` demonstrează afișarea indicatorului și a textului de așteptare `.info`.
- **Verificare build și linter:** Rularea `npm run build` și `npm run lint` se finalizează cu succes, fără erori de sintaxă sau avertismente.

