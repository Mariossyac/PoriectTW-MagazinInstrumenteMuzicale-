-- Schema ARMONICO Music Store, Etapa 11
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml).
-- Pentru a o rula din nou: docker compose down -v, apoi docker compose up -d

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS armonico
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE armonico;

DROP TABLE IF EXISTS comanda_articole;
DROP TABLE IF EXISTS comenzi;
DROP TABLE IF EXISTS instrumente;
DROP TABLE IF EXISTS branduri;
DROP TABLE IF EXISTS users;

-- Conturile: parola se salvează doar ca hash bcrypt, niciodată ca text
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- A doua tabelă: mărcile, alese din select-ul formularului (GET /branduri)
CREATE TABLE branduri (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

-- Tabela entității. categorie este ENUM: valorile sunt aceleași ca în
-- backend/src/validation.js și frontend/src/constants.js
CREATE TABLE instrumente (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  brand_id INT UNSIGNED NULL,
  nume VARCHAR(100) NOT NULL,
  categorie ENUM('corzi', 'clape', 'percutie', 'suflat', 'accesorii') NOT NULL,
  pret INT UNSIGNED NOT NULL,
  epuizat BOOLEAN NOT NULL DEFAULT FALSE,
  descriere VARCHAR(500) NULL,
  -- cale /images/... sau poză încărcată (data URL base64, max 1 MB)
  imagine MEDIUMTEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_instrumente_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_instrumente_brand
    FOREIGN KEY (brand_id) REFERENCES branduri (id) ON DELETE SET NULL,
  INDEX idx_instrumente_user (user_id)
);

-- Comenzile plasate din coș; totalul este calculat de server.
-- Fiecare comandă aparține contului care a plasat-o.
CREATE TABLE comenzi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  numar VARCHAR(20) NOT NULL UNIQUE,
  client_nume VARCHAR(100) NOT NULL,
  client_telefon VARCHAR(15) NOT NULL,
  client_email VARCHAR(255) NULL,
  client_oras VARCHAR(100) NOT NULL,
  client_adresa VARCHAR(255) NOT NULL,
  observatii VARCHAR(500) NULL,
  plata ENUM('card', 'ramburs') NOT NULL,
  total INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comenzi_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  INDEX idx_comenzi_user (user_id)
);

-- Articolele unei comenzi. Numele și prețul se copiază la plasare, ca istoricul
-- să rămână corect dacă instrumentul se modifică sau se șterge ulterior.
CREATE TABLE comanda_articole (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  comanda_id INT UNSIGNED NOT NULL,
  instrument_id INT UNSIGNED NULL,
  nume VARCHAR(100) NOT NULL,
  pret INT UNSIGNED NOT NULL,
  cantitate SMALLINT UNSIGNED NOT NULL,
  CONSTRAINT fk_articole_comanda
    FOREIGN KEY (comanda_id) REFERENCES comenzi (id) ON DELETE CASCADE,
  CONSTRAINT fk_articole_instrument
    FOREIGN KEY (instrument_id) REFERENCES instrumente (id) ON DELETE SET NULL
);

-- Date inițiale

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@armonico.local',
   '$2b$10$cc5td4T0bFbQxLZAn7TMROjI.ebjgAPxO0CUMDjbzy6byLLduBTUm'),
  (2, 'Bogdan Demo', 'bogdan@armonico.local',
   '$2b$10$cc5td4T0bFbQxLZAn7TMROjI.ebjgAPxO0CUMDjbzy6byLLduBTUm');

INSERT INTO branduri (id, nume) VALUES
  (1, 'Yamaha'),
  (2, 'Roland'),
  (3, 'Pearl'),
  (4, 'Fender'),
  (5, 'Korg'),
  (6, 'Meinl'),
  (7, 'Bach'),
  (8, 'Ibanez'),
  (9, 'Gibson'),
  (10, 'Casio'),
  (11, 'Kawai'),
  (12, 'Zildjian'),
  (13, 'Stentor'),
  (14, 'Gliga'),
  (15, 'Hora'),
  (16, 'Höfner'),
  (17, 'Mahalo'),
  (18, 'Cort'),
  (19, 'Squier'),
  (20, 'Epiphone'),
  (21, 'Taylor'),
  (22, 'Martin'),
  (23, 'Schlagwerk'),
  (24, 'Ludwig'),
  (25, 'Alesis'),
  (26, 'Tama'),
  (27, 'Mapex'),
  (28, 'Gretsch'),
  (29, 'Dunlop'),
  (30, 'Ernie Ball'),
  (31, 'D''Addario'),
  (32, 'Vic Firth'),
  (33, 'Pirastro'),
  (34, 'Hercules'),
  (35, 'Boss'),
  (36, 'Shure'),
  (37, 'Audio-Technica'),
  (38, 'Focusrite'),
  (39, 'Line 6'),
  (40, 'Marshall');

