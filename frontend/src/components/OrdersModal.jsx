// frontend/src/components/OrdersModal.jsx

export default function OrdersModal({ isOpen, onClose, comenzi }) {
  if (!isOpen) return null;

  function handleDownloadJson() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(comenzi, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `comenzi_sesiune_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  return (
    <div className="orders-backdrop" onClick={onClose}>
      <div className="orders-modal" onClick={(e) => e.stopPropagation()}>
        <div className="orders-header">
          <div>
            <span className="orders-pill">Sesiune activă</span>
            <h2 className="orders-title">Comenzile din această sesiune</h2>
          </div>
          <button
            type="button"
            className="orders-close-btn"
            onClick={onClose}
            aria-label="Închide istoricul comenzilor"
          >
            ✕
          </button>
        </div>

        <div className="orders-body">
          {comenzi.length === 0 ? (
            <div className="orders-empty">
              <span className="empty-orders-icon">📦</span>
              <p className="empty-orders-title">Nicio comandă plasată încă în această sesiune</p>
              <p className="empty-orders-sub">
                Toate comenzile finalizate vor fi înregistrate în <code>frontend/db.json</code> (cheia <code>comenzi</code>) și listate aici.
              </p>
            </div>
          ) : (
            <div className="orders-list">
              <div className="orders-actions-bar">
                <p className="orders-count-text">
                  Ai plasat <strong>{comenzi.length}</strong> {comenzi.length === 1 ? "comandă" : "comenzi"} în această sesiune:
                </p>
                <button
                  type="button"
                  className="btn-download-json"
                  onClick={handleDownloadJson}
                  title="Descarcă fișierul JSON cu comenzile"
                >
                  📥 Exportă JSON
                </button>
              </div>

              {comenzi.map((cmd) => (
                <div key={cmd.numar} className="order-card">
                  <div className="order-card-header">
                    <div>
                      <span className="order-badge">#{cmd.numar}</span>
                      <span className="order-date">{cmd.data}</span>
                    </div>
                    <span className="order-total-badge">
                      {cmd.total.toLocaleString("ro-RO")} RON
                    </span>
                  </div>

                  <div className="order-card-details">
                    <p className="order-detail-line">
                      <strong>Client:</strong> {cmd.client.nume} ({cmd.client.telefon})
                    </p>
                    <p className="order-detail-line">
                      <strong>Livrare la:</strong> {cmd.client.oras}, {cmd.client.adresa}
                    </p>
                    <p className="order-detail-line">
                      <strong>Metodă plată:</strong> {cmd.plata}
                    </p>
                    {cmd.client.observatii && (
                      <p className="order-detail-line">
                        <strong>Observații:</strong> <em>{cmd.client.observatii}</em>
                      </p>
                    )}
                  </div>

                  <div className="order-products-box">
                    <span className="order-products-title">Produse comandate:</span>
                    <ul className="order-products-list">
                      {cmd.articole.map((art) => (
                        <li key={art.id} className="order-product-item">
                          <span>{art.cantitate} × {art.nume}</span>
                          <span className="product-subtotal">{art.subtotal.toLocaleString("ro-RO")} RON</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
