// backend/src/validation.js
// Validare pe server: datele de la client nu sunt niciodată de încredere.
// Valorile fixe trebuie să fie identice cu cele din frontend/src/constants.js.

export const CATEGORII = ["corzi", "clape", "percutie", "suflat", "accesorii"];
export const PLATI = ["card", "ramburs"];

const NUME_MAX = 100;
const NUME_MIN = 3;
const DESCRIERE_MAX = 500;
const PRET_MIN = 1;
const PRET_MAX = 100000;

// Imaginea: fie o poză încărcată (data URL base64, max 1 MB), fie o cale din frontend/public/images
const IMAGINE_DATA_URL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const IMAGINE_CALE = /^\/images\/[\w.-]+$/;
const IMAGINE_MAX_CARACTERE = Math.ceil((1024 * 1024 * 4) / 3) + 100; // 1 MB în base64

// Text opțional: lipsă, null sau gol înseamnă null
function textOptional(valoare, camp, max, erori) {
  if (valoare === undefined || valoare === null) return null;
  if (typeof valoare !== "string") {
    erori.push(`${camp} trebuie să fie text`);
    return undefined;
  }
  const t = valoare.trim();
  if (t.length > max) {
    erori.push(`${camp} are maximum ${max} de caractere`);
    return undefined;
  }
  return t === "" ? null : t;
}

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function valideazaInstrument(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.nume !== undefined) {
    if (typeof body.nume !== "string" || body.nume.trim() === "") {
      erori.push("nume este obligatoriu");
    } else if (body.nume.trim().length < NUME_MIN) {
      erori.push(`nume are minimum ${NUME_MIN} caractere`);
    } else if (body.nume.trim().length > NUME_MAX) {
      erori.push(`nume are maximum ${NUME_MAX} de caractere`);
    } else {
      date.nume = body.nume.trim();
    }
  }

  if (!partial || body.categorie !== undefined) {
    if (!CATEGORII.includes(body.categorie)) {
      erori.push(`categorie trebuie să fie una din: ${CATEGORII.join(", ")}`);
    } else {
      date.categorie = body.categorie;
    }
  }

  if (!partial || body.pret !== undefined) {
    const p = body.pret;
    if (!Number.isInteger(p) || p < PRET_MIN || p > PRET_MAX) {
      erori.push(`pret trebuie să fie un număr întreg între ${PRET_MIN} și ${PRET_MAX}`);
    } else {
      date.pret = p;
    }
  }

  if (body.epuizat !== undefined) {
    if (typeof body.epuizat !== "boolean") {
      erori.push("epuizat trebuie să fie true sau false");
    } else {
      date.epuizat = body.epuizat;
    }
  } else if (!partial) {
    date.epuizat = false;
  }

  // null sau lipsă înseamnă fără marcă; existența mărcii o verifică cheia străină
  if (!partial || body.brand_id !== undefined) {
    const b = body.brand_id ?? null;
    if (b !== null && (!Number.isInteger(b) || b <= 0)) {
      erori.push("brand_id trebuie să fie un id valid sau null");
    } else {
      date.brand_id = b;
    }
  }

  if (!partial || body.descriere !== undefined) {
    const d = textOptional(body.descriere, "descriere", DESCRIERE_MAX, erori);
    if (d !== undefined) date.descriere = d;
  }

  if (!partial || body.imagine !== undefined) {
    const img = body.imagine ?? null;
    if (img === null) {
      date.imagine = null;
    } else if (
      typeof img !== "string" ||
      !(IMAGINE_CALE.test(img) || IMAGINE_DATA_URL.test(img))
    ) {
      erori.push("imagine trebuie să fie o poză JPG, PNG sau WEBP");
    } else if (img.length > IMAGINE_MAX_CARACTERE) {
      erori.push("imagine are maximum 1 MB");
    } else {
      date.imagine = img;
    }
  }

  return { erori, date };
}

// --- Comenzi ---

const TELEFON = /^(\+40|0)[0-9]{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CANTITATE_MAX = 99;

// Clientul trimite doar datele de livrare și { id, cantitate } pentru fiecare articol.
// Numele, prețul și totalul le stabilește serverul, din catalog.
export function valideazaComanda(body) {
  const erori = [];
  const client = {};

  const c = body.client;
  if (typeof c !== "object" || c === null || Array.isArray(c)) {
    return { erori: ["client este obligatoriu"], date: null };
  }

  if (typeof c.nume !== "string" || c.nume.trim().length < 3 || c.nume.trim().length > 100) {
    erori.push("client.nume trebuie să aibă între 3 și 100 de caractere");
  } else {
    client.nume = c.nume.trim();
  }

  const telefon = typeof c.telefon === "string" ? c.telefon.replace(/\s+/g, "") : "";
  if (!TELEFON.test(telefon)) {
    erori.push("client.telefon nu este un număr valid (ex: 0721234567)");
  } else {
    client.telefon = telefon;
  }

  const email = textOptional(c.email, "client.email", 255, erori);
  if (email !== undefined) {
    if (email !== null && !EMAIL.test(email)) {
      erori.push("client.email nu este o adresă validă");
    } else {
      client.email = email;
    }
  }

  if (typeof c.oras !== "string" || c.oras.trim() === "" || c.oras.trim().length > 100) {
    erori.push("client.oras este obligatoriu (maximum 100 de caractere)");
  } else {
    client.oras = c.oras.trim();
  }

  if (typeof c.adresa !== "string" || c.adresa.trim().length < 5 || c.adresa.trim().length > 255) {
    erori.push("client.adresa trebuie să aibă între 5 și 255 de caractere");
  } else {
    client.adresa = c.adresa.trim();
  }

  const observatii = textOptional(c.observatii, "client.observatii", 500, erori);
  if (observatii !== undefined) client.observatii = observatii;

  if (!PLATI.includes(body.plata)) {
    erori.push(`plata trebuie să fie una din: ${PLATI.join(", ")}`);
  }

  // Articolele: id-uri valide, cantități între 1 și 99; același id de două ori se adună
  const articole = new Map();
  if (!Array.isArray(body.articole) || body.articole.length === 0) {
    erori.push("articole trebuie să conțină cel puțin un instrument");
  } else {
    for (const a of body.articole) {
      const id = a?.id;
      const cantitate = a?.cantitate;
      if (!Number.isInteger(id) || id <= 0) {
        erori.push("fiecare articol are nevoie de un id valid");
        break;
      }
      if (!Number.isInteger(cantitate) || cantitate < 1 || cantitate > CANTITATE_MAX) {
        erori.push(`cantitatea trebuie să fie între 1 și ${CANTITATE_MAX}`);
        break;
      }
      articole.set(id, (articole.get(id) ?? 0) + cantitate);
    }
    for (const total of articole.values()) {
      if (total > CANTITATE_MAX) {
        erori.push(`cantitatea trebuie să fie între 1 și ${CANTITATE_MAX}`);
        break;
      }
    }
  }

  if (erori.length > 0) return { erori, date: null };

  return {
    erori,
    date: {
      client,
      plata: body.plata,
      articole: [...articole].map(([id, cantitate]) => ({ id, cantitate }))
    }
  };
}

// Numărul afișat clientului, de exemplu ARM-4821
export function genereazaNumarComanda() {
  return `ARM-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
