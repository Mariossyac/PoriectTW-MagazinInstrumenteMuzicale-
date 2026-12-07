// backend/src/routes/comenzi.js
// Rutele /comenzi: istoricul comenzilor și plasarea unei comenzi noi.
import { Router } from "express";
import { pool } from "../db.js";
import { genereazaNumarComanda, parseId, valideazaComanda } from "../validation.js";

const router = Router();

// Transformă rândurile din comenzi + comanda_articole în forma trimisă frontendului
function mapComanda(row, articole) {
  return {
    id: row.id,
    numar: row.numar,
    data: row.created_at,
    client: {
      nume: row.client_nume,
      telefon: row.client_telefon,
      email: row.client_email,
      oras: row.client_oras,
      adresa: row.client_adresa,
      observatii: row.observatii
    },
    plata: row.plata,
    total: row.total,
    articole: articole.map((a) => ({
      id: a.instrument_id, // null dacă instrumentul a fost șters între timp
      nume: a.nume,
      pret: a.pret,
      cantitate: a.cantitate,
      subtotal: a.pret * a.cantitate
    }))
  };
}

// Citește comenzile cu id-urile date, împreună cu articolele lor
async function getComenzi(ids) {
  if (ids.length === 0) return [];
  const [comenzi] = await pool.query(
    "SELECT * FROM comenzi WHERE id IN (?) ORDER BY created_at DESC, id DESC",
    [ids]
  );
  const [articole] = await pool.query(
    "SELECT * FROM comanda_articole WHERE comanda_id IN (?) ORDER BY id",
    [ids]
  );
  return comenzi.map((c) =>
    mapComanda(
      c,
      articole.filter((a) => a.comanda_id === c.id)
    )
  );
}

// GET /comenzi (cele mai noi primele)
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT id FROM comenzi");
  res.json(await getComenzi(rows.map((r) => r.id)));
});

// GET /comenzi/:id
router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id invalid" });
  const [comanda] = await getComenzi([id]);
  if (!comanda) return res.status(404).json({ error: "Comanda nu există" });
  res.json(comanda);
});

// Eroare cu cod HTTP, trimisă mai departe către funcția de tratare a erorilor din app.js
function eroareClient(mesaj) {
  return Object.assign(new Error(mesaj), { status: 400 });
}

// POST /comenzi
// Prețurile și totalul nu se iau de la client: se citesc din baza de date.
// Comanda și articolele ei se scriu într-o tranzacție: ori toate, ori nimic.
router.post("/", async (req, res) => {
  const { erori, date } = valideazaComanda(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // FOR UPDATE blochează rândurile până la final, ca stocul să nu se schimbe între timp
    const ids = date.articole.map((a) => a.id);
    const [instrumente] = await conn.query(
      "SELECT id, nume, pret, epuizat FROM instrumente WHERE id IN (?) FOR UPDATE",
      [ids]
    );

    const articole = date.articole.map(({ id, cantitate }) => {
      const instrument = instrumente.find((i) => i.id === id);
      if (!instrument) throw eroareClient(`Instrumentul cu id ${id} nu există`);
      if (instrument.epuizat) throw eroareClient(`${instrument.nume} nu mai este în stoc`);
      return { id, nume: instrument.nume, pret: instrument.pret, cantitate };
    });
    const total = articole.reduce((acc, a) => acc + a.pret * a.cantitate, 0);

    // Numărul comenzii este UNIQUE; la o coliziune (rară) se încearcă altul
    const { client, plata } = date;
    let comandaId = null;
    for (let incercare = 0; comandaId === null; incercare++) {
      try {
        const [result] = await conn.query(
          `INSERT INTO comenzi (numar, client_nume, client_telefon, client_email,
                                client_oras, client_adresa, observatii, plata, total)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            genereazaNumarComanda(),
            client.nume,
            client.telefon,
            client.email,
            client.oras,
            client.adresa,
            client.observatii,
            plata,
            total
          ]
        );
        comandaId = result.insertId;
      } catch (err) {
        if (err.code !== "ER_DUP_ENTRY" || incercare >= 4) throw err;
      }
    }

    await conn.query(
      "INSERT INTO comanda_articole (comanda_id, instrument_id, nume, pret, cantitate) VALUES ?",
      [articole.map((a) => [comandaId, a.id, a.nume, a.pret, a.cantitate])]
    );

    await conn.commit();
    const [comanda] = await getComenzi([comandaId]);
    res.status(201).json(comanda);
  } catch (err) {
    await conn.rollback();
    throw err; // Express 5 o trimite la funcția de tratare a erorilor
  } finally {
    conn.release();
  }
});

export default router;
