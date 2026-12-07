// backend/src/app.js
// Aplicația Express: middleware-uri, rute și tratarea erorilor (fără app.listen).
import express from "express";
import cors from "cors";
import instrumenteRouter from "./routes/instrumente.js";
import comenziRouter from "./routes/comenzi.js";
import branduriRouter from "./routes/branduri.js";
import authRouter from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();

// CORS: browserul blochează cererile de pe :5173 către :3001
// dacă serverul nu spune explicit că le permite
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));

// Transformă corpul JSON al cererii în req.body.
// Limita implicită este 100 KB; o poză de 1 MB în base64 are ~1,4 MB.
app.use(express.json({ limit: "2mb" }));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);

// Tot ce e sub /instrumente și /comenzi cere un token valid;
// lista de mărci rămâne publică (este aceeași pentru toți)
app.use("/instrumente", requireAuth, instrumenteRouter);
app.use("/comenzi", requireAuth, comenziRouter);
app.use("/branduri", branduriRouter);

// Rută necunoscută
app.use((req, res) => {
  res.status(404).json({ error: "Ruta nu există" });
});

// Tratare centralizată a erorilor (Express 5 trimite aici și erorile async)
app.use((err, req, res, next) => {
  // Corp JSON stricat sau prea mare: greșeala este a clientului, nu a serverului
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Corpul cererii nu este JSON valid" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Datele trimise sunt prea mari (maximum 2 MB)" });
  }
  // Cheie străină invalidă, de exemplu brand_id inexistent
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ error: "Marca nu există" });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? "Eroare internă" : err.message });
});

export default app;
