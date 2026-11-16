// frontend/src/pages/InstrumentDetaliuPage.jsx
// Pagina unui singur instrument: /instrumente/:id
import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { fetchInstrument } from "../api.js";
import { ETICHETE_CATEGORIE } from "../constants.js";
import styles from "./InstrumentDetaliuPage.module.css";

export default function InstrumentDetaliuPage() {
  const { id } = useParams(); // text din URL, de exemplu "3"
  const { onAddToCart } = useOutletContext();

  const [instrument, setInstrument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Se reîncarcă dacă se schimbă id-ul din adresă
  useEffect(() => {
    let ignore = false;

    fetchInstrument(id)
      .then((data) => {
        if (!ignore) {
          setInstrument(data);
          setError(null); // o eroare de la un id anterior nu mai este valabilă
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className={styles.page}>
        <p className="info" data-testid="loading">
          <span className="loading-spinner" aria-hidden="true"></span>
          Se încarcă instrumentul...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <section className="panel">
          <p className="error" data-testid="error">
            Instrumentul nu a putut fi încărcat: {error}
          </p>
          <Link to="/" className={styles.back}>
            ← Înapoi la catalog
          </Link>
        </section>
      </div>
    );
  }

  const inStoc = !instrument.epuizat;

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.back}>
        ← Înapoi la catalog
      </Link>

      <section className={`panel ${styles.detail}`} data-testid="detail">
        {/* Poza mare a produsului */}
        <div className={styles.imageWrap}>
          {instrument.imagine ? (
            <img
              src={instrument.imagine}
              alt={instrument.nume}
              className={inStoc ? styles.image : `${styles.image} ${styles.imageEpuizat}`}
            />
          ) : (
            <div className={styles.placeholder} aria-hidden="true">
              🎵
            </div>
          )}
        </div>

        {/* Informațiile produsului */}
        <div className={styles.info}>
          <span className={`badge badge-${instrument.categorie}`}>
            {ETICHETE_CATEGORIE[instrument.categorie] || instrument.categorie}
          </span>
          <h2
            className={inStoc ? styles.title : `${styles.title} ${styles.done}`}
            data-testid="detail-title"
          >
            {instrument.nume}
          </h2>
          {instrument.brand && <p className={styles.brand}>Marca {instrument.brand}</p>}

          <p className={styles.price}>
            {instrument.pret.toLocaleString("ro-RO")} <span className={styles.currency}>RON</span>
          </p>

          <p className={styles.descriere}>
            {instrument.descriere || "Acest instrument nu are încă o descriere."}
          </p>

          <dl className={styles.fields}>
            <dt>Disponibilitate</dt>
            <dd className={inStoc ? styles.inStoc : styles.epuizat}>
              {inStoc ? "În stoc" : "Stoc epuizat"}
            </dd>
            <dt>Categorie</dt>
            <dd>{ETICHETE_CATEGORIE[instrument.categorie] || instrument.categorie}</dd>
            <dt>Livrare</dt>
            <dd>Gratuită, prin curier specializat</dd>
            <dt>Cod produs</dt>
            <dd>#{instrument.id}</dd>
          </dl>

          <button
            type="button"
            className={styles.btnCart}
            onClick={() => onAddToCart(instrument)}
            disabled={!inStoc}
          >
            {inStoc ? "🛒 Adaugă în coș" : "Stoc epuizat"}
          </button>
        </div>
      </section>
    </div>
  );
}
