// frontend/src/pages/DesprePage.jsx
// Pagina de prezentare a aplicației (/despre)
import { Link } from "react-router-dom";
import styles from "./DesprePage.module.css";

export default function DesprePage() {
  return (
    <div className={styles.page}>
      <section className="panel">
        <h2 className={styles.title}>Despre ARMONICO</h2>
        <p>
          ARMONICO Music Store este un magazin online de instrumente muzicale construit pas cu
          pas, pe parcursul semestrului, în cadrul proiectului de Tehnologii Web.
        </p>
        <p>
          Din catalog poți adăuga instrumente noi, le poți marca drept epuizate sau le poți
          șterge, iar fiecare instrument are propria pagină de detaliu. Coșul de cumpărături și
          formularul de comandă salvează comenzile prin API.
        </p>

        <h3 className={styles.subtitle}>Tehnologii folosite</h3>
        <ul className={styles.stack}>
          <li>React 19 + Vite</li>
          <li>React Router</li>
          <li>CSS Modules</li>
          <li>Node.js + Express (API REST propriu)</li>
          <li>MariaDB</li>
          <li>Conturi cu parole bcrypt și autentificare JWT</li>
        </ul>

        <Link to="/" className={styles.back}>
          ← Înapoi la catalog
        </Link>
      </section>
    </div>
  );
}
