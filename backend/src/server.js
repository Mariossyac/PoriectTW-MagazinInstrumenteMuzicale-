// backend/src/server.js
// Pornește serverul HTTP; aplicația propriu-zisă este în app.js.
import app from "./app.js";

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`);
});
