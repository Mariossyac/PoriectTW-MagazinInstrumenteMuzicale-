// frontend/src/components/InstrumentForm.jsx
import { useRef, useState } from "react";

const CATEGORII = [
  { value: "corzi", label: "Corzi" },
  { value: "clape", label: "Claviaturi & Piane" },
  { value: "percutie", label: "Percuție" },
  { value: "suflat", label: "Suflat" }
];
const NUME_MAX = 100;
const PRET_MIN = 1;
const PRET_MAX = 100000;
const IMAGINE_TIPURI = ["image/jpeg", "image/png", "image/webp"];
const IMAGINE_MAX_MB = 1;

// Citește fișierul ales și îl transformă în text (data URL base64), salvabil în db.json
function citesteImagine(fisier) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Imaginea nu a putut fi citită."));
    reader.readAsDataURL(fisier);
  });
}

// Formular controlat: state-ul React este sursa de adevăr pentru câmpuri
export default function InstrumentForm({ onAdd }) {
  const [nume, setNume] = useState("");
  const [categorie, setCategorie] = useState("corzi");
  const [pret, setPret] = useState("");
  const [imagine, setImagine] = useState(null); // data URL sau null (opțional)
  const [eroare, setEroare] = useState("");
  const [campInvalid, setCampInvalid] = useState(null); // "nume" | "pret" | "imagine" | null
  const [trimite, setTrimite] = useState(false);

  // Câmpul de tip file nu poate primi value din React; îl golim prin ref
  const fisierRef = useRef(null);

  function golesteImagine() {
    setImagine(null);
    if (fisierRef.current) fisierRef.current.value = "";
  }

  // Validarea imaginii se face imediat ce este aleasă
  async function handleImagine(e) {
    const fisier = e.target.files[0];
    if (!fisier) {
      golesteImagine();
      return;
    }
    if (!IMAGINE_TIPURI.includes(fisier.type)) {
      golesteImagine();
      setEroare("Imaginea trebuie să fie JPG, PNG sau WEBP.");
      setCampInvalid("imagine");
      return;
    }
    if (fisier.size > IMAGINE_MAX_MB * 1024 * 1024) {
      golesteImagine();
      setEroare(`Imaginea are maximum ${IMAGINE_MAX_MB} MB.`);
      setCampInvalid("imagine");
      return;
    }
    try {
      setImagine(await citesteImagine(fisier));
      if (campInvalid === "imagine") {
        setEroare("");
        setCampInvalid(null);
      }
    } catch (err) {
      golesteImagine();
      setEroare(err.message);
      setCampInvalid("imagine");
    }
  }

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
        imagine
      });
      // Golire doar după ce serverul a confirmat salvarea
      setNume("");
      setCategorie("corzi");
      setPret("");
      golesteImagine();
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

      <div className="form-group">
        <label htmlFor="form-imagine" className="form-label">
          Poză (opțional)
        </label>
        <input
          id="form-imagine"
          ref={fisierRef}
          type="file"
          accept={IMAGINE_TIPURI.join(",")}
          className="form-input form-file"
          onChange={handleImagine}
          aria-invalid={campInvalid === "imagine"}
          aria-describedby="form-imagine-hint"
          data-testid="form-imagine"
        />
        <span id="form-imagine-hint" className="form-hint">
          JPG, PNG sau WEBP, maximum {IMAGINE_MAX_MB} MB. Fără poză se afișează 🎵.
        </span>
        {imagine && (
          <div className="image-preview">
            <img src={imagine} alt="Previzualizare poză instrument" />
            <button type="button" className="btn-remove-image" onClick={golesteImagine}>
              Elimină poza
            </button>
          </div>
        )}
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
