# Jurnal AI - Etapa 9: Backend propriu (Node.js și Express)

## 1. Scopul utilizării AI
Am utilizat asistentul AI (Claude Code) pentru:
- Citirea ghidurilor Etapelor 9 și 10 și identificarea punctelor în care proiectul meu diferă de exemplul TaskFlow (comenzi, poze base64, marcă).
- Scrierea serverului Express (rute, validare, tratarea erorilor) și adaptarea frontendului.
- Testarea rutelor cu `curl` și a aplicației în browser (Playwright).

## 2. Prompt-uri principale folosite
- *"Salut vreau sa continuam proiectul cu etapele 9 si 10, vreau sa mi pui intrebari in legatura cu ele, ca sa am integrarea proprie"*
- Asistentul m-a întrebat ce facem cu comenzile, cu pozele și cu ordinea din catalog; am ales variantele de mai jos.

## 3. Decizii luate și motivul lor
- **Comenzile trec și ele prin serverul propriu:** `json-server` servea și `/comenzi`, deci am scris și ruta `routes/comenzi.js`.
- **Serverul recalculează comanda:** clientul trimite doar `{ id, cantitate }` și datele de livrare. Prețul, numele, totalul și numărul comenzii vin de la server; instrumentele epuizate sau inexistente sunt refuzate cu 400. Altfel, oricine putea trimite prin `curl` o comandă cu prețul 1 RON. Eroarea apare acum în fereastra de checkout (înainte era doar `console.warn`), iar simularea cu `setTimeout` a dispărut.
- **Pozele rămân base64:** `express.json({ limit: "2mb" })`, pentru că limita implicită de 100 KB ar fi respins orice poză. Serverul acceptă doar `data:image/jpeg|png|webp;base64,...` (max 1 MB) sau căile `/images/...` ale pozelor din catalog, deci nu se poate salva un `javascript:` sau alt text arbitrar în `src`.
- **Prețul este număr întreg**, atât pe server cât și în formular, ca să se potrivească cu coloana `INT` din Etapa 10.
- **`store.js` separat de rute:** ambele routere (instrumente și comenzi) folosesc aceleași date în memorie; comenzile au nevoie de prețurile din catalog.
- **Erori de JSON:** un corp stricat dă 400 („Corpul cererii nu este JSON valid”), un corp prea mare dă 413, nu 500.

## 4. Ce am preluat și cum am adaptat
- Din ghid: structura `backend/` (`server.js`, `app.js`, `validation.js`, `routes/`), `gasesteIndex`, `parseId`, lista albă de câmpuri, ordinea middleware → rute → 404 → handler de erori, `/health`, citirea `body.error` în `api.js`.
- Adaptat: `/tasks` → `/instrumente`, `PRIORITATI` → `CATEGORII`, mesajul de 404 „Instrumentul nu există”, validări pentru preț, marcă, descriere, poză și pentru comenzi (telefon, email, adresă, metodă de plată, cantități).
- Frontend: șters `db.json`, scriptul `api` și pachetul `json-server` (`npm install` a actualizat `package-lock.json`); textele care pomeneau `db.json` / `npm run api` au fost actualizate.

## 5. Verificare și testare
- `curl`: listă 200, POST valid 201 (câmpurile `id`, `user_id` trimise de client sunt ignorate), POST `{}` și titlu gol 400, PATCH 200, PATCH gol 400, DELETE 204, apoi GET 404; `/instrumente/abc` și `/instrumente/1 OR 1=1` → 400; rută necunoscută 404; antetul `Access-Control-Allow-Origin: http://localhost:5173`.
- Comenzi: prețul falsificat este ignorat (total recalculat), articolele duplicate se adună, instrumentul epuizat și cel inexistent → 400.
- Poze: 1,2 MB base64 acceptată (201), 3 MB → 413, `javascript:alert(1)` → 400.
- Browser: testele din Etapa 7 (validare, adăugare, bifare, ștergere, reîncărcare), pagina `/instrumente/999` afișează „Instrumentul nu există”, comanda plasată apare în istoric, iar o comandă cu un instrument epuizat între timp afișează eroarea serverului. Fără erori CORS în consolă.
- `npm run lint` și `npm run build` în `frontend/` trec fără erori.
