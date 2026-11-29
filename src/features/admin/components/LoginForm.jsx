import { useState } from "react";
import { Button } from "@/components/common/Button";
import { FormErrorSummary } from "./FormErrorSummary";
import { InlineNotice } from "./InlineNotice";
import { TextField } from "./TextField";
import { useSession } from "../hooks/useSession";
import { login } from "../services/authService.js";
import { toFormErrors } from "../services/errors.js";

const LABELS = { email: "Email", password: "Password" };

/**
 * Form login (UX-1 3.2): tanpa register dan tanpa "lupa password". Pesan gagal tidak membedakan email salah
 * atau password salah (dari server). Pengalihan setelah sukses dilakukan guard (GuestOnly).
 */
export function LoginForm() {
  const { reason } = useSession();
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    const local = {};
    if (!email) local.email = "Email wajib diisi";
    if (!password) local.password = "Password wajib diisi";
    if (Object.keys(local).length) {
      setErrors(local);
      setGeneral(null);
      document.getElementById(`field-${Object.keys(local)[0]}`)?.focus();
      return;
    }

    setBusy(true);
    setErrors({});
    setGeneral(null);
    try {
      await login({ email, password });
    } catch (err) {
      const { fields, general: message } = toFormErrors(err);
      setErrors(fields);
      setGeneral(message);
      const first = Object.keys(fields)[0] ?? "password";
      document.getElementById(`field-${first}`)?.focus();
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {reason === "password-changed" && (
        <InlineNotice role="status">Password diganti. Masuk lagi dengan password baru.</InlineNotice>
      )}
      {general && <InlineNotice role="alert" tone="error">{general}</InlineNotice>}
      <FormErrorSummary errors={errors} labels={LABELS} />
      <TextField name="email" label="Email" type="email" required autoComplete="username" error={errors.email} />
      <TextField name="password" label="Password" type="password" required autoComplete="current-password" error={errors.password} />
      <Button type="submit" className="min-h-11" aria-busy={busy || undefined} disabled={busy}>
        {busy ? "Memproses..." : "Masuk"}
      </Button>
    </form>
  );
}
