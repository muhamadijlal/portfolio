import { useEffect, useId } from "react";
import { useBlocker } from "react-router-dom";
import { sessionStore } from "../services/session.js";
import { ConfirmDialog } from "./ConfirmDialog";

/**
 * Penjaga "Buang perubahan?" (UX-1 7.3): navigasi dalam aplikasi, penutupan tab, dan registri untuk Keluar /
 * dialog sesi. Pasang `<UnsavedGuard dirty={...} />` di halaman berisi form.
 */
export function UnsavedGuard({ dirty }) {
  const id = useId();

  useEffect(() => {
    sessionStore.setUnsaved(id, dirty);
    return () => sessionStore.setUnsaved(id, false);
  }, [id, dirty]);

  useEffect(() => {
    if (!dirty) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !sessionStore.isLeaveAllowed() && currentLocation.pathname !== nextLocation.pathname,
  );

  return (
    <ConfirmDialog
      open={blocker.state === "blocked"}
      title="Buang perubahan?"
      confirmLabel="Buang"
      cancelLabel="Tetap di halaman"
      onCancel={() => blocker.reset?.()}
      onConfirm={() => blocker.proceed?.()}
    >
      Ada perubahan yang belum disimpan. Bila dibuang, perubahan itu hilang.
    </ConfirmDialog>
  );
}
