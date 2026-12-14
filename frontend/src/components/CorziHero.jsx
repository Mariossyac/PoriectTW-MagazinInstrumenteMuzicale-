// frontend/src/components/CorziHero.jsx
// Hero-ul catalogului: șase corzi de chitară peste o placă de lemn, care se pot ciupi
// cu mouse-ul (clic sau tras peste ele) sau cu tastele 1–6.
// Sunetul se sintetizează în browser (Karplus-Strong), fără fișiere audio, și pornește doar
// după un gest al utilizatorului (nimic nu cântă singur). Butonul Mut se ține minte.
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./CorziHero.module.css";

// De sus în jos, ca pe chitara ținută în brațe: Mi grav sus, Mi acut jos
const CORZI = [
  { nota: "Mi", frecventa: 82.41, grosime: 3.4, tasta: "1" },
  { nota: "La", frecventa: 110.0, grosime: 2.9, tasta: "2" },
  { nota: "Re", frecventa: 146.83, grosime: 2.4, tasta: "3" },
  { nota: "Sol", frecventa: 196.0, grosime: 1.9, tasta: "4" },
  { nota: "Si", frecventa: 246.94, grosime: 1.4, tasta: "5" },
  { nota: "Mi", frecventa: 329.63, grosime: 1.1, tasta: "6" }
];

const CHEIE_MUT = "armonico-sunet-mut";

// Karplus-Strong: un zgomot scurt trece printr-o buclă de întârziere cu medie (filtru trece-jos),
// care sună ca o coardă ciupită. Bucla are lungimea unei perioade a notei.
function sintetizeazaCoarda(ctx, frecventa) {
  const rata = ctx.sampleRate;
  const lungime = Math.floor(rata * 2.8);
  const buffer = ctx.createBuffer(1, lungime, rata);
  const date = buffer.getChannelData(0);
  // media a două eșantioane adaugă o jumătate de eșantion de întârziere
  const perioada = Math.max(2, Math.round(rata / frecventa - 0.5));
  const bucla = new Float32Array(perioada);
  // zgomot puțin netezit: atac mai cald, mai puțin „metalic”
  let anterior = 0;
  for (let i = 0; i < perioada; i++) {
    const zgomot = Math.random() * 2 - 1;
    bucla[i] = 0.6 * zgomot + 0.4 * anterior;
    anterior = bucla[i];
  }
  const atenuare = 0.996;
  let poz = 0;
  for (let i = 0; i < lungime; i++) {
    const urmator = (poz + 1) % perioada;
    const valoare = bucla[poz];
    date[i] = valoare;
    bucla[poz] = atenuare * 0.5 * (valoare + bucla[urmator]);
    poz = urmator;
  }
  // stingere scurtă la final, fără „clic”
  const coada = Math.floor(rata * 0.05);
  for (let i = 0; i < coada; i++) {
    date[lungime - 1 - i] *= i / coada;
  }
  return buffer;
}

function mutInitial() {
  try {
    return localStorage.getItem(CHEIE_MUT) === "1";
  } catch {
    return false;
  }
}

