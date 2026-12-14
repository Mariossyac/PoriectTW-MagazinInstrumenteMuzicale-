// frontend/src/components/InstrumentForm.jsx
import { useRef, useState } from "react";
import { CATEGORII } from "../constants.js";
import styles from "./InstrumentForm.module.css";

const NUME_MAX = 100;
const DESCRIERE_MAX = 500;
const PRET_MIN = 1;
const PRET_MAX = 100000;
const IMAGINE_TIPURI = ["image/jpeg", "image/png", "image/webp"];
const IMAGINE_MAX_MB = 1;

// Citește fișierul ales și îl transformă în text (data URL base64), trimis serverului în JSON
function citesteImagine(fisier) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Imaginea nu a putut fi citită."));
    reader.readAsDataURL(fisier);
  });
}

// Valorile unui formular gol (adăugare)
const GOL = {
  nume: "",
  categorie: "corzi",
  pret: null,
  brand_id: null,
  descriere: null,
  imagine: null,
  epuizat: false
};

// Formular controlat: state-ul React este sursa de adevăr pentru câmpuri.
// Etapa 10: folosit și la adăugare (catalog), și la editare (pagina de detaliu).
export default function InstrumentForm({
  branduri = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adaugă instrumentul",
  resetDupaSalvare = true,
  arataStatus = false
}) {
  const [nume, setNume] = useState(initial.nume);
  const [categorie, setCategorie] = useState(initial.categorie);
  // Câmpurile de tip number lucrează cu text; se convertește la trimitere
  const [pret, setPret] = useState(initial.pret === null ? "" : String(initial.pret));
  const [brandId, setBrandId] = useState(initial.brand_id); // număr sau null (fără marcă)
  const [descriere, setDescriere] = useState(initial.descriere ?? ""); // opțional
  const [imagine, setImagine] = useState(initial.imagine); // cale, data URL sau null
  const [epuizat, setEpuizat] = useState(initial.epuizat); // doar la editare
  const [eroare, setEroare] = useState("");
  const [campInvalid, setCampInvalid] = useState(null); // numele câmpului greșit sau null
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
    // Număr întreg, ca pe server (backend/src/validation.js)
    if (!Number.isInteger(valoare) || valoare < PRET_MIN || valoare > PRET_MAX) {
      return {
        camp: "pret",
        mesaj: `Prețul trebuie să fie un număr întreg între ${PRET_MIN} și ${PRET_MAX.toLocaleString("ro-RO")} RON.`
      };
    }

    if (descriere.trim().length > DESCRIERE_MAX) {
      return { camp: "descriere", mesaj: `Descrierea are maximum ${DESCRIERE_MAX} de caractere.` };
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
      await onSubmit({
        nume: nume.trim(),
        categorie,
        pret: Number(pret),
        brand_id: brandId,
        descriere: descriere.trim() || null,
        imagine,
        epuizat
      });
      // Golire doar după ce serverul a confirmat salvarea (doar la adăugare)
      if (resetDupaSalvare) {
        setNume(GOL.nume);
        setCategorie(GOL.categorie);
        setPret("");
        setBrandId(GOL.brand_id);
        setDescriere("");
        setEpuizat(GOL.epuizat);
        golesteImagine();
      }
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <div className="form-group">
        <label htmlFor="form-nume" className="form-label">
          Nume instrument <span className="req">*</span>
        </label>
        <input
          id="form-nume"
          name="nume"
          type="text"
          autoComplete="off"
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
          name="categorie"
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
          name="pret"
          type="number"
          autoComplete="off"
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
        <label htmlFor="form-brand" className="form-label">
          Marcă
        </label>
        {/* valorile din select sunt text; se convertesc înapoi în număr sau null */}
        <select
          id="form-brand"
          name="brand_id"
          className="form-input"
          value={brandId ?? ""}
          onChange={(e) => setBrandId(e.target.value === "" ? null : Number(e.target.value))}
          data-testid="form-brand_id"
        >
          <option value="">Fără marcă</option>
          {branduri.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nume}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="form-descriere" className="form-label">
          Descriere (opțional)
        </label>
        <textarea
          id="form-descriere"
          name="descriere"
          rows="3"
          autoComplete="off"
          className="form-input form-textarea"
          value={descriere}
          onChange={(e) => setDescriere(e.target.value)}
          placeholder="Câteva cuvinte despre instrument, afișate pe pagina lui de detaliu"
          maxLength={DESCRIERE_MAX}
          aria-invalid={campInvalid === "descriere"}
          data-testid="form-descriere"
        />
      </div>

      <div className="form-group">
        <label htmlFor="form-imagine" className="form-label">
          Poză (opțional)
        </label>
        <input
          id="form-imagine"
          name="imagine"
          ref={fisierRef}
          type="file"
          accept={IMAGINE_TIPURI.join(",")}
          className={`form-input ${styles.formFile}`}
          onChange={handleImagine}
          aria-invalid={campInvalid === "imagine"}
          aria-describedby="form-imagine-hint"
          data-testid="form-imagine"
        />
        <span id="form-imagine-hint" className="form-hint">
          JPG, PNG sau WEBP, maximum {IMAGINE_MAX_MB} MB. Fără poză se afișează 🎵.
        </span>
        {imagine && (
          <div className={styles.imagePreview}>
            <img src={imagine} alt="Previzualizare poză instrument" width="96" height="96" />
            <button type="button" className={styles.btnRemoveImage} onClick={golesteImagine}>
              Elimină poza
            </button>
          </div>
        )}
      </div>

      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            name="epuizat"
            checked={epuizat}
            onChange={(e) => setEpuizat(e.target.checked)}
            data-testid="form-epuizat"
          />
          Stoc epuizat
        </label>
      )}

      {eroare && (
        <p className="error" role="alert" data-testid="form-error">
          {eroare}
        </p>
      )}

      <button
        type="submit"
        className={styles.btnFormSubmit}
        disabled={trimite}
        data-testid="form-submit"
      >
        {trimite ? "Se salvează…" : submitLabel}
      </button>
    </form>
  );
}
