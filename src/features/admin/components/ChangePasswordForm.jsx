import { useState } from "react";
import { Button } from "@/components/common/Button";
import { FormErrorSummary } from "./FormErrorSummary";
import { InlineNotice } from "./InlineNotice";
import { TextField } from "./TextField";
import { UnsavedGuard } from "./UnsavedGuard";
import { changePassword } from "../services/authService.js";
import { toFormErrors } from "../services/errors.js";

const LABELS = { currentPassword: "Password lama", newPassword: "Password baru", confirmPassword: "Konfirmasi password baru" };
const MIN_LENGTH = 12; // aturan server: 12-72 byte (docs/auth.md); klien hanya untuk UX

/**
 * Form ganti password (FE-2b, UX-1 5.4). Sukses: server mencabut semua refresh token, klien mengakhiri sesi;
 * guard mengarahkan ke login dengan pemberitahuan. Tidak ada autologin.
 */
export function ChangePasswordForm() {
  const [values, setValues] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState(null);
  const [busy, setBusy] = useState(false);

  const dirty = Object.values(values).some(Boolean);
  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  function focusFirst(fields) {
    const first = Object.keys(LABELS).find((name) => fields[name]);
    if (first) document.getElementById(`field-${first}`)?.focus();
  }

  async function onSubmit(e) {
    e.preventDefault();
    const local = {};
    if (!values.currentPassword) local.currentPassword = "Password lama wajib diisi";
    if (values.newPassword.length < MIN_LENGTH) local.newPassword = `Password baru minimal ${MIN_LENGTH} karakter`;
    else if (values.newPassword === values.currentPassword) local.newPassword = "Password baru harus berbeda dari yang lama";
    if (values.confirmPassword !== values.newPassword) local.confirmPassword = "Konfirmasi tidak sama dengan password baru";
    if (Object.keys(local).length) {
      setErrors(local);
      setGeneral(null);
      focusFirst(local);
      return;
    }

    setBusy(true);
    setErrors({});
    setGeneral(null);
    try {
      await changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      // Sesi berakhir di sini; RequireAdmin mengarahkan ke /admin/login.
    } catch (err) {
      const { fields, general: message } = toFormErrors(err);
      setErrors(fields);
      setGeneral(message);
      focusFirst(fields);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-xl flex-col gap-5">
      <UnsavedGuard dirty={dirty && !busy} />
      <InlineNotice>
        Setelah password diganti, semua sesi berakhir dan Anda perlu masuk lagi dengan password baru.
      </InlineNotice>
      {general && <InlineNotice role="alert" tone="error">{general}</InlineNotice>}
      <FormErrorSummary errors={errors} labels={LABELS} />
      <TextField name="currentPassword" label="Password lama" type="password" required autoComplete="current-password" value={values.currentPassword} onChange={onChange} error={errors.currentPassword} />
      <TextField
        name="newPassword"
        label="Password baru"
        type="password"
        required
        autoComplete="new-password"
        hint={`Minimal ${MIN_LENGTH} karakter dan berbeda dari password lama.`}
        value={values.newPassword}
        onChange={onChange}
        error={errors.newPassword}
      />
      <TextField name="confirmPassword" label="Konfirmasi password baru" type="password" required autoComplete="new-password" value={values.confirmPassword} onChange={onChange} error={errors.confirmPassword} />
      <div>
        <Button type="submit" className="min-h-11" aria-busy={busy || undefined} disabled={busy}>
          {busy ? "Memproses..." : "Ganti password"}
        </Button>
      </div>
    </form>
  );
}