INSERT INTO instrumente (id, user_id, brand_id, nume, categorie, pret, epuizat, descriere, imagine) VALUES
  (1, 1, 1, 'Chitară Acustică Yamaha FG800', 'corzi', 1250, FALSE,
   'Chitară acustică dreadnought cu top din molid masiv și corp din mahon. Sunet cald și echilibrat, potrivită atât pentru începători, cât și pentru cântat pe scenă.',
   '/images/guitar-acoustic.jpg'),
  (2, 1, 2, 'Pian Digital Roland FP-30X', 'clape', 3400, TRUE,
   'Pian digital portabil cu 88 de clape ponderate PHA-4 și motor sonor SuperNATURAL. Include Bluetooth pentru aplicații de învățare și ieșire pentru căști.',
   '/images/piano-digital.jpg'),
  (3, 1, 3, 'Set Tobe Acustice Pearl Export', 'percutie', 4200, FALSE,
   'Set complet de tobe acustice în 5 piese, cu hardware și pedală incluse. Carcase din plop și mahon africanesc, pentru un atac clar și un sunet puternic.',
   '/images/drum-set.jpg'),
  (4, 1, 4, 'Chitară Electrică Fender Stratocaster', 'corzi', 4950, FALSE,
   'Chitară electrică clasică, cu corp din arin, 3 doze single-coil și pod tremolo. Sunetul inconfundabil folosit în rock, blues și funk de peste 70 de ani.',
   '/images/guitar-electric.jpg'),
  (5, 1, 5, 'Sintetizator Korg Minilogue XD', 'clape', 2890, FALSE,
   'Sintetizator analogic polifonic cu 4 voci, secvențiator cu 16 pași și efecte digitale. Ideal pentru sound design și producție muzicală în studio.',
   '/images/synth.jpg'),
  (6, 1, 1, 'Saxofon Alto Yamaha YAS-280', 'suflat', 5100, TRUE,
   'Saxofon alto în Mi bemol, cu corp din alamă lăcuită aurie. Intonație precisă și răspuns rapid, recomandat pentru elevi și școli de muzică.',
   '/images/saxophone.jpg'),
  (7, 1, 6, 'Cajon Percuție Meinl Snarecraft', 'percutie', 650, FALSE,
   'Cajon din lemn de esență tare, cu corzi de snare reglabile. Oferă un bas profund și o tobă mică clară, perfect pentru concerte acustice.',
   '/images/cajon.jpg'),
  (8, 1, 7, 'Trompetă Bach Stradivarius 180S37', 'suflat', 6800, FALSE,
   'Trompetă profesională în Si bemol, placată cu argint, cu țeavă ML și pavilion 37. Standardul orchestrelor și al muzicienilor de jazz din întreaga lume.',
   '/images/trumpet.jpg'),
  (9, 1, 8, 'Chitară Bas Ibanez SR300E', 'corzi', 1750, FALSE,
   'Chitară bas cu 4 corzi, corp subțire din mahon și preamp activ cu egalizator pe 3 benzi. Confortabilă la cântat și versatilă pe orice gen muzical.',
   '/images/guitar-bass.jpg');

