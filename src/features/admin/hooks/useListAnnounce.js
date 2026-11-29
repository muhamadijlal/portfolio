import { useEffect, useRef } from "react";
import { notifier } from "../services/notifier.js";

/** Umumkan jumlah baris yang tampil setelah filter berubah ("Menampilkan 16 baris"); tidak saat muat pertama. */
export function useListAnnounce(count, ready) {
  const prev = useRef(null);
  useEffect(() => {
    if (!ready) return;
    if (prev.current !== null && prev.current !== count) notifier.announce(`Menampilkan ${count} baris`);
    prev.current = count;
  }, [count, ready]);
}
