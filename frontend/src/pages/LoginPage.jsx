// frontend/src/pages/LoginPage.jsx
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  // Pagina pe care utilizatorul a încercat să o deschidă înainte de redirecționare
  const destinatie = location.state?.from?.pathname || "/";

  if (user) return <Navigate to={destinatie} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !parola) {
      setEroare("Completează emailul și parola.");
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await login(email, parola);
      navigate(destinatie, { replace: true });
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <div className={styles.page}>
      <section className={`panel ${styles.wrap}`}>
        <h2 className={styles.title}>Intră în cont</h2>
        <p className={styles.subtitle}>Vezi și gestionează instrumentele magazinului tău.</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              data-testid="login-email"
            />
          </div>
          <div className="form-group">
            <label htmlFor="login-parola" className="form-label">
              Parolă
            </label>
            <input
              id="login-parola"
              type="password"
              className="form-input"
              value={parola}
              onChange={(e) => setParola(e.target.value)}
              autoComplete="current-password"
              data-testid="login-password"
            />
          </div>

          {eroare && (
            <p className="error" role="alert" data-testid="login-error">
              {eroare}
            </p>
          )}

          <button
            type="submit"
            className={styles.submit}
            disabled={trimite}
            data-testid="login-submit"
          >
            {trimite ? "Se verifică..." : "Intră în cont"}
          </button>
        </form>

        <p className={styles.alt}>
          Nu ai cont? <Link to="/register">Creează unul</Link>
        </p>
        <p className={styles.demo}>
          Conturi demo: ana@armonico.local sau bogdan@armonico.local, parola parola123
        </p>
      </section>
    </div>
  );
}
