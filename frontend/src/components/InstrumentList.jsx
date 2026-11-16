// frontend/src/components/InstrumentList.jsx
import InstrumentCard from "./InstrumentCard.jsx";

// Primește lista și funcțiile și le transmite fiecărui card
export default function InstrumentList({ instrumente, onToggle, onDelete, onAddToCart }) {
  if (instrumente.length === 0) {
    return (
      <p className="empty" data-testid="empty">
        Nu există niciun instrument în catalog.
      </p>
    );
  }

  return (
    <ul className="instrument-list">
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