export default function CorziHero({ total, active, loading }) {
  const [mut, setMut] = useState(mutInitial);
  // de câte ori a fost ciupită fiecare coardă: schimbarea cheii repornește animația
  const [ciupituri, setCiupituri] = useState(() => CORZI.map(() => 0));
  const audioRef = useRef(null); // { ctx, master, bufere }
  const sursaRef = useRef(new Set()); // notele care încă sună
  // ciupirea începută de un deget, care se confirmă abia la ridicare (o derulare o anulează)
  const atingereRef = useRef(null);
  const mutRef = useRef(mut);

  useEffect(() => {
    mutRef.current = mut;
    // Mut oprește și notele care încă sună, nu doar pe cele următoare
    if (mut) {
      sursaRef.current.forEach((sursa) => sursa.stop());
      sursaRef.current.clear();
    }
    try {
      localStorage.setItem(CHEIE_MUT, mut ? "1" : "0");
    } catch {
      // fără localStorage, alegerea ține doar până la reîncărcare
    }
  }, [mut]);

  const canta = useCallback((index) => {
    setCiupituri((prev) => prev.map((n, i) => (i === index ? n + 1 : n)));
    if (mutRef.current) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    // contextul audio se creează abia la primul gest al utilizatorului
    if (!audioRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      audioRef.current = { ctx, master, bufere: [] };
    }
    const { ctx, master, bufere } = audioRef.current;
    if (ctx.state === "suspended") ctx.resume();
    if (!bufere[index]) bufere[index] = sintetizeazaCoarda(ctx, CORZI[index].frecventa);

    const sursa = ctx.createBufferSource();
    sursa.buffer = bufere[index];
    sursa.connect(master);
    sursaRef.current.add(sursa);
    sursa.onended = () => sursaRef.current.delete(sursa);
    sursa.start();
  }, []);

  // Pe ecrane tactile, pointerdown nu contează ca gest care deblochează sunetul (pointerup da):
  // la prima atingere contextul poate rămâne suspendat, așa că se reia și la ridicarea degetului.
  const deblocheazaAudio = useCallback(() => {
    const ctx = audioRef.current?.ctx;
    if (ctx && ctx.state === "suspended") ctx.resume();
  }, []);

  // Tastele 1–6, cât timp utilizatorul nu scrie într-un câmp și nu e deschisă o fereastră
  useEffect(() => {
    function laTasta(e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tinta = e.target;
      if (tinta.closest && tinta.closest("input, textarea, select, [contenteditable]")) return;
      // corzile stau în spatele ferestrei (coș, comenzi): nu cântă cât timp e deschisă
      if (document.querySelector('[aria-modal="true"]')) return;
      const index = CORZI.findIndex((c) => c.tasta === e.key);
      if (index !== -1) canta(index);
    }
    window.addEventListener("keydown", laTasta);
    return () => window.removeEventListener("keydown", laTasta);
  }, [canta]);

  // La plecarea de pe pagină, contextul audio se închide
  useEffect(() => {
    return () => {
      audioRef.current?.ctx.close();
      audioRef.current = null;
    };
  }, []);

  return (
    <section className={styles.hero}>
      <div className={styles.text}>
        <span className={styles.pill}>Colecția Nouă 2026</span>
        <h2 className={styles.titlu}>
          Sunetul <span className={styles.accent}>prinde viață</span>
        </h2>
        <p className={styles.descriere}>
          Explorează instrumente muzicale profesionale atent selectate. Adaugă-le în coș și
          verifică disponibilitatea în timp real.
        </p>
        <p className={styles.statistici}>
          Avem <span className={styles.numar}>{loading ? "…" : total}</span> instrumente, dintre care{" "}
          <span className={styles.numar}>{loading ? "…" : active}</span> în stoc
        </p>
      </div>

      <div className={styles.instrument}>
        <div className={styles.placa}>
          <div className={styles.capatStanga} aria-hidden="true" />
          <ul className={styles.corzi} aria-label="Corzile chitarei">
            {CORZI.map((coarda, i) => (
              <li key={i} className={styles.randCoarda}>
                <span className={styles.cui} aria-hidden="true" />
                <span className={styles.nota} aria-hidden="true">
                  {coarda.nota}
                </span>
                <button
                  type="button"
                  className={styles.coarda}
                  onPointerDown={(e) => {
                    // mouse și creion: sună imediat. Deget: se așteaptă ridicarea, ca derularea
                    // paginii care începe pe placă să nu ciupească o coardă.
                    if (e.pointerType === "touch") atingereRef.current = i;
                    else canta(i);
                  }}
                  onPointerUp={(e) => {
                    if (e.pointerType === "touch" && atingereRef.current === i) canta(i);
                    atingereRef.current = null;
                    deblocheazaAudio();
                  }}
                  onPointerCancel={() => {
                    atingereRef.current = null;
                  }}
                  onPointerEnter={(e) => {
                    // trasul peste corzi cu butonul apăsat le ciupește pe rând
                    if (e.buttons === 1) canta(i);
                  }}
                  onClick={(e) => {
                    // clic fără mouse (Enter/Spațiu, cititor de ecran, comandă vocală): detail e 0.
                    // Clicul de mouse a cântat deja la pointerdown, deci nu se repetă.
                    if (e.detail === 0) canta(i);
                  }}
                  aria-label={`Coarda ${coarda.nota}${i === 0 ? " grav" : i === 5 ? " acut" : ""}, tasta ${coarda.tasta}`}
                >
                  <span
                    key={ciupituri[i]}
                    className={`${styles.fir} ${ciupituri[i] > 0 ? styles.vibreaza : ""}`}
                    style={{ "--grosime": `${coarda.grosime}px` }}
                  />
                </button>
                <span className={styles.tasta} aria-hidden="true">
                  {coarda.tasta}
                </span>
              </li>
            ))}
          </ul>
          <div className={styles.calus} aria-hidden="true" />
        </div>

        <div className={styles.indicatii}>
          <p>Ciupește o coardă cu mouse-ul sau apasă tastele 1–6.</p>
          {/* Textul spune ce face butonul; aria-pressed ar fi dublat informația */}
          <button
            type="button"
            className={mut ? `${styles.mut} ${styles.mutActiv}` : styles.mut}
            onClick={() => setMut((m) => !m)}
          >
            {mut ? "Pornește sunetul" : "Mut"}
          </button>
        </div>
      </div>
    </section>
  );
}
