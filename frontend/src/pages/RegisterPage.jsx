// frontend/src/pages/RegisterPage.jsx
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

const NUME_MAX = 100;
const PAROLA_MIN = 8;
const PAROLA_MAX = 72;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [confirmare, setConfirmare] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  if (user) return <Navigate to="/" replace />;

  // Aceleași reguli ca pe server (backend/src/routes/auth.js)
  function valideaza() {
    if (!nume.trim()) return "Numele este obligatoriu.";
    if (nume.trim().length > NUME_MAX) return `Numele are maximum ${NUME_MAX} de caractere.`;
    if (!EMAIL_RE.test(email.trim())) return "Emailul nu este valid.";
    if (parola.length < PAROLA_MIN) {
      return `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere.`;
    }
    if (parola.length > PAROLA_MAX) return `Parola are maximum ${PAROLA_MAX} de caractere.`;
    if (parola !== confirmare) return "Parolele nu coincid.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await register(nume.trim(), email.trim(), parola);
      navigate("/", { replace: true });
    } catch (err) {
      setEroare(err.message); // ex. 409: există deja un cont cu acest email
    } finally {
      setTrimite(false);
    }
  }

  return (
    <div className={styles.page}>
      <section className={`panel ${styles.wrap}`}>
        <h2 className={styles.title}>Cont nou</h2>
        <p className={styles.subtitle}>
          Fiecare cont are propriul magazin: pornești cu stocul gol și adaugi instrumente.
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="register-nume" className="form-label">
              Nume
            </label>
            <input
              id="register-nume"
              type="text"
              className="form-input"
              value={nume}
              onChange={(e) => setNume(e.target.value)}
              autoComplete="name"
              maxLength={NUME_MAX}
              data-testid="register-name"
            />
          </div>
          <div className="form-group">
            <label htmlFor="register-email" className="form-label">
              Email
            </label>
            <input
              id="register-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              data-testid="register-email"
            />
          </div>
          <div className="form-group">
            <label htmlFor="register-parola" className="form-label">
              Parolă
            </label>
            <input
              id="register-parola"
              type="password"
              className="form-input"
              value={parola}
              onChange={(e) => setParola(e.target.value)}
              autoComplete="new-password"
              aria-describedby="register-parola-hint"
              data-testid="register-password"
            />
            <span id="register-parola-hint" className="form-hint">
              Minimum {PAROLA_MIN} caractere.
            </span>
          </div>
          <div className="form-group">
            <label htmlFor="register-confirmare" className="form-label">
              Confirmă parola
            </label>
            <input
              id="register-confirmare"
              type="password"
              className="form-input"
              value={confirmare}
              onChange={(e) => setConfirmare(e.target.value)}
              autoComplete="new-password"
              data-testid="register-confirm"
            />
          </div>

          {eroare && (
            <p className="error" role="alert" data-testid="register-error">
              {eroare}
            </p>
          )}

          <button
            type="submit"
            className={styles.submit}
            disabled={trimite}
            data-testid="register-submit"
          >
            {trimite ? "Se creează contul..." : "Creează contul"}
          </button>
        </form>

        <p className={styles.alt}>
          Ai deja cont? <Link to="/login">Intră în cont</Link>
        </p>
      </section>
    </div>
  );
}
