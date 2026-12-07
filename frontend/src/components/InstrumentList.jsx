// frontend/src/components/InstrumentList.jsx
import InstrumentCard from "./InstrumentCard.jsx";
import styles from "./InstrumentList.module.css";

// Primește lista și funcțiile și le transmite fiecărui card
export default function InstrumentList({ instrumente, onToggle, onDelete, onAddToCart }) {
  if (instrumente.length === 0) {
    return (
      <p className="empty" data-testid="empty">
        Niciun instrument de afișat. Adaugă unul din formularul „Adaugă instrument”.
      </p>
    );
  }

  return (
    <ul className={styles.instrumentList}>
      {instrumente.map((instrument) => (
        <InstrumentCard
          key={instrument.id}
          instrument={instrument}
          onToggle={onToggle}
          onDelete={onDelete}
          onAddToCart={onAddToCart}
        />
      ))}
    </ul>
  );
}
