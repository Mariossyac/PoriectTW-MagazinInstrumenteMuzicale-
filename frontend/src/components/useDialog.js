// frontend/src/components/useDialog.js
// Comportamentul comun al ferestrelor (coș, finalizare comandă, comenzi):
// - Escape închide fereastra;
// - la deschidere, focusul intră în fereastră (cititorul de ecran o anunță);
// - Tab și Shift+Tab rămân în fereastră (nu ajung în pagina din spatele ei);
// - la închidere, focusul revine pe butonul care a deschis-o.
import { useEffect, useRef } from "react";

const FOCUSABILE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function useDialog(isOpen, onClose) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const anterior = document.activeElement;
    dialogRef.current?.focus();

    function laTasta(e) {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const elemente = [...dialogRef.current.querySelectorAll(FOCUSABILE)];
      if (elemente.length === 0) {
        e.preventDefault();
        return;
      }
      const primul = elemente[0];
      const ultimul = elemente[elemente.length - 1];
      const activ = document.activeElement;
      const inFereastra = dialogRef.current.contains(activ);
      if (e.shiftKey && (activ === primul || activ === dialogRef.current || !inFereastra)) {
        e.preventDefault();
        ultimul.focus();
      } else if (!e.shiftKey && (activ === ultimul || !inFereastra)) {
        e.preventDefault();
        primul.focus();
      }
    }
    document.addEventListener("keydown", laTasta);
    return () => {
      document.removeEventListener("keydown", laTasta);
      // butonul de deschidere poate să nu mai existe (ex. după ieșirea din cont)
      if (anterior instanceof HTMLElement && document.contains(anterior)) anterior.focus();
    };
  }, [isOpen]);

  return dialogRef;
}
