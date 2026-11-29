import { useCallback, useEffect, useState } from "react";
import { getItem } from "../services/collectionService.js";
import { getAdminMeta } from "../services/siteService.js";
import { toFormErrors } from "../services/errors.js";
import { ApiError } from "../services/ApiError.js";

/**
 * Muat satu baris (`id` angka; undefined = form baru) + `/meta` untuk halaman form.
 * status: "loading" | "ready" | "notfound" | "error".
 */
export function useCollectionItem(entity, id) {
  const [state, setState] = useState({ status: "loading", item: null, meta: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([id === undefined ? null : getItem(entity, id), getAdminMeta()])
      .then(([item, meta]) => !cancelled && setState({ status: "ready", item, meta, error: null }))
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) setState({ status: "notfound", item: null, meta: null, error: null });
        else setState({ status: "error", item: null, meta: null, error: toFormErrors(err).general });
      });
    return () => {
      cancelled = true;
    };
  }, [entity, id, attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading", item: null, meta: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, reload };
}
