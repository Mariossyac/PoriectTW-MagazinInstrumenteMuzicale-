// frontend/src/constants.js
// Valorile fixe și etichetele lor, într-un singur loc.

export const CATEGORII = [
  { value: "corzi", label: "Corzi" },
  { value: "clape", label: "Claviaturi & Piane" },
  { value: "percutie", label: "Percuție" },
  { value: "suflat", label: "Suflat" },
  { value: "accesorii", label: "Accesorii" }
];

// { corzi: "Corzi", clape: "Claviaturi & Piane", ... }
export const ETICHETE_CATEGORIE = Object.fromEntries(
  CATEGORII.map((c) => [c.value, c.label])
);

// Filtrele din catalog: "toate" + categoriile, cu etichete scurte
export const CATEGORII_FILTRU = [
  { id: "toate", eticheta: "Toate" },
  { id: "corzi", eticheta: "Corzi" },
  { id: "clape", eticheta: "Clape" },
  { id: "percutie", eticheta: "Percuție" },
  { id: "suflat", eticheta: "Suflat" },
  { id: "accesorii", eticheta: "Accesorii" }
];
