import { useEffect, useState } from "react";

/**
 * Menjalankan fungsi async (dari services/) sekali saat mount dan menyimpan hasilnya.
 * @template T
 * @param {() => Promise<T>} loader
 * @param {T} initialValue
 * @param {unknown[]} [deps] - jalankan ulang saat nilai ini berubah (mis. slug di URL)
 */
export function useAsyncData(loader, initialValue, deps = []) {
  const [data, setData] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    loader()
      .then((result) => isActive && setData(result))
      .finally(() => isActive && setIsLoading(false));
    return () => {
      isActive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, isLoading };
}
