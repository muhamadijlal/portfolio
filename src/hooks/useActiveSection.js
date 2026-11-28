import { useEffect, useState } from "react";

/**
 * Scroll spy: mengembalikan id section terakhir yang sudah melewati garis bantu di layar
 * (40% dari atas), atau null bila belum ada (mis. masih di hero).
 * Section lain di antaranya (mis. Perjalanan) tetap menandai menu sebelumnya.
 * @param {string[]} ids - id elemen section yang dipantau
 * @param {boolean} [enabled=true] - matikan di halaman yang tidak punya section tsb.
 */
export function useActiveSection(ids, enabled = true) {
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setActiveId(null);
      return undefined;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const current = [...ids].reverse().find((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= line;
      });
      setActiveId(current ?? null);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // Section dimuat async, jadi cek ulang sebentar setelah render pertama.
    const timer = setTimeout(update, 300);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ids.join(",")]);

  return activeId;
}
