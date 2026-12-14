// frontend/src/pages/InstrumentDetaliuPage.jsx
// Pagina unui singur instrument: /instrumente/:id
// Etapa 10: afișare, editare (același formular ca la adăugare) și ștergere.
import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import InstrumentForm from "../components/InstrumentForm.jsx";
import { deleteInstrument, fetchBranduri, fetchInstrument, updateInstrument } from "../api.js";
import { ETICHETE_CATEGORIE } from "../constants.js";
import styles from "./InstrumentDetaliuPage.module.css";

export default function InstrumentDetaliuPage() {
  const { id } = useParams(); // text din URL, de exemplu "3"
  const navigate = useNavigate();
  const { onAddToCart, onScoateDinCos, onActualizeazaInCos } = useOutletContext();

  const [instrument, setInstrument] = useState(null);
  const [branduri, setBranduri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  // Se reîncarcă dacă se schimbă id-ul din adresă
  useEffect(() => {
    let ignore = false;

    // instrumentul și mărcile (pentru formularul de editare) se cer în paralel
    Promise.all([fetchInstrument(id), fetchBranduri()])
      .then(([dateInstrument, dateBranduri]) => {
        if (!ignore) {
          setInstrument(dateInstrument);
          setBranduri(dateBranduri);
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

  // „Modifică” din CRUD: se trimit doar câmpurile schimbate (o poză nu pleacă din nou degeaba).
  // O eroare de la server nu este prinsă aici: ajunge în formular, lângă câmpuri.
  async function handleSave(valori) {
    const modificari = Object.fromEntries(
      Object.entries(valori).filter(([camp, valoare]) => valoare !== instrument[camp])
    );
    if (Object.keys(modificari).length > 0) {
      const actualizat = await updateInstrument(instrument.id, modificari);
      setInstrument(actualizat);
      onActualizeazaInCos(actualizat);
    }
    setError(null);
    schimbaModul(false);
  }

  // Schimbarea modului (afișare / editare) începe de sus: butonul Editează e la final de pagină
  function schimbaModul(valoare) {
    setEditare(valoare);
    window.scrollTo({ top: 0 });
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${instrument.nume}” din catalog?`)) return;
    try {
      await deleteInstrument(instrument.id);
      onScoateDinCos(instrument.id);
      navigate("/"); // pagina instrumentului nu mai există
    } catch (err) {
      setError(`Nu s-a putut șterge instrumentul: ${err.message}`);
    }
  }

  if (loading) {
    return (
      <div className={styles.page}>
        <p className="info" data-testid="loading">
          <span className="loading-spinner" aria-hidden="true"></span>
          Se încarcă instrumentul…
        </p>
      </div>
    );
  }

  if (error && !instrument) {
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

  if (editare) {
    return (
      <div className={styles.page}>
        <button type="button" className={styles.back} onClick={() => schimbaModul(false)}>
          ← Înapoi la detalii
        </button>
        <section className={`panel ${styles.editPanel}`} data-testid="detail">
          <h2 className={styles.editTitle}>Editează instrumentul</h2>
          <p className={styles.editSubtitle}>
            Modificările apar pe pagină după ce serverul confirmă salvarea.
          </p>
          <InstrumentForm
            branduri={branduri}
            initial={instrument}
            onSubmit={handleSave}
            submitLabel="Salvează modificările"
            resetDupaSalvare={false}
            arataStatus
          />
          <button type="button" className={styles.cancel} onClick={() => schimbaModul(false)}>
            Renunță
          </button>
        </section>
      </div>
    );
  }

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
              width="800"
              height="800"
              fetchPriority="high"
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
          {instrument.brand_nume && <p className={styles.brand}>Marca {instrument.brand_nume}</p>}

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
            <dt>Marcă</dt>
            <dd>{instrument.brand_nume ?? "Fără marcă"}</dd>
            <dt>Livrare</dt>
            <dd>Gratuită, prin curier specializat</dd>
            <dt>Cod produs</dt>
            <dd>#{instrument.id}</dd>
            <dt>Adăugat la</dt>
            <dd>{new Date(instrument.created_at).toLocaleString("ro-RO")}</dd>
          </dl>

          <button
            type="button"
            className={styles.btnCart}
            onClick={() => onAddToCart(instrument)}
            disabled={!inStoc}
          >
            {inStoc ? "🛒 Adaugă în coș" : "Stoc epuizat"}
          </button>

          {error && (
            <p className="error" role="alert" data-testid="error">
              {error}
            </p>
          )}

          {/* Etapa 10: modificare și ștergere */}
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.btnEdit}
              onClick={() => schimbaModul(true)}
              data-testid="detail-edit"
            >
              ✎ Editează
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleDelete}
              data-testid="detail-delete"
            >
              Șterge
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
