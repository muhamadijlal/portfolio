import { useCallback, useEffect, useRef, useState } from "react";
import { saveBlob } from "@/services/cvService";

/**
 * Unduh CV lewat fetch -> blob supaya kegagalan (409/429/503/504/500) bisa ditampilkan.
 * `fetcher` mengembalikan { blob, filename, pages } atau melempar. Klik ganda diabaikan selama berjalan.
 * status: "idle" | "loading" | "done" | "error".
 */
export function useCvDownload(fetcher) {
  const [state, setState] = useState({ status: "idle", error: null, pages: null });
  const busy = useRef(false);
  const alive = useRef(true);
  useEffect(() => () => void (alive.current = false), []);

  const start = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState({ status: "loading", error: null, pages: null });
    try {
      const { blob, filename, pages } = await fetcher();
      saveBlob(blob, filename);
      if (alive.current) setState({ status: "done", error: null, pages });
    } catch (error) {
      if (alive.current) setState({ status: "error", error, pages: null });
    } finally {
      busy.current = false;
    }
  }, [fetcher]);

  return { ...state, start };
}
