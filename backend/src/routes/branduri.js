// backend/src/routes/branduri.js
import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /branduri (lista comună, folosită de select-ul din formular)
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT id, nume FROM branduri ORDER BY nume");
  res.json(rows);
});

export default router;
