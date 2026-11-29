import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/common/Button";
import { TrashIcon } from "@/components/common/Icons";
import { DeleteDialog } from "./DeleteDialog";
import { InlineNotice } from "./InlineNotice";
import { TextField } from "./TextField";
import { createCategory, deleteCategory, toCategoryErrors, toDeleteMessage, updateCategory } from "../services/blogCategoryService.js";
import { notifier } from "../services/notifier.js";
import { ADMIN_ROUTES } from "../constants.js";
import { SLUG_PATTERN, slugify } from "../lib/slug.js";
import { checkText } from "../lib/validation.js";

/**
 * Form kategori blog inline (UX-2 6.5): nama + slug + Simpan/Batal, dipakai untuk tambah (`item` null) dan ubah.
 * Slug mengikuti nama selama belum diubah manual. Hapus dinonaktifkan bila `postCount` > 0 (409 server tetap ditangani).
 */
export function CategoryEditor({ item, limits, panelId, onSaved, onClose, onDeleted, onDirtyChange }) {
  const saved = { name: item?.name ?? "", slug: item?.slug ?? "" };
  const [values, setValues] = useState(saved);
  const [slugTouched, setSlugTouched] = useState(item ? item.slug !== slugify(item.name, limits.slug) : false);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState(null);
  const [busy, setBusy] = useState(false);
  const [askDelete, setAskDelete] = useState(false);
  const busyRef = useRef(false);
  const dirty = values.name !== saved.name || values.slug !== saved.slug;
  const key = item ? `c${item.id}` : "new";
  const used = item?.postCount ?? 0;

  useEffect(() => {
    onDirtyChange(key, dirty);
    return () => onDirtyChange(key, false);
  }, [key, dirty, onDirtyChange]);

  const clear = (field) => setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  const setName = (name) => {
    setValues((v) => ({ ...v, name, slug: slugTouched ? v.slug : slugify(name, limits.slug) }));
    clear("name");
    if (!slugTouched) clear("slug");
  };
  const setSlug = (slug) => {
    setSlugTouched(true);
    setValues((v) => ({ ...v, slug }));
    clear("slug");
  };

  function focusField(field) {
    document.getElementById(`field-${key}-${field}`)?.focus();
  }

  async function submit(e) {
    e?.preventDefault();
    if (busyRef.current) return;
    const local = {};
    const n = checkText(values.name, { required: true, max: limits.name });
    let s = checkText(values.slug, { required: true, max: limits.slug });
    if (!s && !SLUG_PATTERN.test(values.slug.trim())) s = "Hanya huruf kecil, angka, dan tanda hubung (contoh: tutorial-react)";
    if (n) local.name = n;
    if (s) local.slug = s;
    if (Object.keys(local).length) {
      setErrors(local);
      focusField(local.name ? "name" : "slug");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setGeneral(null);
    setErrors({});
    try {
      const body = { name: values.name.trim(), slug: values.slug.trim() };
      const result = item ? await updateCategory(item.id, body) : await createCategory(body);
      notifier.toast(item ? "Kategori disimpan" : "Kategori dibuat");
      onSaved(result);
    } catch (err) {
      const { fields, general: message } = toCategoryErrors(err);
      setErrors(fields);
      setGeneral(fields._ ?? message);
      const first = Object.keys(fields).find((f) => document.getElementById(`field-${key}-${f}`));
      if (first) focusField(first);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function remove() {
    try {
      await deleteCategory(item.id);
      notifier.toast(`${item.name} dihapus`);
      onDeleted(item.id);
      return null;
    } catch (err) {
      const message = toDeleteMessage(err);
      setGeneral(message);
      return message;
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
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name={`${key}-name`} label="Nama" required autoComplete="off" value={values.name} error={errors.name} hint={`Maksimal ${limits.name} karakter.`} onChange={(e) => setName(e.target.value)} />
          <TextField
            name={`${key}-slug`}
            label="Slug"
            required
            autoComplete="off"
            spellCheck={false}
            value={values.slug}
            error={errors.slug}
            hint={slugTouched ? "Diubah manual; tidak lagi mengikuti nama." : "Otomatis dari nama; bisa diubah."}
            className="[&_input]:font-mono"
            onChange={(e) => setSlug(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" className="min-h-11" aria-busy={busy || undefined} disabled={busy}>{busy ? "Menyimpan..." : item ? "Simpan" : "Tambah kategori"}</Button>
          <Button variant="ghost" className="min-h-11" disabled={busy} onClick={onClose}>Batal</Button>
          {item && (
            <Button
              variant="outline"
              className="min-h-11"
              disabled={used > 0}
              aria-describedby={used > 0 ? `${panelId}-used` : undefined}
              onClick={() => setAskDelete(true)}
            >
              <TrashIcon size={14} /> Hapus kategori
            </Button>
          )}
          <span className="text-[13px] text-muted" role="status">{dirty ? "Perubahan belum disimpan" : ""}</span>
        </div>
        {used > 0 && (
          <p id={`${panelId}-used`} className="text-[13px] text-muted">
            Dipakai {used} tulisan; pindahkan tulisannya dulu.{" "}
            <Link to={`${ADMIN_ROUTES.BLOG}?categoryId=${item.id}`} className="underline underline-offset-2">Lihat tulisannya</Link>
          </p>
        )}
      </form>
      {item && (
        <DeleteDialog
          open={askDelete}
          title={`Hapus kategori ${item.name}?`}
          deleteLabel="Hapus kategori"
          consequences={<p>Kategori ini tidak dipakai tulisan mana pun.</p>}
          isActive={false}
          onDelete={remove}
          onClose={() => setAskDelete(false)}
        />
      )}
    </div>
  );
}
