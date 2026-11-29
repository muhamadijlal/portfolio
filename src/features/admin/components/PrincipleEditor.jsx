import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { TrashIcon } from "@/components/common/Icons";
import { DeleteDialog } from "./DeleteDialog";
import { InlineNotice } from "./InlineNotice";
import { TextAreaField } from "./TextAreaField";
import { TextField } from "./TextField";
import { createItem, deleteItem, updateItem } from "../services/collectionService.js";
import { toFormErrors } from "../services/errors.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";
import { checkText } from "../lib/validation.js";

/**
 * Panel ubah inline prinsip (UX-2 6.6, disclosure di bawah baris): judul + isi + Simpan/Batal, tanpa halaman terpisah.
 * `item` null = prinsip baru (dibuat sebagai draf). Mengabarkan dirty ke induk (UnsavedGuard halaman).
 */
export function PrincipleEditor({ item, limits, panelId, onSaved, onClose, onDeleted, onDirtyChange, onDeactivated }) {
  const saved = { title: item?.title ?? "", body: item?.body ?? "" };
  const [values, setValues] = useState(saved);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState(null);
  const [busy, setBusy] = useState(false);
  const [askDelete, setAskDelete] = useState(false);
  const busyRef = useRef(false);
  const dirty = values.title !== saved.title || values.body !== saved.body;
  const key = item ? `p${item.id}` : "new";

  useEffect(() => {
    onDirtyChange(key, dirty);
    return () => onDirtyChange(key, false);
  }, [key, dirty, onDirtyChange]);

  const set = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  };

  async function submit(e) {
    e?.preventDefault();
    if (busyRef.current) return;
    const local = {};
    const t = checkText(values.title, { required: true, max: limits.title });
    const b = checkText(values.body, { required: true, max: limits.body });
    if (t) local.title = t;
    if (b) local.body = b;
    if (Object.keys(local).length) {
      setErrors(local);
      document.getElementById(`field-${key}-${local.title ? "title" : "body"}`)?.focus();
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setGeneral(null);
    setErrors({});
    try {
      const body = { title: values.title.trim(), body: values.body.trim(), isActive: item?.isActive ?? false };
      const result = item ? await updateItem("principles", item.id, body) : await createItem("principles", body);
      notifier.toast(item ? "Prinsip disimpan" : "Prinsip dibuat sebagai draf. Aktifkan dari daftar.", { link: VIEW_SITE_LINK });
      onSaved(result);
    } catch (err) {
      const { fields, general: message } = toFormErrors(err);
      setErrors(fields);
      setGeneral(fields._ ?? message);
      const first = Object.keys(fields).find((f) => document.getElementById(`field-${key}-${f}`));
      if (first) document.getElementById(`field-${key}-${first}`).focus();
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function remove() {
    try {
      await deleteItem("principles", item.id);
      notifier.toast(`${item.title} dihapus`, { link: VIEW_SITE_LINK });
      onDeleted(item.id);
      return null;
    } catch (err) {
      return toFormErrors(err).general;
    }
  }

  async function deactivate() {
    try {
      const result = await updateItem("principles", item.id, { title: item.title, body: item.body, isActive: false });
      onDeactivated(result);
      notifier.toast("Dinonaktifkan (jadi draf)", { link: VIEW_SITE_LINK });
      return null;
    } catch (err) {
      return toFormErrors(err).general;
    }
  }

  return (
    <div id={panelId} className="border-line mt-4 border-t pt-4">
      <form
        noValidate
        onSubmit={submit}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s") {
            e.preventDefault();
            e.currentTarget.requestSubmit();
          }
        }}
        className="flex flex-col gap-4"
      >
        {general && <InlineNotice role="alert" tone="error">{general}</InlineNotice>}
        <TextField name={`${key}-title`} label="Judul" required autoComplete="off" value={values.title} error={errors.title} onChange={(e) => set("title", e.target.value)} />
        <TextAreaField name={`${key}-body`} label="Isi" required rows={3} max={limits.body} value={values.body} error={errors.body} onChange={(e) => set("body", e.target.value)} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" className="min-h-11" aria-busy={busy || undefined} disabled={busy}>{busy ? "Menyimpan..." : item ? "Simpan" : "Buat prinsip"}</Button>
          <Button variant="ghost" className="min-h-11" disabled={busy} onClick={onClose}>Batal</Button>
          {item && (
            <Button variant="outline" className="min-h-11" onClick={() => setAskDelete(true)}><TrashIcon size={14} /> Hapus prinsip</Button>
          )}
          <span className="text-[13px] text-muted" role="status">{dirty ? "Perubahan belum disimpan" : ""}</span>
        </div>
      </form>
      {item && (
        <DeleteDialog
          open={askDelete}
          title={`Hapus ${item.title}?`}
          deleteLabel="Hapus prinsip"
          consequences={<p>Nomor 01.. pada prinsip lain akan bergeser.</p>}
          isActive={item.isActive}
          onDelete={remove}
          onDeactivate={deactivate}
          onClose={() => setAskDelete(false)}
        />
      )}
    </div>
  );
}
