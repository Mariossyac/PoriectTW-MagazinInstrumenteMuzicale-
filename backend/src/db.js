// backend/src/db.js
import mysql from "mysql2/promise";

// Pool-ul refolosește conexiuni, în loc să deschidă una la fiecare cerere
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "armonico",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "armonico",
  charset: "utf8mb4",
  // Containerul MariaDB lucrează în UTC; fără asta, datele ar fi citite ca oră locală (decalaj de 2-3 ore)
  timezone: "Z",
  waitForConnections: true,
  connectionLimit: 10
});
