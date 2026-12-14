// frontend/src/components/CartDrawer.jsx
import useDialog from "./useDialog.js";
import styles from "./CartDrawer.module.css";

export default function CartDrawer({
  isOpen,
  onClose,
  cos,
  onCreste,
  onScade,
  onSterge,
  onGoleste,
  onDeschideCheckout
}) {
  const dialogRef = useDialog(isOpen, onClose);
  if (!isOpen) return null;

  const totalCos = cos.reduce((acc, item) => acc + item.pret * item.cantitate, 0);
  const totalArticole = cos.reduce((acc, item) => acc + item.cantitate, 0);

  return (
    <div className={styles.cartBackdrop} onClick={onClose}>
      <aside
        ref={dialogRef}
        className={styles.cartDrawer}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cos-titlu"
        tabIndex={-1}
      >
        {/* Header Coș */}
        <div className={styles.cartHeader}>
          <div className={styles.cartHeaderTitle}>
            <h3 id="cos-titlu">Coșul meu</h3>
            <span className={styles.cartBadgeCount}>{totalArticole}</span>
          </div>
          <button
            type="button"
            className={styles.cartCloseBtn}
            onClick={onClose}
            aria-label="Închide coșul"
          >
            ✕
          </button>
        </div>

        {/* Corpul Coșului */}
        <div className={styles.cartBody}>
          {cos.length === 0 ? (
            <div className={styles.cartEmpty}>
              <p className={styles.emptyTitle}>Coșul tău este gol</p>
              <p className={styles.emptySubtitle}>
                Explorează catalogul și adaugă instrumentele muzicale dorite.
              </p>
              <button type="button" className={styles.btnContinue} onClick={onClose}>
                Continuă cumpărăturile
              </button>
            </div>
          ) : (
            <ul className={styles.cartItemsList}>
              {cos.map((item) => (
                <li key={item.id} className={styles.cartItem}>
                  {item.imagine ? (
                    <img
                      src={item.imagine}
                      alt={item.nume}
                      width="65"
                      height="65"
                      className={styles.cartItemImg}
                    />
                  ) : (
                    <span className={styles.cartItemPlaceholder} aria-hidden="true">
                      🎵
                    </span>
                  )}
                  <div className={styles.cartItemDetails}>
                    <h4 className={styles.cartItemName}>{item.nume}</h4>
                    <span className={styles.cartItemPrice}>
                      {item.pret.toLocaleString("ro-RO")} RON
                    </span>

                    {/* Controale cantitate */}
                    <div className={styles.cartQtyControls}>
                      <div className={styles.qtyButtons}>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => onScade(item.id)}
                          aria-label={`Scade cantitatea pentru ${item.nume}`}
                        >
                          -
                        </button>
                        <span className={styles.qtyValue}>{item.cantitate}</span>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => onCreste(item.id)}
                          aria-label={`Crește cantitatea pentru ${item.nume}`}
                        >
                          +
                        </button>
                      </div>

                      <span className={styles.cartItemSubtotal}>
                        {(item.pret * item.cantitate).toLocaleString("ro-RO")} RON
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.cartItemRemove}
                    onClick={() => onSterge(item.id)}
                    aria-label={`Elimină ${item.nume} din coș`}
                    title="Elimină din coș"
                  >
                    Elimină
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Coș */}
        {cos.length > 0 && (
          <div className={styles.cartFooter}>
            <div className={styles.cartSummaryRow}>
              <span className={styles.summaryLabel}>Total de plată:</span>
              <span className={styles.summaryTotal}>
                {totalCos.toLocaleString("ro-RO")} <span className="currency">RON</span>
              </span>
            </div>

            <button
              type="button"
              className={styles.btnCheckout}
              onClick={onDeschideCheckout}
            >
              Finalizează Comanda
            </button>

            <button
              type="button"
              className={styles.btnClearCart}
              onClick={() => {
                // golirea scoate tot coșul dintr-o dată, deci se cere confirmare
                const mesaj =
                  totalArticole === 1
                    ? "Golești coșul? Se scoate instrumentul din el."
                    : `Golești coșul? Se scot toate cele ${totalArticole} instrumente.`;
                if (window.confirm(mesaj)) onGoleste();
              }}
            >
              Golește tot coșul
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
