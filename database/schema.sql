-- Schema ARMONICO Music Store, Etapa 10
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

-- Conturile se completează în Etapa 11 (autentificare cu JWT)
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
  categorie ENUM('corzi', 'clape', 'percutie', 'suflat') NOT NULL,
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

-- Comenzile plasate din coș; totalul este calculat de server
CREATE TABLE comenzi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  numar VARCHAR(20) NOT NULL UNIQUE,
  client_nume VARCHAR(100) NOT NULL,
  client_telefon VARCHAR(15) NOT NULL,
  client_email VARCHAR(255) NULL,
  client_oras VARCHAR(100) NOT NULL,
  client_adresa VARCHAR(255) NOT NULL,
  observatii VARCHAR(500) NULL,
  plata ENUM('card', 'ramburs') NOT NULL,
  total INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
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

-- Etapa 10: utilizator demo; autentificarea vine în Etapa 11 (parola nu este folosită încă)
INSERT INTO users (id, nume, email, parola_hash)
VALUES (1, 'Administrator Demo', 'demo@armonico.local', 'not-set-until-s11');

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
  (12, 'Zildjian');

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

INSERT INTO comenzi (id, numar, client_nume, client_telefon, client_email, client_oras,
                     client_adresa, observatii, plata, total, created_at) VALUES
  (1, 'ARM-1001', 'Client Demo', '0700000000', 'client@armonico.local', 'București',
   'Strada Exemplului nr. 1', NULL, 'card', 1250, '2026-11-02 13:20:17');

INSERT INTO comanda_articole (comanda_id, instrument_id, nume, pret, cantitate) VALUES
  (1, 1, 'Chitară Acustică Yamaha FG800', 1250, 1);
