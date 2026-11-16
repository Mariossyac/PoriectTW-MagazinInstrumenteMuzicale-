// frontend/src/pages/NotFoundPage.jsx
// Pagina pentru orice adresă care nu se potrivește cu nicio rută (path="*")
import { Link } from "react-router-dom";
import styles from "./NotFoundPage.module.css";

export default function NotFoundPage() {
  return (
    <div className={styles.page}>
      <section className={`panel ${styles.box}`} data-testid="not-found">
        <span className={styles.code}>404</span>
        <h2 className={styles.title}>Pagina nu există</h2>
        <p className="info">Adresa cerută nu duce nicăieri în magazin.</p>
        <Link to="/" className={styles.back}>
          ← Înapoi la catalog
        </Link>
      </section>
    </div>
  );
}
