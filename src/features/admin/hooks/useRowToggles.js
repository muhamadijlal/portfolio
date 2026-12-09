import { useRef, useState } from "react";
import { toggleItem } from "../services/collectionService.js";
import { toFormErrors } from "../services/errors.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";

/**
 * Toggle langsung di baris daftar (PATCH parsial, tanpa optimistis: tunggu respons lalu perbarui baris).
 * `request(row, patch, confirmText?)`: bila `confirmText` ada, dialog konfirmasi ringan dibuka dulu (UX-1 7.2).
 * Gagal (mis. 422 aturan lintas-field) -> pesan di baris (`errors[id]`), baris tetap pada nilai tersimpan.
 */
export function useRowToggles({ entity, replaceItem, nameOf }) {
  const [busy, setBusy] = useState({});
  const [errors, setErrors] = useState({});
  const [ask, setAsk] = useState(null);
  const inFlight = useRef(new Set());

  async function run(row, patch) {
    if (inFlight.current.has(row.id)) return;
    inFlight.current.add(row.id);
    setBusy((b) => ({ ...b, [row.id]: true }));
    setErrors((e) => ({ ...e, [row.id]: null }));
    try {
      const updated = await toggleItem(entity, row.id, patch);
      replaceItem(updated);
      const label =
        "isActive" in patch
          ? patch.isActive ? "diaktifkan" : "dinonaktifkan"
          : "isFeatured" in patch
            ? patch.isFeatured ? "ditandai unggulan" : "tidak lagi unggulan"
            : patch.showInCv ? "dimasukkan ke CV" : "dikeluarkan dari CV";
      notifier.announce(`${nameOf(row)} ${label}`);
      if ("isActive" in patch) notifier[patch.isActive ? "success" : "info"](`${nameOf(row)} ${label}`, { link: VIEW_SITE_LINK });
    } catch (err) {
      const { fields, general } = toFormErrors(err);
      const text = Object.values(fields).join(" ") || general;
      setErrors((e) => ({ ...e, [row.id]: text }));
      notifier.error(`${nameOf(row)}: perubahan gagal disimpan.`);
    } finally {
      inFlight.current.delete(row.id);
      setBusy((b) => ({ ...b, [row.id]: false }));
    }
  }

  return {
    busy,
    errors,
    ask,
    request(row, patch, confirmText) {
      if (confirmText) setAsk({ row, patch, text: confirmText });
      else run(row, patch);
    },
    confirm() {
      const a = ask;
      setAsk(null);
      if (a) run(a.row, a.patch);
    },
    cancel: () => setAsk(null),
  };
}
