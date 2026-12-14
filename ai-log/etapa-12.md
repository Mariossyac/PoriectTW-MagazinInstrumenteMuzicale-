# Jurnal AI - Etapa 12: Containerizare (Docker Compose)

## 1. Scopul utilizării AI
Am utilizat asistentul AI (Claude Code) pentru:
- Citirea ghidului Etapei 12 și compararea lui cu starea proiectului (compose doar cu baza de date, numele `armonico`, `database/Dockerfile` propriu).
- Scrierea fișierelor Docker pentru backend și frontend, a configurării nginx și a noului `docker-compose.yml`.
- Testul de pornire de la zero, pe o copie curată a proiectului, și verificarea în browser (Playwright).

## 2. Prompt-uri principale folosite
- *"Asta e etapa urmatoare, explica mi ce vrei sa faci"* → asistentul a prezentat planul adaptat la ARMONICO și întrebarea despre dezvoltarea locală (portul bazei).
- *"Da"* → implementarea planului, cu fișierul local `docker-compose.override.yml`.

## 3. Decizii luate și motivul lor
- **Am păstrat `build: ./database`** în loc de `image: mariadb:11.4`: imaginea proprie conține corecția din Etapa 10 pentru eroarea TLS a clientului MariaDB la prima pornire.
- **Numele rămân ale proiectului:** containerele `armonico-db`, `armonico-backend`, `armonico-frontend`, baza `armonico` (la fel ca în `schema.sql`).
- **Portul 3306 nu se mai publică** în `docker-compose.yml`: pe un calculator unde portul e ocupat, pornirea ar eșua. Pentru dezvoltarea cu `npm run dev`, portul se publică dintr-un `docker-compose.override.yml` local, trecut în `.gitignore`, pe care compose îl citește automat.
- **`.env.example` pornește aplicația așa cum este** (inclusiv un `JWT_SECRET` de peste 32 de caractere), pentru că verificarea automată îl copiază direct; `DB_PORT` a fost scos, nu mai este folosit de compose.
- **`.env` local completat** cu `JWT_SECRET` (cel din `backend/.env`) și cu porturile, altfel compose refuza pornirea (`required variable JWT_SECRET is missing`).

## 4. Ce am preluat și cum am adaptat
- Din ghid, aproape neschimbate: reîncercările din `server.js`, `backend/Dockerfile` (`npm ci --omit=dev`, `USER node`), `frontend/Dockerfile` în doi pași cu `ARG VITE_API_URL`, `nginx.conf` cu `try_files` și cache pentru `/assets/`, fișierele `.dockerignore`, structura serviciilor cu `depends_on: condition: service_healthy` și `${VAR:?mesaj}` pentru secrete.
- Adaptat: `taskflow` → `armonico`, serviciul `db` construit din `./database`, ruta de detaliu este `/instrumente/:id` (nu `/tasks/:id`), README în română, cu secțiunea pentru dezvoltarea locală.

## 5. Verificare și testare
- Copie curată (doar fișierele care ajung pe Git: fără `.env`, `node_modules`, override), `cp .env.example .env`, `docker compose up --build -d`: cele trei servicii pornite, baza `healthy`, backendul scrie „Conectat la MariaDB” și „API pornit pe portul 3001”.
- Portul 8080 era ocupat pe calculatorul meu de alt program, deci testul a rulat cu `FRONTEND_PORT=8081` în `.env` (exact scenariul „port is already allocated” din ghid); `CORS_ORIGIN` a urmat automat portul.
- `curl`: `/` și `/instrumente/5` pe nginx → 200 cu `index.html`; `/assets/*.js` cu `Cache-Control: public, immutable`; `GET /instrumente` fără token → 401; preflight CORS acceptă originea frontendului; ilustrațiile `/images/instrument-10.svg` → 200.
- Containerul backend rulează ca `node` (`docker exec ... whoami`); imaginea frontendului are 87 MB și nu conține Node.
- Browser: autentificare cu `ana@armonico.local` pe portul frontendului; un instrument adăugat (id 110), apoi `docker compose down` și `up -d`: instrumentul și contul au rămas; reîncărcarea directă a `/instrumente/110` afișează pagina de detaliu, fără 404 și fără erori în consolă.
