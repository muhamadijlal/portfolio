import { useCallback, useEffect, useState } from "react";
import { getAdminMeta, getSiteSettings, getSocialLinks } from "../services/siteService.js";
import { toFormErrors } from "../services/errors.js";

/**
 * Muat pengaturan situs + tautan sosial + batas dari /meta sekaligus.
 * status: "loading" | "ready" | "error". `reload` mengulang (mis. tombol "Coba lagi"); data lama dibuang
 * karena form dibangun ulang dari data baru.
 */
export function useSiteSettings() {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getSiteSettings(), getSocialLinks(), getAdminMeta()])
      .then(([settings, links, meta]) => {
        if (!cancelled) setState({ status: "ready", data: { settings, links, meta }, error: null });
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
