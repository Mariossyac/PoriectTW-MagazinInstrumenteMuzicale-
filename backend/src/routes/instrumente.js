// backend/src/routes/instrumente.js
// Rutele /instrumente: listare, detaliu, adăugare, modificare parțială, ștergere.
import { Router } from "express";
import { store } from "../store.js";
import { parseId, valideazaInstrument } from "../validation.js";

const router = Router();

// Validează :id și găsește elementul, sau răspunde cu 400 / 404
function gasesteIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return -1;
  }
  const index = store.instrumente.findIndex((i) => i.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Instrumentul nu există" });
  }
  return index;
}

// GET /instrumente
router.get("/", (req, res) => {
  res.json(store.instrumente);
});

// GET /instrumente/:id
router.get("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  res.json(store.instrumente[index]);
});

// POST /instrumente
router.post("/", (req, res) => {
  const { erori, date } = valideazaInstrument(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const instrument = { id: store.nextInstrumentId++, ...date };
  store.instrumente.push(instrument);
  res.status(201).json(instrument);
});

// PATCH /instrumente/:id (modificare parțială)
router.patch("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  const { erori, date } = valideazaInstrument(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  if (Object.keys(date).length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }
  store.instrumente[index] = { ...store.instrumente[index], ...date };
  res.json(store.instrumente[index]);
});

// DELETE /instrumente/:id
router.delete("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  store.instrumente.splice(index, 1);
  res.status(204).end();
});

export default router;
