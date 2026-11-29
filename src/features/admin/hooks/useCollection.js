import { useCallback, useEffect, useState } from "react";
import { listItems } from "../services/collectionService.js";
import { getAdminMeta } from "../services/siteService.js";
import { toFormErrors } from "../services/errors.js";

/**
 * Muat daftar satu entitas + `/meta` (batas, enum). status: "loading" | "ready" | "error".
 * `reload` = ulang dengan tampilan memuat; `refresh` = ambil ulang tanpa mengosongkan layar (setelah simpan urutan).
 * `replaceItem`/`addItem`/`removeItem` memperbarui daftar lokal dari respons API (tanpa permintaan baru).
 */
export function useCollection(entity) {
  const [state, setState] = useState({ status: "loading", items: [], meta: null, error: null });
  const [attempt, setAttempt] = useState(0);

  const fetchAll = useCallback(async () => {
    const [items, meta] = await Promise.all([listItems(entity), getAdminMeta()]);
    return { status: "ready", items, meta, error: null };
  }, [entity]);

  useEffect(() => {
    let cancelled = false;
    fetchAll()
      .then((next) => !cancelled && setState(next))
      .catch((err) => !cancelled && setState({ status: "error", items: [], meta: null, error: toFormErrors(err).general }));
    return () => {
      cancelled = true;
    };
  }, [fetchAll, attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading", items: [], meta: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const next = await fetchAll();
      setState(next);
      return true;
    } catch {
      return false;
    }
  }, [fetchAll]);

  const replaceItem = useCallback((item) => setState((s) => ({ ...s, items: s.items.map((r) => (r.id === item.id ? item : r)) })), []);
  const addItem = useCallback((item) => setState((s) => ({ ...s, items: [...s.items, item] })), []);
  const removeItem = useCallback((id) => setState((s) => ({ ...s, items: s.items.filter((r) => r.id !== id) })), []);

  return { ...state, reload, refresh, replaceItem, addItem, removeItem };
}
