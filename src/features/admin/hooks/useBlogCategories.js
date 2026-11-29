import { useCallback, useEffect, useState } from "react";
import { listCategories } from "../services/blogCategoryService.js";
import { toFormErrors } from "../services/errors.js";

/** Daftar kategori blog (id, name, slug, postCount) untuk pilihan kategori dan filter. status: "loading" | "ready" | "error". */
export function useBlogCategories() {
  const [state, setState] = useState({ status: "loading", categories: [], error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listCategories()
      .then((categories) => !cancelled && setState({ status: "ready", categories, error: null }))
      .catch((err) => !cancelled && setState({ status: "error", categories: [], error: toFormErrors(err).general }));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading", categories: [], error: null });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, reload };
}
