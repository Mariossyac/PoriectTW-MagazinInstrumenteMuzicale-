// frontend/src/components/CartDrawer.jsx

export default function CartDrawer({
  isOpen,
  onClose,
  cos,
  onCreste,
  onScade,
  onSterge,
  onGoleste
}) {
  if (!isOpen) return null;

  const totalCos = cos.reduce((acc, item) => acc + item.pret * item.cantitate, 0);
  const totalArticole = cos.reduce((acc, item) => acc + item.cantitate, 0);

  return (
    <div className="cart-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header Coș */}
        <div className="cart-header">
          <div className="cart-header-title">
            <span className="cart-icon">🛒</span>
            <h3>Coșul meu</h3>
            <span className="cart-badge-count">{totalArticole}</span>
          </div>
          <button
            type="button"
            className="cart-close-btn"
            onClick={onClose}
            aria-label="Închide coșul"
          >
            ✕
          </button>
        </div>

        {/* Corpul Coșului */}
        <div className="cart-body">
          {cos.length === 0 ? (
            <div className="cart-empty">
              <span className="empty-cart-icon">🛍️</span>
              <p className="empty-title">Coșul tău este gol</p>
              <p className="empty-subtitle">
                Explorează catalogul și adaugă instrumentele muzicale dorite.
              </p>
              <button type="button" className="btn-continue" onClick={onClose}>
                Continuă cumpărăturile
              </button>
            </div>
          ) : (
            <ul className="cart-items-list">
              {cos.map((item) => (
                <li key={item.id} className="cart-item">
                  <img
                    src={item.imagine}
                    alt={item.nume}
                    className="cart-item-img"
                  />
                  <div className="cart-item-details">
                    <h4 className="cart-item-name">{item.nume}</h4>
                    <span className="cart-item-price">
                      {item.pret.toLocaleString("ro-RO")} RON
                    </span>

                    {/* Controale cantitate */}
                    <div className="cart-qty-controls">
                      <div className="qty-buttons">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => onScade(item.id)}
                          aria-label={`Scade cantitatea pentru ${item.nume}`}
                        >
                          -
                        </button>
                        <span className="qty-value">{item.cantitate}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => onCreste(item.id)}
                          aria-label={`Crește cantitatea pentru ${item.nume}`}
                        >
                          +
                        </button>
                      </div>

                      <span className="cart-item-subtotal">
                        {(item.pret * item.cantitate).toLocaleString("ro-RO")} RON
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="cart-item-remove"
                    onClick={() => onSterge(item.id)}
                    aria-label={`Elimină ${item.nume} din coș`}
                    title="Elimină din coș"
                  >
                    🗑️
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Coș */}
        {cos.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary-row">
              <span className="summary-label">Total de plată:</span>
              <span className="summary-total">
                {totalCos.toLocaleString("ro-RO")} <span className="currency">RON</span>
              </span>
            </div>

            <button
              type="button"
              className="btn-checkout"
              onClick={() => alert(`Comandă plasată cu succes în valoare de ${totalCos.toLocaleString("ro-RO")} RON! Îți mulțumim!`)}
            >
              Finalizează Comanda
            </button>

            <button
              type="button"
              className="btn-clear-cart"
              onClick={onGoleste}
            >
              Golește tot coșul
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

