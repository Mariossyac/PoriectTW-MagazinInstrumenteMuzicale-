// frontend/src/pages/InstrumentePage.jsx
// Pagina principală (/): formularul de adăugare și catalogul de instrumente.
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import InstrumentList from "../components/InstrumentList.jsx";
import InstrumentForm from "../components/InstrumentForm.jsx";
import {
  createInstrument,
  deleteInstrument,
  fetchBranduri,
  fetchInstrumente,
  updateInstrument
} from "../api.js";
import { CATEGORII_FILTRU } from "../constants.js";
import styles from "./InstrumentePage.module.css";

export default function InstrumentePage() {
  // Funcțiile coșului vin din Layout (coșul trebuie să rămână la schimbarea paginii)
  const { onAddToCart, onScoateDinCos } = useOutletContext();

  const [instrumente, setInstrumente] = useState([]);
  const [branduri, setBranduri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [categorieSelectata, setCategorieSelectata] = useState("toate");
  // Formularul pliabil: pornește închis; rămâne montat (nu-și pierde datele), doar se ascunde.
  const [formDeschis, setFormDeschis] = useState(false);

  // Încărcarea datelor la montare (și la reîncercare manuală)
  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        // cele două cereri pleacă în paralel
        const [dateInstrumente, dateBranduri] = await Promise.all([
          fetchInstrumente(),
          fetchBranduri()
        ]);
        if (!ignore) {
          setInstrumente(dateInstrumente);
          setBranduri(dateBranduri);
        }
      } catch (err) {
        if (!ignore) {
          setError(`Nu am putut încărca datele: ${err.message}. Rulează backend-ul (cd backend && npm run dev)?`);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [reloadTrigger]);

  function handleRetry() {
    setReloadTrigger((prev) => prev + 1);
  }

  // Întâi serverul, apoi state-ul: pe ecran ajunge doar ce s-a salvat.
  // Nu prinde eroarea: o lasă să ajungă în formular, care o afișează lângă câmpuri.
  async function handleAdd(instrument) {
    const creat = await createInstrument(instrument); // serverul întoarce elementul cu id
    setInstrumente((prev) => [creat, ...prev]); // cele mai noi primele, ca la server
  }

  async function handleToggle(id) {
    const instrument = instrumente.find((item) => item.id === id);
    try {
      setError(null);
      const actualizat = await updateInstrument(id, { epuizat: !instrument.epuizat });
      setInstrumente((prev) => prev.map((item) => (item.id === id ? actualizat : item)));
      // Un instrument devenit epuizat nu mai poate rămâne în coș
      if (actualizat.epuizat) onScoateDinCos(id);
    } catch (err) {
      setError(`Nu s-a putut actualiza stocul: ${err.message}`);
    }
  }

  async function handleDelete(id) {
    try {
      setError(null);
      await deleteInstrument(id);
      setInstrumente((prev) => prev.filter((item) => item.id !== id));
      onScoateDinCos(id);
    } catch (err) {
      setError(`Nu s-a putut șterge instrumentul: ${err.message}`);
    }
  }

  // Valori derivate
  const total = instrumente.length;
  const active = instrumente.filter((item) => !item.epuizat).length;
  const instrumenteFiltrate =
    categorieSelectata === "toate"
      ? instrumente
      : instrumente.filter((item) => item.categorie === categorieSelectata);

  return (
    <>
      {/* Hero Banner Magazin */}
      <section className={styles.heroBanner}>
        <div className={styles.heroContent}>
          <span className={styles.heroPill}>Colecția Nouă 2026</span>
          <h2>
            Sunetul <span className={styles.heroAccent}>prinde viață</span>
          </h2>
          <p>
            Explorează instrumente muzicale profesionale atent selectate. Adaugă-le în coș și
            verifică disponibilitatea în timp real.
          </p>
          <p className={styles.headerStats}>
            Avem <span className={styles.statHighlight}>{loading ? "..." : total}</span>{" "}
            instrumente, dintre care{" "}
            <span className={styles.statHighlight}>{loading ? "..." : active}</span> în stoc
          </p>
        </div>
      </section>

      {/* Formularul pliabil deasupra, catalogul pe toată lățimea */}
      <div className={styles.mainContainer}>
        <section className={`panel ${styles.formPanel}`}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Adaugă instrument</h2>
              <p className={styles.panelSubtitle}>
                Produsul apare în catalog după ce serverul confirmă salvarea.
              </p>
            </div>
            <button
              type="button"
              className={styles.formToggle}
              onClick={() => setFormDeschis((prev) => !prev)}
              aria-expanded={formDeschis}
              aria-controls="panou-formular"
            >
              <span className={styles.formToggleIcon} aria-hidden="true">
                {formDeschis ? "−" : "+"}
              </span>
              {formDeschis ? "Ascunde formularul" : "Adaugă instrument"}
            </button>
          </div>
          <div id="panou-formular" className={styles.formBody} hidden={!formDeschis}>
            <InstrumentForm branduri={branduri} onSubmit={handleAdd} />
          </div>
        </section>

        <section>
          <div className={styles.catalogHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Catalog Produse</h2>
              <p className={styles.sectionSubtitle}>
                {loading
                  ? "Se pregătesc datele din server..."
                  : `Afișăm ${instrumenteFiltrate.length} din ${total} instrumente muzicale`}
              </p>
            </div>

            {/* Filtre pe categorii - vizibile după încărcare */}
            {!loading && instrumente.length > 0 && (
              <div className={styles.filterBar}>
                <span className={styles.filterLabel}>Categorii:</span>
                <div className={styles.filterButtons}>
                  {CATEGORII_FILTRU.map((cat) => {
                    const numar =
                      cat.id === "toate"
                        ? instrumente.length
                        : instrumente.filter((i) => i.categorie === cat.id).length;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        className={
                          categorieSelectata === cat.id
                            ? `${styles.filterBtn} ${styles.active}`
                            : styles.filterBtn
                        }
                        onClick={() => setCategorieSelectata(cat.id)}
                      >
                        {cat.eticheta} <span className={styles.filterCount}>({numar})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Starea de încărcare */}
          {loading && (
            <p className="info" data-testid="loading">
              <span className="loading-spinner" aria-hidden="true"></span>
              Se încarcă catalogul de instrumente muzicale...
            </p>
          )}

          {/* Starea de eroare (încărcare, bifare sau ștergere eșuată) */}
          {error && (
            <div className="error-container">
              <p className="error" role="alert" data-testid="error">
                {error}
              </p>
              <button type="button" className="retry-btn" onClick={handleRetry}>
                🔄 Reîncearcă conexiunea
              </button>
            </div>
          )}

          {/* Lista rămâne pe ecran și când o bifare/ștergere eșuează */}
          {!loading && !(error && instrumente.length === 0) && (
            <InstrumentList
              instrumente={instrumenteFiltrate}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onAddToCart={onAddToCart}
            />
          )}
        </section>
      </div>
    </>
  );
}
