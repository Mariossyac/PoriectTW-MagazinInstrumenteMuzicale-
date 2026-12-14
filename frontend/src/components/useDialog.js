// frontend/src/components/useDialog.js
// Comportamentul comun al ferestrelor (coș, finalizare comandă, comenzi):
// - Escape închide fereastra;
// - la deschidere, focusul intră în fereastră (cititorul de ecran o anunță);
// - la închidere, focusul revine pe butonul care a deschis-o.
import { useEffect, useRef } from "react";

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
      if (e.key === "Escape") onCloseRef.current();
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
