// frontend/src/components/CheckoutModal.jsx
import { useState } from "react";

export default function CheckoutModal({
  isOpen,
  onClose,
  cos,
  onFinalizareComanda
}) {
  const [nume, setNume] = useState("");
  const [telefon, setTelefon] = useState("");
  const [email, setEmail] = useState("");
  const [oras, setOras] = useState("");
  const [adresa, setAdresa] = useState("");
  const [metodaPlata, setMetodaPlata] = useState("card");
  const [observatii, setObservatii] = useState("");

  const [erori, setErori] = useState({});
  const [procesare, setProcesare] = useState(false);

  if (!isOpen) return null;

  const totalCos = cos.reduce((acc, item) => acc + item.pret * item.cantitate, 0);
  const totalArticole = cos.reduce((acc, item) => acc + item.cantitate, 0);

  function valideazaFormular() {
    const noiErori = {};
    if (!nume.trim() || nume.trim().length < 3) {
      noiErori.nume = "Te rugăm să introduci numele complet (minim 3 caractere).";
    }
    if (!telefon.trim() || !/^(\+40|0)[0-9]{9}$/.test(telefon.replace(/\s+/g, ""))) {
      noiErori.telefon = "Introdu un număr valid de telefon (ex: 0721234567).";
    }
    if (!oras.trim()) {
      noiErori.oras = "Orașul și județul sunt obligatorii.";
    }
    if (!adresa.trim() || adresa.trim().length < 5) {
      noiErori.adresa = "Introdu adresa completă de livrare (stradă, număr, bloc).";
    }
    return noiErori;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const gasite = valideazaFormular();
    if (Object.keys(gasite).length > 0) {
      setErori(gasite);
      return;
    }

    setErori({});
    setProcesare(true);

    // Simulăm o scurtă procesare asincronă pentru senzația de sistem real
    setTimeout(() => {
      setProcesare(false);
      onFinalizareComanda({
        nume,
        telefon,
        email,
        oras,
        adresa,
        metodaPlata,
        observatii,
        total: totalCos,
        articole: cos
      });
    }, 700);
  }

  return (
    <div className="checkout-backdrop" onClick={onClose}>
      <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header Modal */}
        <div className="checkout-header">
          <div>
            <span className="checkout-pill">Finalizare comandă</span>
            <h2 className="checkout-title">Detalii Livrare & Plată</h2>
          </div>
          <button
            type="button"
            className="checkout-close-btn"
            onClick={onClose}
            aria-label="Închide fereastra de comandă"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="checkout-form-container">
          {/* Coloana Stânga: Formular Date */}
          <div className="checkout-form-fields">
            <h3 className="form-section-title">1. Informații de Contact & Livrare</h3>

            <div className="form-group">
              <label htmlFor="nume" className="form-label">
                Nume și Prenume <span className="req">*</span>
              </label>
              <input
                id="nume"
                type="text"
                className={`form-input ${erori.nume ? "input-error" : ""}`}
                placeholder="ex: Andrei Popescu"
                value={nume}
                onChange={(e) => setNume(e.target.value)}
              />
              {erori.nume && <span className="error-hint">{erori.nume}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="telefon" className="form-label">
                  Telefon <span className="req">*</span>
                </label>
                <input
                  id="telefon"
                  type="tel"
                  className={`form-input ${erori.telefon ? "input-error" : ""}`}
                  placeholder="07xxxxxxxx"
                  value={telefon}
                  onChange={(e) => setTelefon(e.target.value)}
                />
                {erori.telefon && <span className="error-hint">{erori.telefon}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email (opțional)
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  placeholder="nume@exemplu.ro"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="oras" className="form-label">
                Oraș și Județ <span className="req">*</span>
              </label>
              <input
                id="oras"
                type="text"
                className={`form-input ${erori.oras ? "input-error" : ""}`}
                placeholder="ex: București, Sector 1"
                value={oras}
                onChange={(e) => setOras(e.target.value)}
              />
              {erori.oras && <span className="error-hint">{erori.oras}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="adresa" className="form-label">
                Adresă de livrare <span className="req">*</span>
              </label>
              <textarea
                id="adresa"
                rows="2"
                className={`form-input form-textarea ${erori.adresa ? "input-error" : ""}`}
                placeholder="Strada, Numărul, Bloc, Scara, Apartament"
                value={adresa}
                onChange={(e) => setAdresa(e.target.value)}
              ></textarea>
              {erori.adresa && <span className="error-hint">{erori.adresa}</span>}
            </div>

            <h3 className="form-section-title">2. Metodă de Plată</h3>
            <div className="payment-options">
              <label className={`payment-option ${metodaPlata === "card" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="metodaPlata"
                  value="card"
                  checked={metodaPlata === "card"}
                  onChange={() => setMetodaPlata("card")}
                />
                <span className="payment-icon">💳</span>
                <div className="payment-info">
                  <span className="payment-title">Plată online cu cardul</span>
                  <span className="payment-desc">Tranzacție securizată 3D Secure</span>
                </div>
              </label>

              <label className={`payment-option ${metodaPlata === "ramburs" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="metodaPlata"
                  value="ramburs"
                  checked={metodaPlata === "ramburs"}
                  onChange={() => setMetodaPlata("ramburs")}
                />
                <span className="payment-icon">💵</span>
                <div className="payment-info">
                  <span className="payment-title">Ramburs la livrare</span>
                  <span className="payment-desc">Plătești curierului la primirea coletului</span>
                </div>
              </label>
            </div>

            <div className="form-group" style={{ marginTop: "1rem" }}>
              <label htmlFor="observatii" className="form-label">
                Observații comandă (opțional)
              </label>
              <input
                id="observatii"
                type="text"
                className="form-input"
                placeholder="ex: Sunați la interfon 14, interval 12:00 - 16:00"
                value={observatii}
                onChange={(e) => setObservatii(e.target.value)}
              />
            </div>
          </div>

          {/* Coloana Dreapta: Rezumat Comandă */}
          <div className="checkout-order-summary">
            <h3 className="summary-title">Rezumatul Comenzii</h3>
            <p className="summary-articles-count">
              {totalArticole} {totalArticole === 1 ? "instrument muzical" : "instrumente muzicale"}
            </p>

            <ul className="summary-items-list">
              {cos.map((item) => (
                <li key={item.id} className="summary-item-row">
                  <img src={item.imagine} alt={item.nume} className="summary-item-thumb" />
                  <div className="summary-item-info">
                    <span className="summary-item-name">{item.nume}</span>
                    <span className="summary-item-qty">
                      {item.cantitate} × {item.pret.toLocaleString("ro-RO")} RON
                    </span>
                  </div>
                  <span className="summary-item-subtotal">
                    {(item.pret * item.cantitate).toLocaleString("ro-RO")} RON
                  </span>
                </li>
              ))}
            </ul>

            <div className="summary-totals-box">
              <div className="summary-row">
                <span>Subtotal produse:</span>
                <span>{totalCos.toLocaleString("ro-RO")} RON</span>
              </div>
              <div className="summary-row">
                <span>Livrare curier specializat:</span>
                <span className="free-shipping">GRATUIT 🎁</span>
              </div>
              <div className="summary-total-divider"></div>
              <div className="summary-total-final">
                <span>Total de achitat:</span>
                <span className="total-highlight">
                  {totalCos.toLocaleString("ro-RO")} <span className="curr">RON</span>
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="btn-submit-order"
              disabled={procesare}
            >
              {procesare ? (
                <>
                  <span className="loading-spinner" aria-hidden="true"></span>
                  Se procesează comanda...
                </>
              ) : (
                `Confirmă comanda • ${totalCos.toLocaleString("ro-RO")} RON`
              )}
            </button>

            <p className="security-notice">
              🔒 Datele tale sunt protejate. Garanție 24 de luni inclusă pentru toate produsele.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

