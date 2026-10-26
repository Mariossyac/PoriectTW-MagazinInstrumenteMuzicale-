// frontend/src/App.jsx
import { useState } from "react";
import "./App.css";
import InstrumentList from "./components/InstrumentList.jsx";
import CartDrawer from "./components/CartDrawer.jsx";

// Datele inițiale ale catalogului (valori de pornire pentru state)
const INSTRUMENTE_INITIALE = [
  {
    id: 1,
    nume: "Chitară Acustică Yamaha FG800",
    categorie: "corzi",
    inStoc: true,
    pret: 1250,
    imagine: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    nume: "Pian Digital Roland FP-30X",
    categorie: "clape",
    inStoc: false,
    pret: 3400,
    imagine: "https://images.unsplash.com/photo-1520523839898-50712702758f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    nume: "Set Tobe Acustice Pearl Export",
    categorie: "percutie",
    inStoc: true,
    pret: 4200,
    imagine: "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    nume: "Chitară Electrică Fender Stratocaster",
    categorie: "corzi",
    inStoc: true,
    pret: 4950,
    imagine: "https://images.unsplash.com/photo-1564186763535-ebb21ef5277f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    nume: "Sintetizator Korg Minilogue XD",
    categorie: "clape",
    inStoc: true,
    pret: 2890,
    imagine: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    nume: "Saxofon Alto Yamaha YAS-280",
    categorie: "suflat",
    inStoc: false,
    pret: 5100,
    imagine: "https://images.unsplash.com/photo-1525994886773-080587e161c2?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 7,
    nume: "Cajon Percuție Meinl Snarecraft",
    categorie: "percutie",
    inStoc: true,
    pret: 650,
    imagine: "https://images.unsplash.com/photo-1543443436-b605809f6e52?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 8,
    nume: "Trompetă Bach Stradivarius 180S37",
    categorie: "suflat",
    inStoc: true,
    pret: 6800,
    imagine: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 9,
    nume: "Chitară Bas Ibanez SR300E",
    categorie: "corzi",
    inStoc: true,
    pret: 1750,
    imagine: "https://images.unsplash.com/photo-1460036521480-ff49c08c2781?auto=format&fit=crop&w=600&q=80"
  }
];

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

export default function App() {
  const [instrumente, setInstrumente] = useState(INSTRUMENTE_INITIALE);
  const [tema, setTema] = useState(temaInitiala);
  const [categorieSelectata, setCategorieSelectata] = useState("toate");
  const [cos, setCos] = useState([]);
  const [cosDeschis, setCosDeschis] = useState(false);

  // Actualizare imutabilă stoc: listă nouă, obiect nou pentru elementul schimbat
  function handleToggle(id) {
    setInstrumente((prev) =>
      prev.map((item) => (item.id === id ? { ...item, inStoc: !item.inStoc } : item))
    );
  }

  // Ștergere imutabilă din catalog
  function handleDelete(id) {
    setInstrumente((prev) => prev.filter((item) => item.id !== id));
    // Opțional: dacă e șters din catalog, îl eliminăm și din coș
    setCos((prev) => prev.filter((item) => item.id !== id));
  }

  // Comutarea temei
  function handleTema() {
    const noua = tema === "dark" ? "light" : "dark";
    setTema(noua);
    document.documentElement.dataset.theme = noua;
  }

  // Adăugare în coș (actualizare imutabilă)
  function handleAdaugaInCos(instrument) {
    if (!instrument.inStoc) return;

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

  // Scădere cantitate în coș (elimină dacă ajunge la 0)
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

  // Valori derivate
  const total = instrumente.length;
  const active = instrumente.filter((item) => item.inStoc).length;
  const totalArticoleCos = cos.reduce((acc, item) => acc + item.cantitate, 0);

  // Filtrare derivată din lista principală
  const instrumenteFiltrate = categorieSelectata === "toate"
    ? instrumente
    : instrumente.filter((item) => item.categorie === categorieSelectata);

  return (
    <div className="app-wrapper">
      {/* Header magazin */}
      <header className="navbar">
        <div className="brand-group">
          <h1 className="logo">
            ARMONICO<span className="dot">.</span>
          </h1>
          <span className="brand-tagline">Music Store</span>
        </div>

        <div className="nav-controls">
          <p className="header-stats">
            Avem <span className="stat-highlight">{total}</span> instrumente, dintre care <span className="stat-highlight">{active}</span> în stoc
          </p>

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

      {/* Catalog magazin */}
      <main className="main-container">
        <section className="store-section">
          <div className="catalog-header">
            <div>
              <h2 className="section-title">Catalog Produse</h2>
              <p className="section-subtitle">
                Afișăm {instrumenteFiltrate.length} din {total} instrumente muzicale
              </p>
            </div>
            
            {/* Filtre pe categorii */}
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
          </div>

          <InstrumentList
            instrumente={instrumenteFiltrate}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onAddToCart={handleAdaugaInCos}
          />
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
      />

      {/* Footer magazin */}
      <footer className="store-footer">
        <p>&copy; 2026 ARMONICO Music Store. Toate drepturile rezervate.</p>
      </footer>
    </div>
  );
}
