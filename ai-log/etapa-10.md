# Jurnal AI - Etapa 10: Persistență și CRUD complet (MariaDB)

## 1. Scopul utilizării AI
Am utilizat asistentul AI (Claude Code) pentru:
- Adaptarea schemei din ghid (TaskFlow) la magazinul de instrumente și scrierea `database/schema.sql`.
- Evaluarea schemei de la proiectul de Baze de date (dacă o putem refolosi).
- Mutarea rutelor din memorie pe MariaDB, editarea din pagina de detaliu și formularul refolosibil.
- Testarea cu `curl`, în baza de date și în browser (Playwright), inclusiv persistența după reporniri.

## 2. Prompt-uri principale folosite
- Răspunsurile la întrebările asistentului: ENUM = `categorie`, a doua tabelă = `branduri`; comenzile în tabele relaționale; pozele rămân base64; marca aleasă dintr-un select; serverul recalculează comenzile; catalogul ordonat cu instrumentele în stoc primele.
- *"Eu am o baza de date deja facuta cu instrumente muzicale, de la proiectul de la baze de date, ce iti trebuie ca sa te conectezi la ea?"* → asistentul a explicat că verificarea automată pornește baza din `schema.sql` pe o clonă curată, deci o conexiune directă nu ar ajunge la evaluare.
- *"Folosesc MariaDB, [...] aici ai schema.sql si pastrezi ca crezi tu ca e ok, dar imi spui inainte"*

## 3. Decizii luate și motivul lor
- **Schema de la Baze de date nu a fost păstrată.** Ideea era asemănătoare (mărci, produse, comenzi cu preț unitar), dar: `categorie` era `VARCHAR` (fără ENUM), stocul era `INT` (fără BOOLEAN pentru bifa `epuizat`), `Detalii_Comanda.product_id NOT NULL` fără `ON DELETE` ar fi blocat ștergerea unui instrument comandat, FK-urile nu aveau reguli de ștergere, `Produse` nu avea `user_id` (necesar în Etapa 11), lipseau descrierea, poza, `created_at`, datele de livrare ale comenzii, `utf8mb4` și datele inițiale. Triggerul care scria în `user_log` pentru clientul 1 ar fi făcut să eșueze orice UPDATE dacă acel client nu exista.
- **`categorie` ENUM, `branduri` a doua tabelă:** filtrele și `constants.js` au rămas la fel; marca, care era text liber, a devenit cheie străină (`brand_id`, `ON DELETE SET NULL`), aleasă dintr-un select alimentat de `GET /branduri`.
- **Comenzi relaționale:** `comenzi` + `comanda_articole`. Numele și prețul se copiază la plasare, iar `instrument_id` devine `NULL` dacă instrumentul se șterge, deci istoricul rămâne corect. Scrierea se face într-o tranzacție, cu `SELECT ... FOR UPDATE` pe instrumente.
- **Pozele:** coloană `MEDIUMTEXT` pentru data URL-uri de până la 1 MB; pozele din catalog rămân căi `/images/...`.
- **PATCH doar cu câmpurile schimbate** din pagina de detaliu, ca o poză de 1 MB să nu fie trimisă din nou la fiecare salvare.
- **`timezone: "Z"` în pool:** containerul lucrează în UTC, iar `mysql2` citea `created_at` ca oră locală (decalaj de 2 ore, observat la testare).
- **`database/Dockerfile` (mariadb:11.4 + o setare de client):** la testele `down -v` / `up -d`, inițializarea imaginii MariaDB 11.4.14 a eșuat de 2 ori din ~8 cu „TLS/SSL error: certificate is not yet valid”. Scriptul imaginii rulează clientul `mariadb` imediat după ce serverul temporar își generează certificatul TLS, iar clientul 11.4 îl verifică și uneori îl refuză. Containerul repornea, sărea peste `schema.sql` și rămânea fără utilizator și tabele, deși era raportat `healthy`. Prima încercare, `--skip-ssl` pe server, a stricat comanda `docker compose exec db mariadb` din ghid (clientul cere TLS), deci am renunțat la ea. Soluția finală: clientul din container nu mai verifică certificatul (`ssl-verify-server-cert = OFF` în `/etc/mysql/conf.d`), serverul păstrează TLS. Fișierul este copiat în imagine printr-un `Dockerfile`, nu montat, pentru că MariaDB ignoră fișierele `.cnf` care apar „world-writable”, cum apar montările din Windows.

## 4. Ce am preluat și cum am adaptat
- Din ghid: `docker-compose.yml` (imagine fixată, volum, `healthcheck`, utilizator dedicat), cele două fișiere `.env` / `.env.example`, `db.js` cu pool, verificarea `SELECT 1` la pornire, `SELECT_TASK` → `SELECT_INSTRUMENT` cu `LEFT JOIN`, `mapTask` → `mapInstrument` (`Boolean(epuizat)`), `AND user_id = ?` cu utilizatorul demo, coloanele din PATCH luate doar din cheile validate, `ER_NO_REFERENCED_ROW_2` → 400, `Promise.all` pentru încărcarea în paralel, formularul refolosibil (`initial`, `onSubmit`, `submitLabel`, `resetDupaSalvare`, `arataStatus`), pagina de detaliu cu două moduri.
- Adaptat: `categorii` → `branduri`, `gata` → `epuizat`, `prioritate` → `categorie`; atribute noi `form-brand_id`, `form-epuizat`, `item-brand`, `detail-edit`, `detail-delete`; în `tw.json`: `"categories": "branduri"` și `brand_id` în `sample`.
- În plus față de ghid: ruta `/comenzi` pe două tabele, cu tranzacție; coșul se actualizează după editare sau ștergere; pagina urcă sus la schimbarea modului afișare/editare.

## 5. Verificare și testare
- Baza: `SHOW TABLES` (5 tabele), cele 4 chei străine din `information_schema`, `LEFT JOIN`-ul cu mărci și diacriticele corecte.
- `curl`: listă și detaliu cu `brand_nume`; POST valid 201 (`id`, `user_id` trimise de client ignorate); `brand_id: 99` → 400 „Marca nu există”; titlul `x'); DROP TABLE instrumente; --` salvat ca text (201), tabela există în continuare; `/instrumente/1 OR 1=1` → 400; PATCH cu `user_id` / `id` → 400 „Nimic de actualizat”; comandă validă cu total recalculat, comandă cu instrument epuizat → 400; ștergerea unui instrument comandat → 204, iar comanda păstrează articolul cu `id: null`.
- Persistență: instrumentul adăugat există după repornirea serverului și după `docker compose down` / `up -d`; după `down -v` / `up -d` dispare și revin cele 9 instrumente din `schema.sql`. Ciclul de resetare a fost repetat de 8 ori după remedierea TLS, fără niciun eșec.
- Browser: marca pe carduri, select cu „Fără marcă” + 12 mărci, adăugare (apare prima), bifare persistentă, editare (valori inițiale corecte, validare pe titlu gol, salvare cu marcă scoasă și stoc schimbat, rămâne după reîncărcare), ștergere cu confirmare și întoarcere la catalog. Fără erori CORS.
- `npm run lint` și `npm run build` în `frontend/` trec fără erori.
