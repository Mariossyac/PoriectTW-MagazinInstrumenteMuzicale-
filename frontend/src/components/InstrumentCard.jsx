// frontend/src/components/InstrumentCard.jsx

const ETICHETE_CATEGORIE = {
  corzi: "Corzi",
  clape: "Claviaturi & Piane",
  percutie: "Percuție",
  suflat: "Suflat"
};

export default function InstrumentCard({ instrument, onToggle, onDelete, onAddToCart }) {
  const inStoc = !instrument.epuizat;

  return (
    <li
      className={instrument.epuizat ? "instrument-card done" : "instrument-card"}
      data-testid="item"
      data-id={instrument.id}
    >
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
        <span className={`status ${inStoc ? "status-activ" : "status-epuizat"}`}>
          {inStoc ? "În stoc" : "Stoc epuizat"}
        </span>
      </div>

      {/* Corpul cardului de produs */}
      <div className="card-body">
        <label className="task-main instrument-main">
          <input
            type="checkbox"
            checked={instrument.epuizat}
            onChange={() => onToggle(instrument.id)}
            aria-label={`Marchează ${instrument.nume} ca epuizat`}
            data-testid="item-toggle"
          />
          <div className="card-info">
            <span className={`badge badge-${instrument.categorie}`}>
              {ETICHETE_CATEGORIE[instrument.categorie] || instrument.categorie}
            </span>
            <h3 className="product-name" data-testid="item-title">
              {instrument.nume}
            </h3>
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
              disabled={!inStoc}
              aria-label={`Adaugă ${instrument.nume} în coș`}
            >
              {inStoc ? "🛒 În coș" : "Epuizat"}
            </button>

            <button
              type="button"
              className="btn-danger"
              onClick={() => onDelete(instrument.id)}
              aria-label={`Șterge ${instrument.nume}`}
              data-testid="item-delete"
            >
              Șterge
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
