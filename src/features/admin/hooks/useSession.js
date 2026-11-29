import { useEffect, useSyncExternalStore } from "react";
import { sessionStore } from "../services/session.js";
import { restoreSession } from "../services/authService.js";

/** State sesi admin; memicu pengecekan sesi awal sekali. */
export function useSession() {
  const session = useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot);
  useEffect(() => {
    restoreSession();
  }, []);
  return session;
}
