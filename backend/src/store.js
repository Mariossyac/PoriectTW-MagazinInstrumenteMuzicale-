// backend/src/store.js
// Etapa 9: datele stau în memorie și se pierd la repornire (Etapa 10 le mută în MariaDB).
// Ambele routere (instrumente și comenzi) lucrează pe același obiect.

export const store = {
  instrumente: [
    { id: 1, nume: "Chitară Acustică Yamaha FG800", brand: "Yamaha", categorie: "corzi", epuizat: false, pret: 1250, imagine: "/images/guitar-acoustic.jpg", descriere: "Chitară acustică dreadnought cu top din molid masiv și corp din mahon. Sunet cald și echilibrat, potrivită atât pentru începători, cât și pentru cântat pe scenă." },
    { id: 2, nume: "Pian Digital Roland FP-30X", brand: "Roland", categorie: "clape", epuizat: true, pret: 3400, imagine: "/images/piano-digital.jpg", descriere: "Pian digital portabil cu 88 de clape ponderate PHA-4 și motor sonor SuperNATURAL. Include Bluetooth pentru aplicații de învățare și ieșire pentru căști." },
    { id: 3, nume: "Set Tobe Acustice Pearl Export", brand: "Pearl", categorie: "percutie", epuizat: false, pret: 4200, imagine: "/images/drum-set.jpg", descriere: "Set complet de tobe acustice în 5 piese, cu hardware și pedală incluse. Carcase din plop și mahon africanesc, pentru un atac clar și un sunet puternic." },
    { id: 4, nume: "Chitară Electrică Fender Stratocaster", brand: "Fender", categorie: "corzi", epuizat: false, pret: 4950, imagine: "/images/guitar-electric.jpg", descriere: "Chitară electrică clasică, cu corp din arin, 3 doze single-coil și pod tremolo. Sunetul inconfundabil folosit în rock, blues și funk de peste 70 de ani." },
    { id: 5, nume: "Sintetizator Korg Minilogue XD", brand: "Korg", categorie: "clape", epuizat: false, pret: 2890, imagine: "/images/synth.jpg", descriere: "Sintetizator analogic polifonic cu 4 voci, secvențiator cu 16 pași și efecte digitale. Ideal pentru sound design și producție muzicală în studio." },
    { id: 6, nume: "Saxofon Alto Yamaha YAS-280", brand: "Yamaha", categorie: "suflat", epuizat: true, pret: 5100, imagine: "/images/saxophone.jpg", descriere: "Saxofon alto în Mi bemol, cu corp din alamă lăcuită aurie. Intonație precisă și răspuns rapid, recomandat pentru elevi și școli de muzică." },
    { id: 7, nume: "Cajon Percuție Meinl Snarecraft", brand: "Meinl", categorie: "percutie", epuizat: false, pret: 650, imagine: "/images/cajon.jpg", descriere: "Cajon din lemn de esență tare, cu corzi de snare reglabile. Oferă un bas profund și o tobă mică clară, perfect pentru concerte acustice." },
    { id: 8, nume: "Trompetă Bach Stradivarius 180S37", brand: "Bach", categorie: "suflat", epuizat: false, pret: 6800, imagine: "/images/trumpet.jpg", descriere: "Trompetă profesională în Si bemol, placată cu argint, cu țeavă ML și pavilion 37. Standardul orchestrelor și al muzicienilor de jazz din întreaga lume." },
    { id: 9, nume: "Chitară Bas Ibanez SR300E", brand: "Ibanez", categorie: "corzi", epuizat: false, pret: 1750, imagine: "/images/guitar-bass.jpg", descriere: "Chitară bas cu 4 corzi, corp subțire din mahon și preamp activ cu egalizator pe 3 benzi. Confortabilă la cântat și versatilă pe orice gen muzical." },
  ],
  comenzi: [
    {
      id: 1,
      numar: "ARM-1001",
      data: "2026-11-02T13:20:17.000Z",
      client: {
        nume: "Client Demo",
        telefon: "0700000000",
        email: "client@armonico.local",
        oras: "București",
        adresa: "Strada Exemplului nr. 1",
        observatii: null
      },
      plata: "card",
      total: 1250,
      articole: [
        { id: 1, nume: "Chitară Acustică Yamaha FG800", pret: 1250, cantitate: 1, subtotal: 1250 }
      ]
    }
  ],
  nextInstrumentId: 10,
  nextComandaId: 2
};
