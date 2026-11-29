import { useCallback, useEffect, useState } from "react";
import { getSiteSettings } from "../services/siteService.js";
import { toFormErrors } from "../services/errors.js";

/** Muat `portrait` dan `portraitLight` dari pengaturan situs. status: "loading" | "ready" | "error". */
export function usePortraits() {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getSiteSettings()
      .then((s) => {
        if (!cancelled) setState({ status: "ready", data: { portrait: s.portrait ?? null, portraitLight: s.portraitLight ?? null }, error: null });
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
