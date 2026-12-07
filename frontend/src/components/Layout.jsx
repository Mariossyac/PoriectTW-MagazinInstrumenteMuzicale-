// frontend/src/components/Layout.jsx
// Layout comun tuturor paginilor: antet cu navigație, coș, comenzi, temă și subsol.
// Pagina curentă se desenează în locul lui <Outlet />.
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import CartDrawer from "./CartDrawer.jsx";
import CheckoutModal from "./CheckoutModal.jsx";
import OrdersModal from "./OrdersModal.jsx";
import { salveazaComanda } from "../api.js";
import styles from "./Layout.module.css";

// NavLink marchează singur pagina curentă
function navClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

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

export default function Layout() {
  // State-ul care trebuie să supraviețuiască navigării între pagini stă aici
  const [tema, setTema] = useState(temaInitiala);
  const [cos, setCos] = useState([]);
  const [cosDeschis, setCosDeschis] = useState(false);
  const [checkoutDeschis, setCheckoutDeschis] = useState(false);
  const [comandaPlasata, setComandaPlasata] = useState(null);
  const [comenziSesiune, setComenziSesiune] = useState(comenziInitiale);
  const [ordersModalDeschis, setOrdersModalDeschis] = useState(false);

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
          item.id === instrument.id ? { ...item, cantitate: item.cantitate + 1 } : item
        );
      }
      return [...prev, { ...instrument, cantitate: 1 }];
    });
    setCosDeschis(true);
  }

  function handleCresteCantitate(id) {
    setCos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, cantitate: item.cantitate + 1 } : item))
    );
  }

  function handleScadeCantitate(id) {
    setCos((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, cantitate: item.cantitate - 1 } : item))
        .filter((item) => item.cantitate > 0)
    );
  }

  // Eliminare din coș (folosită și de pagini, când un instrument e șters sau devine epuizat)
  function handleStergeDinCos(id) {
    setCos((prev) => prev.filter((item) => item.id !== id));
  }

  // Etapa 10: după editarea unui instrument, coșul primește numele/prețul/poza noi;
  // un instrument devenit epuizat iese din coș
  function handleActualizeazaInCos(instrument) {
    if (instrument.epuizat) {
      handleStergeDinCos(instrument.id);
      return;
    }
    setCos((prev) =>
      prev.map((item) =>
        item.id === instrument.id ? { ...instrument, cantitate: item.cantitate } : item
      )
    );
  }

  function handleGolesteCos() {
    setCos([]);
  }

  function handleDeschideCheckout() {
    setCosDeschis(false);
    setCheckoutDeschis(true);
  }

  // Finalizare comandă: întâi serverul, apoi ecranul.
  // Se trimit doar datele de livrare și { id, cantitate }; numărul, prețurile și totalul
  // vin de la server. O eroare (ex. instrument epuizat între timp) ajunge în CheckoutModal.
  async function handleFinalizareComanda(dateComanda) {
    const comandaNoua = await salveazaComanda({
      client: {
        nume: dateComanda.nume,
        telefon: dateComanda.telefon,
        email: dateComanda.email || null,
        oras: dateComanda.oras,
        adresa: dateComanda.adresa,
        observatii: dateComanda.observatii || null
      },
      plata: dateComanda.metodaPlata,
      articole: dateComanda.articole.map((i) => ({ id: i.id, cantitate: i.cantitate }))
    });

    const listaActualizata = [comandaNoua, ...comenziSesiune];
    setComenziSesiune(listaActualizata);
    try {
      sessionStorage.setItem("armonico_comenzi_sesiune", JSON.stringify(listaActualizata));
    } catch {
      // ignore
    }

    setComandaPlasata({
      numar: comandaNoua.numar,
      nume: comandaNoua.client.nume,
      total: comandaNoua.total,
      articoleCount: comandaNoua.articole.reduce((acc, i) => acc + i.cantitate, 0)
    });

    setCos([]);
    setCheckoutDeschis(false);
  }

  const totalArticoleCos = cos.reduce((acc, item) => acc + item.cantitate, 0);

  // Ce primesc paginile prin useOutletContext()
  const contextPagini = {
    onAddToCart: handleAdaugaInCos,
    onScoateDinCos: handleStergeDinCos,
    onActualizeazaInCos: handleActualizeazaInCos
  };

  return (
    <div className={styles.appWrapper}>
      {/* Toast notificare comandă plasată */}
      {comandaPlasata && (
        <aside className={styles.orderToast} role="status" aria-live="polite">
          <div className={styles.orderToastIcon}>🎉</div>
          <div className={styles.orderToastContent}>
            <h4>Comandă înregistrată cu succes!</h4>
            <p>
              Îți mulțumim, <strong>{comandaPlasata.nume}</strong>! Comanda ta{" "}
              <span className={styles.orderNumber}>#{comandaPlasata.numar}</span> (
              {comandaPlasata.articoleCount} instrumente,{" "}
              {comandaPlasata.total.toLocaleString("ro-RO")} RON) este înregistrată.
            </p>
          </div>
          <button
            type="button"
            className={styles.orderToastClose}
            onClick={() => setComandaPlasata(null)}
            aria-label="Închide notificarea"
          >
            ✕
          </button>
        </aside>
      )}

      {/* Antet comun */}
      <header className={styles.navbar}>
        <div className={styles.navbarTopRow}>
          <Link to="/" className={`${styles.brandGroup} ${styles.logoLink}`}>
            <h1 className={styles.logo}>
              ARMONICO<span className={styles.dot}>.</span>
            </h1>
            <span className={styles.brandTagline}>Music Store</span>
          </Link>

          <nav className={styles.nav} data-testid="nav">
            <NavLink to="/" end className={navClass}>
              Catalog
            </NavLink>
            <NavLink to="/despre" className={navClass}>
              Despre
            </NavLink>
          </nav>

          <div className={styles.navControls}>
            <button
              type="button"
              className={styles.ordersNavBtn}
              onClick={() => setOrdersModalDeschis(true)}
              aria-label="Vezi comenzile din această sesiune"
              title="Vezi comenzile din această sesiune de rulare"
            >
              <span>📋</span>
              <span>Comenzi</span>
              {comenziSesiune.length > 0 && (
                <span className={styles.ordersBadgePill}>{comenziSesiune.length}</span>
              )}
            </button>

            <button
              type="button"
              className={styles.cartToggleBtn}
              onClick={() => setCosDeschis(true)}
              aria-label="Deschide coșul de cumpărături"
            >
              <span className={styles.cartBtnIcon}>🛒</span>
              <span>Coș</span>
              {totalArticoleCos > 0 && (
                <span className={styles.cartBadgePill}>{totalArticoleCos}</span>
              )}
            </button>

            <button
              type="button"
              className={styles.themeToggle}
              onClick={handleTema}
              aria-pressed={tema === "dark"}
            >
              {tema === "dark" ? "Mod luminos" : "Mod întunecat"}
            </button>
          </div>
        </div>
      </header>

      {/* Pagina curentă */}
      <main className={styles.main}>
        <Outlet context={contextPagini} />
      </main>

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

      <CheckoutModal
        isOpen={checkoutDeschis}
        onClose={() => setCheckoutDeschis(false)}
        cos={cos}
        onFinalizareComanda={handleFinalizareComanda}
      />

      <OrdersModal
        isOpen={ordersModalDeschis}
        onClose={() => setOrdersModalDeschis(false)}
        comenzi={comenziSesiune}
      />

      <footer className={styles.storeFooter}>
        <p>&copy; 2026 ARMONICO Music Store. Proiect Tehnologii Web.</p>
      </footer>
    </div>
  );
}