-- Produsele importate din proiectul de Baze de date (baza inventory_system, tabela Produse):
-- se păstrează numărul de produse, categoria, prețul (rotunjit la lei) și ordinea prețurilor
-- din fiecare categorie; numele și mărcile generate automat (Faker) au fost înlocuite cu modele reale.
-- Categoriile vechi: Chitare, Viori -> corzi; Piane -> clape; Tobe -> percutie; Accesorii -> accesorii.
INSERT INTO instrumente (user_id, brand_id, nume, categorie, pret, epuizat, created_at) VALUES
  (1, 2, 'Sintetizator Roland JUNO-DS61', 'clape', 4335, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Pian digital Yamaha Clavinova CLP-735', 'clape', 9243, FALSE, '2026-05-18 12:00:00'),
  (1, 16, 'Vioară Höfner H11-V 4/4', 'corzi', 4087, FALSE, '2026-05-18 12:00:00'),
  (1, 25, 'Set tobe electronice Alesis Strike Pro SE', 'percutie', 9457, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Pian digital Yamaha P-125', 'clape', 2448, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Vioară silențioasă Yamaha SV-130', 'corzi', 6393, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Vioară Yamaha V5SC 4/4', 'corzi', 3403, FALSE, '2026-05-18 12:00:00'),
  (1, 13, 'Vioară Stentor Student I 4/4', 'corzi', 522, FALSE, '2026-05-18 12:00:00'),
  (1, 13, 'Violoncel Stentor Student II 4/4', 'corzi', 6223, FALSE, '2026-05-18 12:00:00'),
  (1, 4, 'Amplificator bas Fender Rumble 100', 'accesorii', 8436, FALSE, '2026-05-18 12:00:00'),
  (1, 2, 'Pian digital Roland FP-10', 'clape', 2120, FALSE, '2026-05-18 12:00:00'),
  (1, 4, 'Chitară electrică Fender Player Telecaster', 'corzi', 7036, FALSE, '2026-05-18 12:00:00'),
  (1, 36, 'Microfon Shure SM58', 'accesorii', 4432, FALSE, '2026-05-18 12:00:00'),
  (1, 27, 'Set tobe Mapex Armory', 'percutie', 8807, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Pian digital Yamaha P-45', 'clape', 1802, FALSE, '2026-05-18 12:00:00'),
  (1, 5, 'Sintetizator Korg microKORG', 'clape', 2589, FALSE, '2026-05-18 12:00:00'),
  (1, 10, 'Orgă Casio CT-S300', 'clape', 978, FALSE, '2026-05-18 12:00:00'),
  (1, 26, 'Set tobe Tama Superstar Classic', 'percutie', 8342, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Set tobe Yamaha Stage Custom Birch', 'percutie', 7758, FALSE, '2026-05-18 12:00:00'),
  (1, 33, 'Set corzi vioară Pirastro Tonica', 'accesorii', 2987, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Orgă Yamaha PSR-E373', 'clape', 1249, FALSE, '2026-05-18 12:00:00'),
  (1, 11, 'Pian digital Kawai CA401', 'clape', 9226, FALSE, '2026-05-18 12:00:00'),
  (1, 16, 'Vioară Höfner AS-190 4/4', 'corzi', 7293, FALSE, '2026-05-18 12:00:00'),
  (1, 25, 'Set tobe electronice Alesis Nitro Mesh', 'percutie', 2511, FALSE, '2026-05-18 12:00:00'),
  (1, 15, 'Vioară Hora Student 4/4', 'corzi', 3297, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Set tobe electronice Yamaha DTX6K-X', 'percutie', 7936, FALSE, '2026-05-18 12:00:00'),
  (1, 28, 'Set tobe Gretsch Catalina Maple', 'percutie', 9473, FALSE, '2026-05-18 12:00:00'),
  (1, 9, 'Chitară electrică Gibson SG Standard', 'corzi', 9515, FALSE, '2026-05-18 12:00:00'),
  (1, 22, 'Chitară acustică Martin D-10E', 'corzi', 9587, FALSE, '2026-05-18 12:00:00'),
  (1, 35, 'Amplificator chitară Boss Katana-50 MkII', 'accesorii', 6655, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Set tobe electronice Yamaha DTX402K', 'percutie', 3409, FALSE, '2026-05-18 12:00:00'),
  (1, 9, 'Chitară electrică Gibson Les Paul Studio', 'corzi', 8389, FALSE, '2026-05-18 12:00:00'),
  (1, 30, 'Set corzi Ernie Ball Regular Slinky 10-46', 'accesorii', 1395, FALSE, '2026-05-18 12:00:00'),
  (1, 23, 'Cajon Schlagwerk CP404', 'percutie', 857, FALSE, '2026-05-18 12:00:00'),
  (1, 12, 'Set cinele Zildjian A Custom', 'percutie', 8634, FALSE, '2026-05-18 12:00:00'),
  (1, 27, 'Set tobe Mapex Mars', 'percutie', 5106, FALSE, '2026-05-18 12:00:00'),
  (1, 4, 'Amplificator chitară Fender ''65 Deluxe Reverb', 'accesorii', 9369, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Chitară electro-acustică Yamaha APX600', 'corzi', 4620, FALSE, '2026-05-18 12:00:00'),
  (1, 10, 'Pian digital Casio PX-870', 'clape', 3578, FALSE, '2026-05-18 12:00:00'),
  (1, 4, 'Chitară electro-acustică Fender CD-60SCE', 'corzi', 3454, FALSE, '2026-05-18 12:00:00'),
  (1, 39, 'Procesor de efecte Line 6 Helix LT', 'accesorii', 9489, FALSE, '2026-05-18 12:00:00'),
  (1, 40, 'Amplificator chitară Marshall DSL20CR', 'accesorii', 8184, FALSE, '2026-05-18 12:00:00'),
  (1, 15, 'Vioară Hora Reghin Concert 4/4', 'corzi', 6488, FALSE, '2026-05-18 12:00:00'),
  (1, 14, 'Vioară Gliga Maestro 4/4', 'corzi', 8593, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Chitară acustică Yamaha F310', 'corzi', 3131, FALSE, '2026-05-18 12:00:00'),
  (1, 10, 'Orgă Casio SA-77', 'clape', 216, FALSE, '2026-05-18 12:00:00'),
  (1, 10, 'Pian digital Casio PX-S1100', 'clape', 2269, FALSE, '2026-05-18 12:00:00'),
  (1, 14, 'Vioară Gliga Genial 1 4/4', 'corzi', 5517, FALSE, '2026-05-18 12:00:00'),
  (1, 34, 'Stativ chitară Hercules GS414B', 'accesorii', 3879, FALSE, '2026-05-18 12:00:00'),
  (1, 24, 'Set tobe Ludwig Breakbeats', 'percutie', 6917, FALSE, '2026-05-18 12:00:00'),
  (1, 35, 'Pedală distorsiune Boss DS-1', 'accesorii', 4374, FALSE, '2026-05-18 12:00:00'),
  (1, 4, 'Chitară bas Fender Player Jazz Bass', 'corzi', 6545, FALSE, '2026-05-18 12:00:00'),
  (1, 31, 'Set corzi D''Addario EXP16', 'accesorii', 1742, FALSE, '2026-05-18 12:00:00'),
  (1, 2, 'Pian digital Roland RP107', 'clape', 7525, FALSE, '2026-05-18 12:00:00'),
  (1, 11, 'Pian digital Kawai KDP120', 'clape', 3539, FALSE, '2026-05-18 12:00:00'),
  (1, 5, 'Pian digital Korg LP-380', 'clape', 6044, FALSE, '2026-05-18 12:00:00'),
  (1, 8, 'Chitară electrică Ibanez RG421', 'corzi', 5397, FALSE, '2026-05-18 12:00:00'),
  (1, 6, 'Djembe Meinl Headliner 12"', 'percutie', 1639, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Vioară electrică Yamaha YEV-104', 'corzi', 5390, FALSE, '2026-05-18 12:00:00'),
  (1, 13, 'Vioară Stentor Conservatoire 4/4', 'corzi', 5278, FALSE, '2026-05-18 12:00:00'),
  (1, 26, 'Set tobe Tama Imperialstar', 'percutie', 4897, FALSE, '2026-05-18 12:00:00'),
  (1, 38, 'Interfață audio Focusrite Scarlett 2i2', 'accesorii', 5891, FALSE, '2026-05-18 12:00:00'),
  (1, 2, 'Pedală sustain Roland DP-10', 'accesorii', 4284, FALSE, '2026-05-18 12:00:00'),
  (1, 14, 'Vioară Gliga Gems 2 4/4', 'corzi', 696, FALSE, '2026-05-18 12:00:00'),
  (1, 2, 'Sintetizator Roland JUPITER-Xm', 'clape', 8793, FALSE, '2026-05-18 12:00:00'),
  (1, 20, 'Chitară electrică Epiphone Les Paul Standard ''50s', 'corzi', 5700, FALSE, '2026-05-18 12:00:00'),
  (1, 32, 'Bețe de tobe Vic Firth 5A', 'accesorii', 2592, FALSE, '2026-05-18 12:00:00'),
  (1, 29, 'Set pene Dunlop Tortex', 'accesorii', 385, FALSE, '2026-05-18 12:00:00'),
  (1, 40, 'Amplificator chitară Marshall JVM410H', 'accesorii', 9839, FALSE, '2026-05-18 12:00:00'),
  (1, 18, 'Chitară acustică Cort AD810', 'corzi', 3001, FALSE, '2026-05-18 12:00:00'),
  (1, 4, 'Amplificator chitară Fender Frontman 10G', 'accesorii', 4063, FALSE, '2026-05-18 12:00:00'),
  (1, 19, 'Chitară electrică Squier Classic Vibe ''50s Stratocaster', 'corzi', 5448, FALSE, '2026-05-18 12:00:00'),
  (1, 10, 'Pian digital Casio CDP-S110', 'clape', 1687, FALSE, '2026-05-18 12:00:00'),
  (1, 8, 'Chitară electrică Ibanez GRG121DX', 'corzi', 3251, FALSE, '2026-05-18 12:00:00'),
  (1, 21, 'Chitară electro-acustică Taylor 114ce', 'corzi', 8345, FALSE, '2026-05-18 12:00:00'),
  (1, 24, 'Tobă mică Ludwig Supralite 14x6.5', 'percutie', 2430, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Monitoare studio Yamaha HS8 (pereche)', 'accesorii', 9199, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Orgă Yamaha PSS-A50', 'clape', 231, FALSE, '2026-05-18 12:00:00'),
  (1, 5, 'Pian digital Korg B2', 'clape', 2603, FALSE, '2026-05-18 12:00:00'),
  (1, 10, 'Orgă Casio SA-51', 'clape', 202, FALSE, '2026-05-18 12:00:00'),
  (1, 14, 'Violă Gliga Gems 1 16"', 'corzi', 4936, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Chitară electrică Yamaha Pacifica 112V', 'corzi', 3279, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Chitară clasică Yamaha C40', 'corzi', 1461, FALSE, '2026-05-18 12:00:00'),
  (1, 11, 'Pian digital Kawai ES120', 'clape', 2146, FALSE, '2026-05-18 12:00:00'),
  (1, 2, 'Set tobe electronice Roland TD-17KVX', 'percutie', 9126, FALSE, '2026-05-18 12:00:00'),
  (1, 2, 'Set tobe electronice Roland TD-07KV', 'percutie', 5458, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Pian digital Yamaha P-225', 'clape', 3029, FALSE, '2026-05-18 12:00:00'),
  (1, 1, 'Pian digital Yamaha YDP-145 Arius', 'clape', 5272, FALSE, '2026-05-18 12:00:00'),
  (1, 37, 'Căști Audio-Technica ATH-M50x', 'accesorii', 5445, FALSE, '2026-05-18 12:00:00'),
  (1, 3, 'Set tobe Pearl Decade Maple', 'percutie', 7424, FALSE, '2026-05-18 12:00:00'),
  (1, 35, 'Acordor Boss TU-3', 'accesorii', 5433, FALSE, '2026-05-18 12:00:00'),
  (1, 14, 'Violoncel Gliga Gems 1 4/4', 'corzi', 6691, FALSE, '2026-05-18 12:00:00'),
  (1, 39, 'Procesor de efecte Line 6 POD Go', 'accesorii', 7361, FALSE, '2026-05-18 12:00:00'),
  (1, 12, 'Set cinele Zildjian I Family Pro Gig', 'percutie', 6135, FALSE, '2026-05-18 12:00:00'),
  (1, 11, 'Pian digital Kawai ES520', 'clape', 7613, FALSE, '2026-05-18 12:00:00'),
  (1, 2, 'Pian digital Roland FP-60X', 'clape', 8848, FALSE, '2026-05-18 12:00:00'),
  (1, 17, 'Ukulele soprano Mahalo MR1', 'corzi', 105, FALSE, '2026-05-18 12:00:00'),
  (1, 6, 'Set cinele Meinl HCS', 'percutie', 2023, FALSE, '2026-05-18 12:00:00'),
  (1, 3, 'Set tobe Pearl Roadshow', 'percutie', 3682, FALSE, '2026-05-18 12:00:00'),
  (1, 8, 'Chitară electro-acustică Ibanez AEG50', 'corzi', 3566, FALSE, '2026-05-18 12:00:00');

-- Ilustrațiile produselor importate (generate de tools/ilustratii/genereaza.mjs);
-- primele 9 instrumente au fotografii proprii
UPDATE instrumente SET imagine = CONCAT('/images/instrument-', id, '.svg') WHERE id BETWEEN 10 AND 109;

-- Fiecare cont este un magazin separat: Ana vinde corzi și accesorii,
-- Bogdan clape, percuție și instrumente de suflat (separarea datelor se vede imediat)
UPDATE instrumente SET user_id = 2 WHERE categorie IN ('clape', 'percutie', 'suflat');

INSERT INTO comenzi (id, user_id, numar, client_nume, client_telefon, client_email, client_oras,
                     client_adresa, observatii, plata, total, created_at) VALUES
  (1, 1, 'ARM-1001', 'Client Demo', '0700000000', 'client@armonico.local', 'București',
   'Strada Exemplului nr. 1', NULL, 'card', 1250, '2026-11-02 13:20:17');

INSERT INTO comanda_articole (comanda_id, instrument_id, nume, pret, cantitate) VALUES
  (1, 1, 'Chitară Acustică Yamaha FG800', 1250, 1);
