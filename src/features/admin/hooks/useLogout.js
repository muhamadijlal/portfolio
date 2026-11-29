import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../services/authService.js";
import { sessionStore } from "../services/session.js";
import { ADMIN_ROUTES } from "../constants.js";

/**
 * Keluar (UX-1 5.5). Bila ada perubahan belum disimpan, `confirming` menjadi true dan dialog konfirmasi
 * memanggil `confirm()` / `cancel()`. Kegagalan jaringan ditampilkan lewat `error`, sesi tetap berjalan.
 */
export function useLogout() {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async () => {
    setConfirming(false);
    setBusy(true);
    setError(null);
    try {
      await logout();
      navigate(ADMIN_ROUTES.LOGIN, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [navigate]);

  const start = useCallback(() => {
    if (sessionStore.hasUnsaved()) setConfirming(true);
    else run();
  }, [run]);

  return { start, confirming, confirm: run, cancel: () => setConfirming(false), busy, error };
}
