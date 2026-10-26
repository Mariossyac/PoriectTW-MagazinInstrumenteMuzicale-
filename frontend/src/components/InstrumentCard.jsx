// frontend/src/components/InstrumentCard.jsx

const ETICHETE_CATEGORIE = {
  corzi: "Corzi",
  clape: "Claviaturi & Piane",
  percutie: "Percuție",
  suflat: "Suflat"
};

export default function InstrumentCard({ instrument, onToggle, onDelete, onAddToCart }) {
  return (
    <li className={instrument.inStoc ? "instrument-card" : "instrument-card done"}>
      {/* Imaginea produsului */}
      <div className="card-image-wrap">
        {instrument.imagine ? (
          <img
            src={instrument.imagine}
            alt={instrument.nume}
            className="product-img"
            loading="lazy"
          />
        ) : (
          <div className="product-img-placeholder">
            <span>🎵</span>
          </div>
        )}
        <span className={`status ${instrument.inStoc ? "status-activ" : "status-epuizat"}`}>
          {instrument.inStoc ? "În stoc" : "Stoc epuizat"}
        </span>
      </div>

      {/* Corpul cardului de produs */}
      <div className="card-body">
        <label className="task-main instrument-main">
          <input
            type="checkbox"
            checked={!instrument.inStoc}
            onChange={() => onToggle(instrument.id)}
            aria-label={`Comută stocul pentru ${instrument.nume}`}
          />
          <div className="card-info">
            <span className={`badge badge-${instrument.categorie}`}>
              {ETICHETE_CATEGORIE[instrument.categorie] || instrument.categorie}
            </span>
            <h3 className="product-name">{instrument.nume}</h3>
          </div>
        </label>

        {/* Footer-ul cardului: Preț + Butoane de Acțiuni */}
        <div className="card-footer">
          <div className="product-price">
            {instrument.pret.toLocaleString("ro-RO")} <span className="currency">RON</span>
          </div>
          
          <div className="card-actions">
            <button
              type="button"
              className="btn-add-cart"
              onClick={() => onAddToCart(instrument)}
              disabled={!instrument.inStoc}
              aria-label={`Adaugă ${instrument.nume} în coș`}
            >
              {instrument.inStoc ? "🛒 În coș" : "Epuizat"}
            </button>

            <button
              type="button"
              className="btn-danger"
              onClick={() => onDelete(instrument.id)}
              aria-label={`Șterge ${instrument.nume}`}
            >
              Șterge
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
