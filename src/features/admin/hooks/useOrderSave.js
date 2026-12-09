import { useState } from "react";
import { saveOrder } from "../services/collectionService.js";
import { ApiError } from "../services/ApiError.js";
import { toFormErrors } from "../services/errors.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";

/**
 * "Simpan urutan": satu aksi untuk pengguna. Tiap kelompok yang berubah = satu PUT /order atomik (BE-5);
 * lensa CV dengan beberapa kelompok mengirim beberapa PUT berurutan. Gagal -> mode tetap, staging tidak hilang.
 * 409 = daftar usang (himpunan id tidak sama): tawarkan muat ulang. `buildPayloads(changed)` -> array muatan.
 */
export function useOrderSave({ entity, reorder, buildPayloads, refresh }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [stale, setStale] = useState(false);

  async function save() {
    if (saving || !reorder.dirty) return;
    setSaving(true);
    setError(null);
    let savedAny = false;
    try {
      for (const body of buildPayloads(reorder.changed)) {
        await saveOrder(entity, body);
        savedAny = true;
      }
      await refresh();
      reorder.cancel();
      notifier.toast("Urutan disimpan", { link: VIEW_SITE_LINK });
    } catch (err) {
      if (savedAny) await refresh();
      if (err instanceof ApiError && err.status === 409) {
        setStale(true);
        setError("Daftar sudah berubah di tempat lain, jadi urutan tidak disimpan.");
      } else {
        const { fields, general } = toFormErrors(err);
        setError(Object.values(fields).join(" ") || general);
      }
      notifier.error("Urutan gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function reloadAfterConflict() {
    await refresh();
    reorder.cancel();
    setError(null);
    setStale(false);
  }

  return { saving, error, save, onReload: stale ? reloadAfterConflict : undefined, clearError: () => setError(null) };
}
