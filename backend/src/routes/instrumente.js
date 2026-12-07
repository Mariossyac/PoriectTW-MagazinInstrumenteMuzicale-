// backend/src/routes/instrumente.js
// Rutele /instrumente: listare, detaliu, adăugare, modificare parțială, ștergere.
import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaInstrument } from "../validation.js";

const router = Router();

// Etapa 10: utilizator demo fix. În Etapa 11 este înlocuit cu id-ul din token.
const DEMO_USER_ID = 1;

// JOIN cu branduri, ca răspunsul să conțină și numele mărcii
const SELECT_INSTRUMENT = `
  SELECT i.id, i.nume, i.categorie, i.pret, i.epuizat, i.brand_id,
         b.nume AS brand_nume, i.descriere, i.imagine, i.created_at
  FROM instrumente i
  LEFT JOIN branduri b ON b.id = i.brand_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapInstrument(row) {
  return { ...row, epuizat: Boolean(row.epuizat) };
}

async function getInstrument(id, userId) {
  const [rows] = await pool.query(`${SELECT_INSTRUMENT} WHERE i.id = ? AND i.user_id = ?`, [
    id,
    userId
  ]);
  return rows.length ? mapInstrument(rows[0]) : null;
}

// Validează :id și încarcă elementul, sau răspunde cu 400 / 404
async function loadInstrument(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const instrument = await getInstrument(id, DEMO_USER_ID);
  if (!instrument) {
    res.status(404).json({ error: "Instrumentul nu există" });
    return null;
  }
  return instrument;
}

// GET /instrumente (întâi cele în stoc, apoi cele epuizate; cele mai noi primele)
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_INSTRUMENT} WHERE i.user_id = ? ORDER BY i.epuizat ASC, i.created_at DESC, i.id DESC`,
    [DEMO_USER_ID]
  );
  res.json(rows.map(mapInstrument));
});

// GET /instrumente/:id
router.get("/:id", async (req, res) => {
  const instrument = await loadInstrument(req, res);
  if (instrument) res.json(instrument);
});

// POST /instrumente
router.post("/", async (req, res) => {
  const { erori, date } = valideazaInstrument(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO instrumente
       (user_id, brand_id, nume, categorie, pret, epuizat, descriere, imagine)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      DEMO_USER_ID,
      date.brand_id,
      date.nume,
      date.categorie,
      date.pret,
      date.epuizat,
      date.descriere,
      date.imagine
    ]
  );
  res.status(201).json(await getInstrument(result.insertId, DEMO_USER_ID));
});

// PATCH /instrumente/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const instrument = await loadInstrument(req, res);
  if (!instrument) return;

  const { erori, date } = valideazaInstrument(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaInstrument
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(`UPDATE instrumente SET ${set} WHERE id = ? AND user_id = ?`, [
    ...coloane.map((col) => date[col]),
    instrument.id,
    DEMO_USER_ID
  ]);
  res.json(await getInstrument(instrument.id, DEMO_USER_ID));
});

// DELETE /instrumente/:id
// Comenzile vechi rămân: comanda_articole.instrument_id devine NULL (ON DELETE SET NULL)
router.delete("/:id", async (req, res) => {
  const instrument = await loadInstrument(req, res);
  if (!instrument) return;
  await pool.query("DELETE FROM instrumente WHERE id = ? AND user_id = ?", [
    instrument.id,
    DEMO_USER_ID
  ]);
  res.status(204).end();
});

export default router;
