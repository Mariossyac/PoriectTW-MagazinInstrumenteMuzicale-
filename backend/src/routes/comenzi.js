// backend/src/routes/comenzi.js
// Rutele /comenzi: istoricul comenzilor și plasarea unei comenzi noi.
import { Router } from "express";
import { store } from "../store.js";
import { genereazaNumarComanda, parseId, valideazaComanda } from "../validation.js";

const router = Router();

// GET /comenzi (cele mai noi primele)
router.get("/", (req, res) => {
  res.json([...store.comenzi].reverse());
});

// GET /comenzi/:id
router.get("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id invalid" });
  const comanda = store.comenzi.find((c) => c.id === id);
  if (!comanda) return res.status(404).json({ error: "Comanda nu există" });
  res.json(comanda);
});

// POST /comenzi
// Prețurile și totalul nu se iau de la client: se citesc din catalog.
router.post("/", (req, res) => {
  const { erori, date } = valideazaComanda(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const articole = [];
  for (const { id, cantitate } of date.articole) {
    const instrument = store.instrumente.find((i) => i.id === id);
    if (!instrument) {
      return res.status(400).json({ error: `Instrumentul cu id ${id} nu există` });
    }
    if (instrument.epuizat) {
      return res.status(400).json({ error: `${instrument.nume} nu mai este în stoc` });
    }
    articole.push({
      id,
      nume: instrument.nume,
      pret: instrument.pret,
      cantitate,
      subtotal: instrument.pret * cantitate
    });
  }

  const comanda = {
    id: store.nextComandaId++,
    numar: genereazaNumarComanda(),
    data: new Date().toISOString(),
    client: date.client,
    plata: date.plata,
    total: articole.reduce((acc, a) => acc + a.subtotal, 0),
    articole
  };
  store.comenzi.push(comanda);
  res.status(201).json(comanda);
});

export default router;
