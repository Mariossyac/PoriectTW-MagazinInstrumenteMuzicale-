// frontend/src/components/InstrumentCard.jsx
import { Link } from "react-router-dom";
import { ETICHETE_CATEGORIE } from "../constants.js";
import styles from "./InstrumentCard.module.css";

export default function InstrumentCard({ instrument, onToggle, onDelete, onAddToCart }) {
  const inStoc = !instrument.epuizat;

  return (
    <li
      className={instrument.epuizat ? `${styles.instrumentCard} ${styles.done}` : styles.instrumentCard}
      data-testid="item"
      data-id={instrument.id}
    >
      {/* Imaginea produsului */}
      <div className={styles.cardImageWrap}>
        {instrument.imagine ? (
          <img
            src={instrument.imagine}
            alt={instrument.nume}
            className={styles.productImg}
            loading="lazy"
          />
        ) : (
          <div className={styles.productImgPlaceholder}>
            <span>🎵</span>
          </div>
        )}
        <span className={`${styles.status} ${inStoc ? styles.statusActiv : styles.statusEpuizat}`}>
          {inStoc ? "În stoc" : "Stoc epuizat"}
        </span>
      </div>

      {/* Corpul cardului de produs */}
      <div className={styles.cardBody}>
        {/* div, nu label: titlul este acum link, iar un click pe el nu trebuie să bifeze */}
        <div className={styles.instrumentMain}>
          <input
            type="checkbox"
            checked={instrument.epuizat}
            onChange={() => onToggle(instrument.id)}
            aria-label={`Marchează ${instrument.nume} ca epuizat`}
            data-testid="item-toggle"
          />
          <div className={styles.cardInfo}>
            <div className={styles.tags}>
              <span className={`badge badge-${instrument.categorie}`}>
                {ETICHETE_CATEGORIE[instrument.categorie] || instrument.categorie}
              </span>
              {/* Etapa 10: numele mărcii vine din tabela branduri, prin JOIN */}
              {instrument.brand_nume && (
                <span className={styles.brand} data-testid="item-brand">
                  {instrument.brand_nume}
                </span>
              )}
            </div>
            <h3 className={styles.productName}>
              <Link
                to={`/instrumente/${instrument.id}`}
                className={styles.productLink}
                data-testid="item-link"
              >
                {instrument.nume}
              </Link>
            </h3>
          </div>
        </div>

        {/* Footer-ul cardului: Preț + Butoane de Acțiuni */}
        <div className={styles.cardFooter}>
          <div className={styles.productPrice}>
            {instrument.pret.toLocaleString("ro-RO")} <span className={styles.currency}>RON</span>
          </div>

          <div className={styles.cardActions}>
            <button
              type="button"
              className={styles.btnAddCart}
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
