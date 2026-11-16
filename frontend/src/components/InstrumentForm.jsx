// frontend/src/components/InstrumentForm.jsx
import { useState } from "react";

const CATEGORII = [
  { value: "corzi", label: "Corzi" },
  { value: "clape", label: "Claviaturi & Piane" },
  { value: "percutie", label: "Percuție" },
  { value: "suflat", label: "Suflat" }
];
const NUME_MAX = 100;
const PRET_MIN = 1;
const PRET_MAX = 100000;

// Formular controlat: state-ul React este sursa de adevăr pentru câmpuri
export default function InstrumentForm({ onAdd }) {
  const [nume, setNume] = useState("");
  const [categorie, setCategorie] = useState("corzi");
  const [pret, setPret] = useState("");
  const [eroare, setEroare] = useState("");
  const [campInvalid, setCampInvalid] = useState(null); // "nume" | "pret" | null
  const [trimite, setTrimite] = useState(false);

  // Întoarce { camp, mesaj } la prima problemă găsită sau null dacă datele sunt valide
  function valideaza() {
    const n = nume.trim();
    if (n === "") return { camp: "nume", mesaj: "Numele instrumentului este obligatoriu." };
    if (n.length < 3) return { camp: "nume", mesaj: "Numele trebuie să aibă minimum 3 caractere." };
    if (n.length > NUME_MAX) {
      return { camp: "nume", mesaj: `Numele are maximum ${NUME_MAX} de caractere.` };
    }

    if (pret.trim() === "") return { camp: "pret", mesaj: "Prețul este obligatoriu." };
    const valoare = Number(pret);
    if (!Number.isFinite(valoare) || valoare < PRET_MIN || valoare > PRET_MAX) {
      return {
        camp: "pret",
        mesaj: `Prețul trebuie să fie un număr între ${PRET_MIN} și ${PRET_MAX.toLocaleString("ro-RO")} RON.`
      };
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault(); // oprește reîncărcarea paginii
    const problema = valideaza();
    if (problema) {
      setEroare(problema.mesaj);
      setCampInvalid(problema.camp);
      return;
    }

    setEroare("");
    setCampInvalid(null);
    setTrimite(true);
    try {
      await onAdd({
        nume: nume.trim(),
        categorie,
        pret: Number(pret),
        epuizat: false,
        imagine: null
      });
      // Golire doar după ce serverul a confirmat salvarea
      setNume("");
      setCategorie("corzi");
      setPret("");
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className="instrument-form" onSubmit={handleSubmit} noValidate data-testid="form">
      <div className="form-group">
        <label htmlFor="form-nume" className="form-label">
          Nume instrument <span className="req">*</span>
        </label>
        <input
          id="form-nume"
          type="text"
          className="form-input"
          value={nume}
          onChange={(e) => setNume(e.target.value)}
          placeholder="ex: Vioară Yamaha V5"
          maxLength={NUME_MAX}
          aria-invalid={campInvalid === "nume"}
          data-testid="form-title"
        />
      </div>

      <div className="form-group">
        <label htmlFor="form-categorie" className="form-label">
          Categorie
        </label>
        <select
          id="form-categorie"
          className="form-input"
          value={categorie}
          onChange={(e) => setCategorie(e.target.value)}
          data-testid="form-categorie"
        >
          {CATEGORII.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="form-pret" className="form-label">
          Preț (RON) <span className="req">*</span>
        </label>
        <input
          id="form-pret"
          type="number"
          inputMode="numeric"
          className="form-input"
          value={pret}
          onChange={(e) => setPret(e.target.value)}
          placeholder="ex: 1500"
          min={PRET_MIN}
          max={PRET_MAX}
          aria-invalid={campInvalid === "pret"}
          data-testid="form-pret"
        />
      </div>

      {eroare && (
        <p className="error" role="alert" data-testid="form-error">
          {eroare}
        </p>
      )}

      <button
        type="submit"
        className="btn-form-submit"
        disabled={trimite}
        data-testid="form-submit"
      >
        {trimite ? "Se salvează..." : "Adaugă instrumentul"}
      </button>
    </form>
  );
}
