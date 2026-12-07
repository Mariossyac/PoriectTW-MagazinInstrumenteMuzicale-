// frontend/src/components/OrdersModal.jsx
import styles from "./OrdersModal.module.css";

const ETICHETE_PLATA = {
  card: "Card online (3D Secure)",
  ramburs: "Ramburs la livrare"
};

// Serverul trimite data în format ISO; comenzile vechi din sesiune au deja text formatat
function formateazaData(valoare) {
  const d = new Date(valoare);
  return Number.isNaN(d.getTime()) ? valoare : d.toLocaleString("ro-RO");
}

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
    <div className={styles.ordersBackdrop} onClick={onClose}>
      <div className={styles.ordersModal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.ordersHeader}>
          <div>
            <span className={styles.ordersPill}>Sesiune activă</span>
            <h2 className={styles.ordersTitle}>Comenzile din această sesiune</h2>
          </div>
          <button
            type="button"
            className={styles.ordersCloseBtn}
            onClick={onClose}
            aria-label="Închide istoricul comenzilor"
          >
            ✕
          </button>
        </div>

        <div className={styles.ordersBody}>
          {comenzi.length === 0 ? (
            <div className={styles.ordersEmpty}>
              <span className={styles.emptyOrdersIcon}>📦</span>
              <p className={styles.emptyOrdersTitle}>Nicio comandă plasată încă în această sesiune</p>
              <p className={styles.emptyOrdersSub}>
                Toate comenzile finalizate sunt salvate pe server (ruta <code>/comenzi</code>) și listate aici.
              </p>
            </div>
          ) : (
            <div className="orders-list">
              <div className={styles.ordersActionsBar}>
                <p className={styles.ordersCountText}>
                  Ai plasat <strong>{comenzi.length}</strong> {comenzi.length === 1 ? "comandă" : "comenzi"} în această sesiune:
                </p>
                <button
                  type="button"
                  className={styles.btnDownloadJson}
                  onClick={handleDownloadJson}
                  title="Descarcă fișierul JSON cu comenzile"
                >
                  📥 Exportă JSON
                </button>
              </div>

              {comenzi.map((cmd) => (
                <div key={cmd.numar} className={styles.orderCard}>
                  <div className={styles.orderCardHeader}>
                    <div>
                      <span className={styles.orderBadge}>#{cmd.numar}</span>
                      <span className={styles.orderDate}>{formateazaData(cmd.data)}</span>
                    </div>
                    <span className={styles.orderTotalBadge}>
                      {cmd.total.toLocaleString("ro-RO")} RON
                    </span>
                  </div>

                  <div className={styles.orderCardDetails}>
                    <p className={styles.orderDetailLine}>
                      <strong>Client:</strong> {cmd.client.nume} ({cmd.client.telefon})
                    </p>
                    <p className={styles.orderDetailLine}>
                      <strong>Livrare la:</strong> {cmd.client.oras}, {cmd.client.adresa}
                    </p>
                    <p className={styles.orderDetailLine}>
                      <strong>Metodă plată:</strong> {ETICHETE_PLATA[cmd.plata] ?? cmd.plata}
                    </p>
                    {cmd.client.observatii && (
                      <p className={styles.orderDetailLine}>
                        <strong>Observații:</strong> <em>{cmd.client.observatii}</em>
                      </p>
                    )}
                  </div>

                  <div className={styles.orderProductsBox}>
                    <span className={styles.orderProductsTitle}>Produse comandate:</span>
                    <ul className={styles.orderProductsList}>
                      {cmd.articole.map((art) => (
                        <li key={art.id} className={styles.orderProductItem}>
                          <span>{art.cantitate} × {art.nume}</span>
                          <span className={styles.productSubtotal}>{art.subtotal.toLocaleString("ro-RO")} RON</span>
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
