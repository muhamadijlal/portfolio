import { useCallback, useEffect, useState } from "react";

/**
 * Menjalankan fungsi async (dari services/) sekali saat mount dan menyimpan hasilnya.
 * Gagal -> `error` terisi (tanpa data cadangan); `reload()` mencoba lagi.
 * @template T
 * @param {() => Promise<T>} loader
 * @param {T} initialValue
 * @param {unknown[]} [deps] - jalankan ulang saat nilai ini berubah (mis. slug di URL)
 */
export function useAsyncData(loader, initialValue, deps = []) {
  const [data, setData] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setError(null);
    loader()
      .then((result) => isActive && setData(result))
      .catch((caught) => isActive && setError(caught))
      .finally(() => isActive && setIsLoading(false));
    return () => {
      isActive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { data, isLoading, error, reload };
}
