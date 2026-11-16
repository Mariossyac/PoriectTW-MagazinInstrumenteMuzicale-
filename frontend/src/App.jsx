// frontend/src/App.jsx
import { useEffect, useState } from "react";
import "./App.css";
import InstrumentList from "./components/InstrumentList.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import CheckoutModal from "./components/CheckoutModal.jsx";
import OrdersModal from "./components/OrdersModal.jsx";
import InstrumentForm from "./components/InstrumentForm.jsx";
import {
  createInstrument,
  deleteInstrument,
  fetchInstrumente,
  salveazaComanda,
  updateInstrument
} from "./api.js";

const CATEGORII_FILTRU = [
  { id: "toate", eticheta: "Toate" },
  { id: "corzi", eticheta: "Corzi" },
  { id: "clape", eticheta: "Clape" },
  { id: "percutie", eticheta: "Percuție" },
  { id: "suflat", eticheta: "Suflat" }
];

// Tema de pornire: cea a sistemului de operare
function temaInitiala() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Comenzile stocate în sesiunea curentă a browserului
function comenziInitiale() {
  try {
    const raw = sessionStorage.getItem("armonico_comenzi_sesiune");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [instrumente, setInstrumente] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const [tema, setTema] = useState(temaInitiala);
  const [categorieSelectata, setCategorieSelectata] = useState("toate");
  const [cos, setCos] = useState([]);
  const [cosDeschis, setCosDeschis] = useState(false);
  const [checkoutDeschis, setCheckoutDeschis] = useState(false);
  const [comandaPlasata, setComandaPlasata] = useState(null);
  const [comenziSesiune, setComenziSesiune] = useState(comenziInitiale);
  const [ordersModalDeschis, setOrdersModalDeschis] = useState(false);

  // Încărcarea datelor la montare (și la reîncercare manuală)
  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchInstrumente();
        if (!ignore) {
          setInstrumente(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(`Nu am putut încărca datele: ${err.message}. Rulează npm run api?`);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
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

  // Etapa 7: întâi serverul, apoi state-ul: pe ecran ajunge doar ce s-a salvat.
  // Nu prinde eroarea: o lasă să ajungă în formular, care o afișează lângă câmpuri.
  async function handleAdd(instrument) {
    const creat = await createInstrument(instrument); // serverul întoarce elementul cu id
    setInstrumente((prev) => [...prev, creat]);
  }

  async function handleToggle(id) {
    const instrument = instrumente.find((item) => item.id === id);
    try {
      setError(null);
      const actualizat = await updateInstrument(id, { epuizat: !instrument.epuizat });
      setInstrumente((prev) => prev.map((item) => (item.id === id ? actualizat : item)));
      // Un instrument devenit epuizat nu mai poate rămâne în coș
      if (actualizat.epuizat) {
        setCos((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      setError(`Nu s-a putut actualiza stocul: ${err.message}`);
    }
  }

  async function handleDelete(id) {
    try {
      setError(null);
      await deleteInstrument(id);
      setInstrumente((prev) => prev.filter((item) => item.id !== id));
      setCos((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(`Nu s-a putut șterge instrumentul: ${err.message}`);
    }
  }

  // Comutarea temei
  function handleTema() {
    const noua = tema === "dark" ? "light" : "dark";
    setTema(noua);
    document.documentElement.dataset.theme = noua;
  }

  // Adăugare în coș (actualizare imutabilă)
  function handleAdaugaInCos(instrument) {
    if (instrument.epuizat) return;

    setCos((prev) => {
      const existent = prev.find((item) => item.id === instrument.id);
      if (existent) {
        return prev.map((item) =>
          item.id === instrument.id
            ? { ...item, cantitate: item.cantitate + 1 }
            : item
        );
      }
      return [...prev, { ...instrument, cantitate: 1 }];
    });
    setCosDeschis(true);
  }

  // Creștere cantitate în coș
  function handleCresteCantitate(id) {
    setCos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, cantitate: item.cantitate + 1 } : item
      )
    );
  }

  // Scădere cantitate în coș
  function handleScadeCantitate(id) {
    setCos((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, cantitate: item.cantitate - 1 } : item
        )
        .filter((item) => item.cantitate > 0)
    );
  }

  // Eliminare din coș
  function handleStergeDinCos(id) {
    setCos((prev) => prev.filter((item) => item.id !== id));
  }

  // Golire coș
  function handleGolesteCos() {
    setCos([]);
  }

  // Deschidere Checkout
  function handleDeschideCheckout() {
    setCosDeschis(false);
    setCheckoutDeschis(true);
  }

  // Finalizare Comandă: salvată în db.json prin API și stocată în sesiunea curentă
  async function handleFinalizareComanda(dateComanda) {
    const numarComanda = `ARM-${Math.floor(1000 + Math.random() * 9000)}`;
    const comandaNoua = {
      numar: numarComanda,
      data: new Date().toLocaleString("ro-RO"),
      client: {
        nume: dateComanda.nume,
        telefon: dateComanda.telefon,
        email: dateComanda.email || null,
        oras: dateComanda.oras,
        adresa: dateComanda.adresa,
        observatii: dateComanda.observatii || null
      },
      plata: dateComanda.metodaPlata === "card" ? "Card online (3D Secure)" : "Ramburs la livrare",
      total: dateComanda.total,
      articole: dateComanda.articole.map((i) => ({
        id: i.id,
        nume: i.nume,
        pret: i.pret,
        cantitate: i.cantitate,
        subtotal: i.pret * i.cantitate
      }))
    };

    // 1. Salvare asincronă pe serverul mock json-server (în db.json)
    try {
      await salveazaComanda(comandaNoua);
    } catch (err) {
      console.warn("Nu s-a putut salva comanda în db.json prin API:", err);
    }

    // 2. Salvare în starea sesiunii curente a aplicației
    const listaActualizata = [comandaNoua, ...comenziSesiune];
    setComenziSesiune(listaActualizata);

    // 3. Persistență în sessionStorage pentru sesiunea curentă de navigare
    try {
      sessionStorage.setItem("armonico_comenzi_sesiune", JSON.stringify(listaActualizata));
    } catch {
      // ignore
    }

    setComandaPlasata({
      numar: numarComanda,
      nume: dateComanda.nume,
      total: dateComanda.total,
      articoleCount: dateComanda.articole.reduce((acc, i) => acc + i.cantitate, 0)
    });

    setCos([]);
    setCheckoutDeschis(false);
  }

  // Valori derivate
  const total = instrumente.length;
  const active = instrumente.filter((item) => !item.epuizat).length;
  const totalArticoleCos = cos.reduce((acc, item) => acc + item.cantitate, 0);

  // Filtrare derivată din lista principală
  const instrumenteFiltrate = categorieSelectata === "toate"
    ? instrumente
    : instrumente.filter((item) => item.categorie === categorieSelectata);

  return (
    <div className="app-wrapper">
      {/* Toast notificare comandă plasată */}
      {comandaPlasata && (
        <aside className="order-toast" role="status" aria-live="polite">
          <div className="order-toast-icon">🎉</div>
          <div className="order-toast-content">
            <h4>Comandă înregistrată cu succes!</h4>
            <p>
              Îți mulțumim, <strong>{comandaPlasata.nume}</strong>! Comanda ta{" "}
              <span className="order-number">#{comandaPlasata.numar}</span> ({comandaPlasata.articoleCount} instrumente, {comandaPlasata.total.toLocaleString("ro-RO")} RON) este înregistrată.
            </p>
          </div>
          <button
            type="button"
            className="order-toast-close"
            onClick={() => setComandaPlasata(null)}
            aria-label="Închide notificarea"
          >
            ✕
          </button>
        </aside>
      )}

      {/* Header magazin */}
      <header className="navbar">
        {/* Rândul 1: Logo & Nume în stânga, Butoane acțiuni lipite în dreapta */}
        <div className="navbar-top-row">
          <div className="brand-group">
            <h1 className="logo">
              ARMONICO<span className="dot">.</span>
            </h1>
            <span className="brand-tagline">Music Store</span>
          </div>

          <div className="nav-controls">
            {/* Buton Istoric Comenzi Sesiune */}
            <button
              type="button"
              className="orders-nav-btn"
              onClick={() => setOrdersModalDeschis(true)}
              aria-label="Vezi comenzile din această sesiune"
              title="Vezi comenzile din această sesiune de rulare"
            >
              <span className="orders-nav-icon">📋</span>
              <span className="orders-nav-text">Comenzi</span>
              {comenziSesiune.length > 0 && (
                <span className="orders-badge-pill">{comenziSesiune.length}</span>
              )}
            </button>

            {/* Buton Coș de cumpărături */}
            <button
              type="button"
              className="cart-toggle-btn"
              onClick={() => setCosDeschis(true)}
              aria-label="Deschide coșul de cumpărături"
            >
              <span className="cart-btn-icon">🛒</span>
              <span className="cart-btn-text">Coș</span>
              {totalArticoleCos > 0 && (
                <span className="cart-badge-pill">{totalArticoleCos}</span>
              )}
            </button>

            {/* Comutator Dark / Light Mode */}
            <button
              type="button"
              className="theme-toggle"
              onClick={handleTema}
              aria-pressed={tema === "dark"}
            >
              {tema === "dark" ? "Mod luminos" : "Mod întunecat"}
            </button>
          </div>
        </div>

        {/* Rândul 2: Stocul afișat pe următorul rând */}
        <div className="navbar-bottom-row">
          <p className="header-stats">
            Avem <span className="stat-highlight">{loading ? "..." : total}</span> instrumente, dintre care <span className="stat-highlight">{loading ? "..." : active}</span> în stoc
          </p>
        </div>
      </header>

      {/* Hero Banner Magazin */}
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-pill">Colecția Nouă 2026</span>
          <h2>Sunetul prinde viață</h2>
          <p>
            Explorează instrumente muzicale profesionale atent selectate. Adaugă-le în coș și verifică disponibilitatea în timp real.
          </p>
        </div>
      </section>

      {/* Etapa 7: formularul în stânga, catalogul în dreapta */}
      <main className="main-container">
        <aside className="panel form-panel">
          <h2 className="panel-title">Adaugă instrument</h2>
          <p className="panel-subtitle">Produsul apare în catalog după ce serverul confirmă salvarea.</p>
          <InstrumentForm onAdd={handleAdd} />
        </aside>

        <section className="store-section">
          <div className="catalog-header">
            <div>
              <h2 className="section-title">Catalog Produse</h2>
              <p className="section-subtitle">
                {loading
                  ? "Se pregătesc datele din server..."
                  : `Afișăm ${instrumenteFiltrate.length} din ${total} instrumente muzicale`}
              </p>
            </div>
            
            {/* Filtre pe categorii - vizibile după încărcare */}
            {!loading && instrumente.length > 0 && (
              <div className="filter-bar">
                <span className="filter-label">Categorii:</span>
                <div className="filter-buttons">
                  {CATEGORII_FILTRU.map((cat) => {
                    const numar = cat.id === "toate"
                      ? instrumente.length
                      : instrumente.filter((i) => i.categorie === cat.id).length;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        className={`filter-btn ${categorieSelectata === cat.id ? "active" : ""}`}
                        onClick={() => setCategorieSelectata(cat.id)}
                      >
                        {cat.eticheta} <span className="filter-count">({numar})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Starea de Încărcare */}
          {loading && (
            <p className="info" data-testid="loading">
              <span className="loading-spinner" aria-hidden="true"></span>
              Se încarcă catalogul de instrumente muzicale...
            </p>
          )}

          {/* Starea de Eroare (încărcare, bifare sau ștergere eșuată) */}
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
              onAddToCart={handleAdaugaInCos}
            />
          )}
        </section>
      </main>

      {/* Drawer Coș de cumpărături */}
      <CartDrawer
        isOpen={cosDeschis}
        onClose={() => setCosDeschis(false)}
        cos={cos}
        onCreste={handleCresteCantitate}
        onScade={handleScadeCantitate}
        onSterge={handleStergeDinCos}
        onGoleste={handleGolesteCos}
        onDeschideCheckout={handleDeschideCheckout}
      />

      {/* Modal Checkout */}
      <CheckoutModal
        isOpen={checkoutDeschis}
        onClose={() => setCheckoutDeschis(false)}
        cos={cos}
        onFinalizareComanda={handleFinalizareComanda}
      />

      {/* Modal Istoric Comenzi Sesiune */}
      <OrdersModal
        isOpen={ordersModalDeschis}
        onClose={() => setOrdersModalDeschis(false)}
        comenzi={comenziSesiune}
      />

      {/* Footer magazin */}
      <footer className="store-footer">
        <p>&copy; 2026 ARMONICO Music Store. Toate drepturile rezervate.</p>
      </footer>
    </div>
  );
}
