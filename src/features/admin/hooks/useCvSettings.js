import { useCallback, useEffect, useState } from "react";
import { getCvSettings } from "../services/cvService.js";
import { toFormErrors } from "../services/errors.js";

/** Muat pengaturan CV. status: "loading" | "ready" | "error"; `reload` untuk tombol "Coba lagi". */
export function useCvSettings() {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getCvSettings()
      .then((data) => {
        if (!cancelled) setState({ status: "ready", data, error: null });
      })
      .catch((err) => {
        if (!cancelled) setState({ status: "error", data: null, error: toFormErrors(err).general });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading", data: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, reload };
}
