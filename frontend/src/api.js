// frontend/src/api.js
// Toate cererile HTTP stau aici; componentele nu apelează fetch direct.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export async function fetchInstrumente() {
  const res = await fetch(`${API_URL}/instrumente`);
  if (!res.ok) {
    throw new Error(`Eroare server: ${res.status}`);
  }
  return res.json();
}

// Salvarea unei comenzi în db.json prin json-server
export async function salveazaComanda(comanda) {
  const res = await fetch(`${API_URL}/comenzi`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(comanda)
  });
  if (!res.ok) {
    throw new Error(`Eroare la salvarea comenzii: ${res.status}`);
  }
  return res.json();
}

// Preluarea listei de comenzi salvate
export async function fetchComenzi() {
  const res = await fetch(`${API_URL}/comenzi`);
  if (!res.ok) {
    throw new Error(`Eroare server: ${res.status}`);
  }
  return res.json();
}
