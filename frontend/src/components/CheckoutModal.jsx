// frontend/src/components/CheckoutModal.jsx
import useDialog from "./useDialog.js";
import styles from "./CheckoutModal.module.css";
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
  const dialogRef = useDialog(isOpen, onClose);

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

  async function handleSubmit(e) {
    e.preventDefault();
    const gasite = valideazaFormular();
    if (Object.keys(gasite).length > 0) {
      setErori(gasite);
      // focusul merge pe primul câmp greșit, în ordinea din formular
      const primul = ["nume", "telefon", "oras", "adresa"].find((camp) => gasite[camp]);
      document.getElementById(primul)?.focus();
      return;
    }

    setErori({});
    setProcesare(true);
    try {
      // Serverul validează din nou datele și recalculează totalul din catalog
      await onFinalizareComanda({
        nume,
        telefon,
        email,
        oras,
        adresa,
        metodaPlata,
        observatii,
        articole: cos
      });
    } catch (err) {
      setErori({ server: err.message });
    } finally {
      setProcesare(false);
    }
  }

  return (
    <div className={styles.checkoutBackdrop} onClick={onClose}>
      <div
        ref={dialogRef}
        className={styles.checkoutModal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-titlu"
        tabIndex={-1}
      >
        {/* Header Modal */}
        <div className={styles.checkoutHeader}>
          <div>
            <span className={styles.checkoutPill}>Finalizare comandă</span>
            <h2 id="checkout-titlu" className={styles.checkoutTitle}>
              Detalii Livrare & Plată
            </h2>
          </div>
          <button
            type="button"
            className={styles.checkoutCloseBtn}
            onClick={onClose}
            aria-label="Închide fereastra de comandă"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.checkoutFormContainer}>
          {/* Coloana Stânga: Formular Date */}
          <div className="checkout-form-fields">
            <h3 className={styles.formSectionTitle}>1. Informații de Contact & Livrare</h3>

            <div className="form-group">
              <label htmlFor="nume" className="form-label">
                Nume și Prenume <span className="req">*</span>
              </label>
              <input
                id="nume"
                name="nume"
                type="text"
                autoComplete="name"
                aria-invalid={Boolean(erori.nume)}
                aria-describedby={erori.nume ? "nume-eroare" : undefined}
                className={`form-input ${erori.nume ? "input-error" : ""}`}
                placeholder="ex: Andrei Popescu"
                value={nume}
                onChange={(e) => setNume(e.target.value)}
              />
              {erori.nume && (
                <span id="nume-eroare" className="error-hint">
                  {erori.nume}
                </span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="telefon" className="form-label">
                  Telefon <span className="req">*</span>
                </label>
                <input
                  id="telefon"
                  name="telefon"
                  type="tel"
                  autoComplete="tel"
                  aria-invalid={Boolean(erori.telefon)}
                  aria-describedby={erori.telefon ? "telefon-eroare" : undefined}
                  className={`form-input ${erori.telefon ? "input-error" : ""}`}
                  placeholder="07xxxxxxxx"
                  value={telefon}
                  onChange={(e) => setTelefon(e.target.value)}
                />
                {erori.telefon && (
                  <span id="telefon-eroare" className="error-hint">
                    {erori.telefon}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email (opțional)
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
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
                name="oras"
                type="text"
                autoComplete="address-level2"
                aria-invalid={Boolean(erori.oras)}
                aria-describedby={erori.oras ? "oras-eroare" : undefined}
                className={`form-input ${erori.oras ? "input-error" : ""}`}
                placeholder="ex: București, Sector 1"
                value={oras}
                onChange={(e) => setOras(e.target.value)}
              />
              {erori.oras && (
                <span id="oras-eroare" className="error-hint">
                  {erori.oras}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="adresa" className="form-label">
                Adresă de livrare <span className="req">*</span>
              </label>
              <textarea
                id="adresa"
                name="adresa"
                rows="2"
                autoComplete="street-address"
                aria-invalid={Boolean(erori.adresa)}
                aria-describedby={erori.adresa ? "adresa-eroare" : undefined}
                className={`form-input form-textarea ${erori.adresa ? "input-error" : ""}`}
                placeholder="Strada, Numărul, Bloc, Scara, Apartament"
                value={adresa}
                onChange={(e) => setAdresa(e.target.value)}
              ></textarea>
              {erori.adresa && (
                <span id="adresa-eroare" className="error-hint">
                  {erori.adresa}
                </span>
              )}
            </div>

            <h3 className={styles.formSectionTitle}>2. Metodă de Plată</h3>
            <div className={styles.paymentOptions}>
              <label className={`${styles.paymentOption} ${metodaPlata === "card" ? styles.selected : ""}`}>
                <input
                  type="radio"
                  name="metodaPlata"
                  value="card"
                  checked={metodaPlata === "card"}
                  onChange={() => setMetodaPlata("card")}
                />
                <div className={styles.paymentInfo}>
                  <span className={styles.paymentTitle}>Plată online cu cardul</span>
                  <span className={styles.paymentDesc}>Tranzacție securizată 3D Secure</span>
                </div>
              </label>

              <label className={`${styles.paymentOption} ${metodaPlata === "ramburs" ? styles.selected : ""}`}>
                <input
                  type="radio"
                  name="metodaPlata"
                  value="ramburs"
                  checked={metodaPlata === "ramburs"}
                  onChange={() => setMetodaPlata("ramburs")}
                />
                <div className={styles.paymentInfo}>
                  <span className={styles.paymentTitle}>Ramburs la livrare</span>
                  <span className={styles.paymentDesc}>Plătești curierului la primirea coletului</span>
                </div>
              </label>
            </div>

            <div className="form-group" style={{ marginTop: "1rem" }}>
              <label htmlFor="observatii" className="form-label">
                Observații comandă (opțional)
              </label>
              <input
                id="observatii"
                name="observatii"
                type="text"
                autoComplete="off"
                className="form-input"
                placeholder="ex: Sunați la interfon 14, interval 12:00 - 16:00"
                value={observatii}
                onChange={(e) => setObservatii(e.target.value)}
              />
            </div>
          </div>

          {/* Coloana Dreapta: Rezumat Comandă */}
          <div className={styles.checkoutOrderSummary}>
            <h3 className={styles.summaryTitle}>Rezumatul Comenzii</h3>
            <p className={styles.summaryArticlesCount}>
              {totalArticole} {totalArticole === 1 ? "instrument muzical" : "instrumente muzicale"}
            </p>

            <ul className={styles.summaryItemsList}>
              {cos.map((item) => (
                <li key={item.id} className={styles.summaryItemRow}>
                  {item.imagine ? (
                    <img
                      src={item.imagine}
                      alt={item.nume}
                      width="44"
                      height="44"
                      className={styles.summaryItemThumb}
                    />
                  ) : (
                    <span className={styles.summaryItemPlaceholder} aria-hidden="true">
                      🎵
                    </span>
                  )}
                  <div className={styles.summaryItemInfo}>
                    <span className={styles.summaryItemName}>{item.nume}</span>
                    <span className={styles.summaryItemQty}>
                      {item.cantitate} × {item.pret.toLocaleString("ro-RO")} RON
                    </span>
                  </div>
                  <span className={styles.summaryItemSubtotal}>
                    {(item.pret * item.cantitate).toLocaleString("ro-RO")} RON
                  </span>
                </li>
              ))}
            </ul>

            <div className={styles.summaryTotalsBox}>
              <div className={styles.summaryRow}>
                <span>Subtotal produse:</span>
                <span>{totalCos.toLocaleString("ro-RO")} RON</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Livrare curier specializat:</span>
                <span className={styles.freeShipping}>Gratuit</span>
              </div>
              <div className={styles.summaryTotalDivider}></div>
              <div className={styles.summaryTotalFinal}>
                <span>Total de achitat:</span>
                <span className={styles.totalHighlight}>
                  {totalCos.toLocaleString("ro-RO")} <span className="curr">RON</span>
                </span>
              </div>
            </div>

            {erori.server && (
              <p className="error" role="alert" data-testid="checkout-error">
                Comanda nu a putut fi plasată: {erori.server}
              </p>
            )}

            <button
              type="submit"
              className={styles.btnSubmitOrder}
              disabled={procesare}
            >
              {procesare ? (
                <>
                  <span className="loading-spinner" aria-hidden="true"></span>
                  Se procesează comanda…
                </>
              ) : (
                `Confirmă comanda • ${totalCos.toLocaleString("ro-RO")} RON`
              )}
            </button>

            <p className={styles.securityNotice}>
              Datele tale sunt protejate. Garanție 24 de luni inclusă pentru toate produsele.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

