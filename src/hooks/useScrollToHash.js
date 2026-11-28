import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Saat pindah halaman: lompat ke #hash bila ada, kalau tidak kembali ke atas. */
export function useScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
}
