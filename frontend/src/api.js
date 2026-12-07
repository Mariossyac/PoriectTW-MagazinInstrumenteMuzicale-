// frontend/src/api.js
// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

// Etapa 11: token-ul JWT se păstrează în localStorage (rămâne după reîncărcare).
// Compromis: orice script rulat în pagină îl poate citi; aplicațiile reale preferă
// cookie-uri httpOnly. Pentru proiect este acceptabil, iar riscul este cunoscut.
const TOKEN_KEY = "armonico_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthProvider înregistrează aici o funcție de ieșire din cont, pentru 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Funcție comună: trimite JSON (cu token, dacă există) și aruncă eroare dacă răspunsul nu este 2xx
async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }
    const body = await res.json().catch(() => ({}));
    // Token expirat sau invalid pe o rută protejată: ieșire din cont
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }
  // 204 No Content nu are corp
  return res.status === 204 ? null : res.json();
}

// --- Autentificare ---

export function login(email, parola) {
  return request("/auth/login", { method: "POST", body: JSON.stringify({ email, parola }) });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola })
  });
}

export function fetchMe() {
  return request("/auth/me");
}

// --- Instrumente (CRUD) ---

export function fetchInstrumente() {
  return request("/instrumente");
}

// Etapa 8: un singur instrument, pentru pagina de detaliu
export function fetchInstrument(id) {
  return request(`/instrumente/${id}`);
}

export function createInstrument(instrument) {
  return request("/instrumente", { method: "POST", body: JSON.stringify(instrument) });
}

export function updateInstrument(id, changes) {
  return request(`/instrumente/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes)
  });
}

export function deleteInstrument(id) {
  return request(`/instrumente/${id}`, { method: "DELETE" });
}

// --- Mărci (a doua tabelă, pentru select-ul din formular) ---

export function fetchBranduri() {
  return request("/branduri");
}

// --- Comenzi ---

// Plasarea unei comenzi: se trimit doar datele de livrare și { id, cantitate };
// serverul ia prețurile din catalog și întoarce comanda completă (număr, total, articole)
export function salveazaComanda(comanda) {
  return request("/comenzi", { method: "POST", body: JSON.stringify(comanda) });
}

// Etapa 11: comenzile contului curent, din baza de date (cele mai noi primele)
export function fetchComenzi() {
  return request("/comenzi");
}
