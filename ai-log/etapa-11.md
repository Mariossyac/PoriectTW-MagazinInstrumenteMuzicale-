# Jurnal AI - Etapa 11: Autentificare (JWT)

## 1. Scopul utilizării AI
Am utilizat asistentul AI (Claude Code) pentru:
- Citirea ghidului Etapei 11 și identificarea deciziilor specifice magazinului (catalogul nu mai poate fi public, comenzile, datele demo).
- Importul datelor din baza de date a proiectului de Baze de date.
- Scrierea autentificării pe server (bcrypt, JWT, middleware, regula de proprietate) și în React (context, rute private, paginile de cont).
- Testarea cu `curl` și în browser (Playwright), cu doi utilizatori.

## 2. Prompt-uri principale folosite
- *"asta e etapa 11, pune mi intrebari daca este nevoie si hai sa incepem"*
- *"Vreau sa leg baza de date veche care are multe instrumente apoi o sa mai discutam"* → asistentul a pornit pentru scurt timp containerul vechi și a arătat că produsele erau generate cu Faker (nume ca „Door Elite”, mărci ca „Baker Ltd”); am ales importul cu nume reale și categoria nouă „accesorii”.
- Răspunsurile la întrebări: fiecare cont este propriul magazin; comenzile sunt pe cont, citite de pe server; instrumentele demo se împart pe categorii; coșul se păstrează la ieșirea din cont.

## 3. Decizii luate și motivul lor
- **Fiecare cont = magazinul lui.** Verificarea automată cere ca `GET /instrumente` fără token să răspundă 401 și ca doi utilizatori să vadă liste separate, deci catalogul nu mai poate fi public. Am prezentat asta ca pe un magazin per cont: un cont nou pornește cu stocul gol.
- **Date demo pe categorii:** Ana (`ana@armonico.local`) are corzi și accesorii (57), Bogdan (`bogdan@armonico.local`) clape, percuție și suflat (52), ambii cu parola `parola123` salvată ca hash bcrypt. În `schema.sql`, împărțirea se face cu un singur `UPDATE ... WHERE categorie IN (...)`, ușor de citit.
- **Comenzi pe cont:** coloana `user_id` în `comenzi` (cheie străină, `ON DELETE CASCADE`), rutele `/comenzi` protejate, fereastra „Comenzi” citește din baza de date (nu din `sessionStorage`). Un cont poate comanda doar instrumente proprii; ale altui cont apar ca inexistente.
- **Coșul se păstrează la ieșire** (alegerea mea); serverul refuză oricum instrumentele altui cont la plasarea comenzii.
- **`/branduri` rămâne publică:** lista de mărci este aceeași pentru toți și o folosește formularul.
- **Același timp de răspuns la autentificare:** în ghid, la un email inexistent nu se rulează `bcrypt.compare`, deci răspunsul vine mai repede și se poate afla ce conturi există. Se compară cu un hash fals; la testare, parolă greșită ≈ email inexistent ≈ 0,11 s.
- **Limită de 72 de octeți pentru parolă:** bcrypt ignoră ce este după 72 de octeți, deci o parolă mai lungă este refuzată cu un mesaj clar.
- **Importul din baza veche:** am păstrat numărul de produse (100), categoria și prețul; potrivirea s-a făcut pe rang (în fiecare categorie, cel mai ieftin produs vechi a primit cel mai ieftin model real), ca prețurile să rămână credibile. Mărcile existente și-au păstrat id-urile (`brand_id: 1` din `tw.json` este tot Yamaha). Stocul numeric vechi nu are coloană în aplicație; toate produsele vechi aveau stoc, deci sunt „în stoc”.

## 4. Ce am preluat și cum am adaptat
- Din ghid: `routes/auth.js` (register, login, me, `userPublic`, 409 la email duplicat), `middleware/auth.js` (`requireAuth`), verificarea `JWT_SECRET` în `server.js`, `req.user.id` în loc de `DEMO_USER_ID`, `api.js` cu token și ieșire automată la 401, `AuthContext`, `ProtectedRoute`, paginile de autentificare, atributele `login-email`, `login-password`, `login-submit`, `login-error`, `logout`.
- Adaptat: `/tasks` → `/instrumente` și `/comenzi`, conturile `@armonico.local`, texte în stilul aplicației, paginile de cont cu clasele de formular existente, antetul cu „Intră în cont” / „Cont nou” pentru vizitatori și nume + „Ieșire” + Comenzi + Coș pentru utilizatori.
- **Bug găsit la testare:** `ProtectedRoute` stă între `Layout` și pagini, iar `<Outlet />` intermediar nu transmite contextul primit de la `Layout` (funcțiile coșului); pagina de detaliu se oprea cu `Cannot destructure property 'onAddToCart'`. Rezolvare: `useOutletContext()` în `ProtectedRoute`, dat mai departe cu `<Outlet context={...} />`.

## 5. Verificare și testare
- `curl`: fără token, cu token invalid și cu un token semnat cu alt secret → 401; Ana vede 57 de instrumente (corzi, accesorii), Bogdan 52 (clape, percuție, suflat); Bogdan primește 404 la GET, PATCH și DELETE pe instrumentul Anei; un `user_id` trimis în corp este ignorat; parolă greșită și email inexistent → 401 cu același mesaj; înregistrare 201, email duplicat 409, date invalide 400; `/auth/me` 200 cu token, 401 fără; comenzile: Bogdan nu vede și nu poate citi comanda Anei (404) și nu poate comanda instrumentele ei.
- Baza de date: parolele apar doar ca hash `$2b$10$...`; serverul pornit cu `JWT_SECRET` gol sau scurt se oprește cu mesaj clar.
- Browser: pagina privată fără cont → `/login`; parolă greșită → „Email sau parolă greșită”; după autentificare revine la pagina cerută (`/instrumente/1`); reîncărcarea păstrează sesiunea; *Ieșire* șterge token-ul și trimite la `/login`; Bogdan vede alte instrumente și „Instrumentul nu există” pe un instrument al Anei; înregistrare cu parole diferite și cu email existent afișează erorile; un cont nou pornește cu lista goală și vede instrumentul adăugat. Fără erori în consolă.
- Observație despre testare: după trimiterea unui formular cu parolă, clicurile simulate de browserul de test nu mai ajungeau deloc în pagină (nici la un listener pe `window`), probabil din cauza ferestrei de salvare a parolei; cu un clic nativ sau cu token-ul setat direct, ieșirea din cont a funcționat de fiecare dată.
- `npm run lint` și `npm run build` în `frontend/` trec fără erori.
