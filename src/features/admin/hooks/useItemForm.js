import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createItem, deleteItem, toggleItem, updateItem } from "../services/collectionService.js";
import { toFormErrors } from "../services/errors.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const NO_MAP = {};

/**
 * State form satu baris koleksi (tech stack, journey): nilai, dirty, error 422 per field, simpan (POST bila baru,
 * PUT penuh bila ada), hapus, dan "Nonaktifkan saja". Setelah buat -> pindah ke halaman ubah; setelah hapus -> daftar.
 *
 * @param {{
 *   entity: string, item: object|null,
 *   initial: object,                       nilai awal form baru
 *   fromItem: (dto) => object,             DTO API -> nilai form
 *   toBody: (values) => object,            nilai form -> muatan POST/PUT
 *   validate: (values) => Record<string,string>,
 *   errorKeyMap?: Record<string,string>,   kunci error server -> kunci field form (mis. showInSite -> placement)
 *   clearOnChange?: Record<string,string[]>, field form -> kunci error tambahan yang dibersihkan saat field berubah
 *   losesVisibility?: (savedDto, values) => string|null,  pesan konfirmasi bila simpan menghilangkan konten dari situs/CV
 *   listPath: string, editPath: (id) => string, savedMessage: string, deletedMessage: (values) => string,
 * }} o
 */
export function useItemForm({ entity, item, initial, fromItem, toBody, validate, errorKeyMap = NO_MAP, clearOnChange = NO_MAP, losesVisibility, listPath, editPath, savedMessage, deletedMessage }) {
  const navigate = useNavigate();
  const [savedItem, setSavedItem] = useState(item);
  const [saved, setSaved] = useState(() => (item ? fromItem(item) : initial));
  const [values, setValues] = useState(saved);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState(null);
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(null);
  const [exit, setExit] = useState(null);
  const busyRef = useRef(false);

  const dirty = !same(values, saved);

  useEffect(() => {
    if (exit) navigate(exit, { replace: true });
  }, [exit, navigate]);

  const setValue = useCallback(
    (field, value) => {
      setValues((v) => ({ ...v, [field]: value }));
      setErrors((e) => {
        const drop = new Set([field, ...(clearOnChange[field] ?? [])]);
        const keys = Object.keys(e).filter((k) => drop.has(k) || drop.has(k.split(".")[0]));
        if (keys.length === 0) return e;
        const next = { ...e };
        keys.forEach((k) => delete next[k]);
        return next;
      });
    },
    [clearOnChange],
  );

  function focusFirst(map) {
    for (const key of Object.keys(map)) {
      const el = document.getElementById(`field-${key}`);
      if (el) {
        el.focus();
        return;
      }
    }
  }

  async function persist() {
    busyRef.current = true;
    setBusy(true);
    setErrors({});
    setGeneral(null);
    try {
      const body = toBody(values);
      const result = savedItem ? await updateItem(entity, savedItem.id, body) : await createItem(entity, body);
      const next = fromItem(result);
      setSavedItem(result);
      setSaved(next);
      setValues(next);
      notifier.toast(savedMessage, { link: VIEW_SITE_LINK });
      if (!savedItem) setExit(editPath(result.id));
    } catch (err) {
      const { fields, general: message } = toFormErrors(err);
      const mapped = {};
      let sectionError = null;
      for (const [key, msg] of Object.entries(fields)) {
        if (key === "_") sectionError = msg;
        else mapped[errorKeyMap[key] ?? key] ??= msg;
      }
      setErrors(mapped);
      setGeneral(sectionError ?? message);
      notifier.error("Gagal menyimpan. Periksa isian yang ditandai.");
      focusFirst(mapped);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function submit(e) {
    e?.preventDefault();
    if (busyRef.current) return;
    if (savedItem && !dirty) return;
    const local = validate(values);
    if (Object.keys(local).length > 0) {
      setErrors(local);
      setGeneral(null);
      focusFirst(local);
      return;
    }
    const warning = savedItem ? losesVisibility?.(savedItem, values) : null;
    if (warning) {
      setAsk(warning);
      return;
    }
    await persist();
  }

  /** Hapus permanen. Mengembalikan pesan error (string) bila gagal, null bila berhasil (lalu pindah ke daftar). */
  async function remove() {
    try {
      await deleteItem(entity, savedItem.id);
      notifier.toast(deletedMessage(saved), { link: VIEW_SITE_LINK });
      setExit(listPath);
      return null;
    } catch (err) {
      return toFormErrors(err).general;
    }
  }

  /** "Nonaktifkan saja" dari dialog hapus: PATCH isActive=false pada baris tersimpan. */
  async function deactivate() {
    try {
      const result = await toggleItem(entity, savedItem.id, { isActive: false });
      setSavedItem(result);
      setSaved((s) => ({ ...s, isActive: false }));
      setValues((v) => ({ ...v, isActive: false }));
      notifier.info("Dinonaktifkan (jadi draf)", { link: VIEW_SITE_LINK });
      return null;
    } catch (err) {
      return toFormErrors(err).general;
    }
  }

  return {
    values,
    setValue,
    errors,
    general,
    busy,
    dirty,
    guardDirty: dirty && !exit,
    isNew: !savedItem,
    savedItem,
    submit,
    remove,
    deactivate,
    pendingConfirm: ask,
    confirmSave: () => {
      setAsk(null);
      persist();
    },
    cancelConfirm: () => setAsk(null),
  };
}
