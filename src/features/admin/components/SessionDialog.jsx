import { useId, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AdminButton } from "./AdminButton";
import { Dialog } from "./Dialog";
import { ConfirmDialog } from "./ConfirmDialog";
import { InlineNotice } from "./InlineNotice";
import { TextField } from "./TextField";
import { useSession } from "../hooks/useSession";
import { login } from "../services/authService.js";
import { sessionStore } from "../services/session.js";
import { toFormErrors } from "../services/errors.js";
import { ADMIN_ROUTES } from "../constants.js";

/**
 * Dialog "Sesi berakhir" (UX-1 5.3): masuk ulang di tempat tanpa memuat ulang halaman, jadi form di belakang
 * tidak kehilangan isi. Tidak bisa ditutup dengan Esc; hanya lewat masuk ulang atau "Keluar ke halaman login".
 */
export function SessionDialog() {
  const { expired, user } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const titleId = useId();
  const passwordRef = useRef(null);
  const [error, setError] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    setBusy(true);
    setError(null);
    setFieldError(null);
    try {
      await login({ email: user.email, password });
      setError(null);
    } catch (err) {
      const { fields, general } = toFormErrors(err);
      setFieldError(fields.password ?? null);
      setError(general);
      passwordRef.current?.focus();
    } finally {
      setBusy(false);
    }
  }

  function leave() {
    setConfirmLeave(false);
    const next = encodeURIComponent(location.pathname + location.search);
    sessionStore.abandonSession();
    navigate(`${ADMIN_ROUTES.LOGIN}?next=${next}`, { replace: true });
  }

  function onLeaveClick() {
    if (sessionStore.hasUnsaved()) setConfirmLeave(true);
    else leave();
  }

  return (
    <>
      <Dialog open={expired && !confirmLeave} dismissible={false} labelledBy={titleId}>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 p-6">
          <h2 id={titleId} className="text-xl font-medium tracking-[-0.03em]">Sesi berakhir</h2>
          <p className="text-[15px] leading-7 text-soft">
            Masuk lagi untuk melanjutkan. Halaman dan isian di belakang tidak akan hilang.
          </p>
          {error && <InlineNotice role="alert" tone="error">{error}</InlineNotice>}
          <TextField name="session-email" label="Email" type="email" value={user?.email ?? ""} readOnly autoComplete="username" />
          <TextField
            name="password"
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            error={fieldError}
            ref={passwordRef}
            data-autofocus
          />
          <div className="mt-1 flex flex-wrap justify-end gap-2">
            <AdminButton variant="ghost" onClick={onLeaveClick}>Keluar ke halaman login</AdminButton>
            <AdminButton type="submit" aria-busy={busy || undefined} disabled={busy}>{busy ? "Memproses..." : "Masuk lagi"}</AdminButton>
          </div>
        </form>
      </Dialog>
      <ConfirmDialog
        open={expired && confirmLeave}
        title="Buang perubahan dan keluar?"
        confirmLabel="Buang dan keluar"
        cancelLabel="Kembali"
        onCancel={() => setConfirmLeave(false)}
        onConfirm={leave}
      >
        Ada perubahan yang belum disimpan. Bila keluar sekarang, perubahan itu hilang.
      </ConfirmDialog>
    </>
  );
}
