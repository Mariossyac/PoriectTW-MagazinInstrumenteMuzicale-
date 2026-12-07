// frontend/src/api.js
// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

// Funcție comună: trimite JSON și aruncă eroare dacă răspunsul nu este 2xx
async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  if (!res.ok) {
    // API-ul propriu răspunde cu { error: "..." }
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }
  // 204 No Content nu are corp
  return res.status === 204 ? null : res.json();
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

// Preluarea listei de comenzi salvate
export function fetchComenzi() {
  return request("/comenzi");
}
