import { useCallback, useEffect, useRef, useState } from "react";
import { toFormErrors } from "../services/errors.js";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function pick(source, fields) {
  return Object.fromEntries(fields.map((f) => [f, source[f]]));
}

/**
 * State satu seksi form (nilai, dirty, error 422 per field, simpan). Satu seksi = satu PATCH berisi hanya field
 * yang berubah. Setelah sukses, nilai diganti dengan yang dikembalikan server (sudah di-trim/dinormalkan).
 *
 * @param {{
 *   name: string,
 *   fields: string[],
 *   source: Record<string, unknown>,
 *   validate: (values: Record<string, any>) => Record<string, string>,
 *   save: (changes: Record<string, any>) => Promise<Record<string, any>>,
 *   onDirtyChange?: (name: string, dirty: boolean) => void,
 *   onSaved?: (saved: Record<string, any>) => void,
 * }} options
 */
export function useSectionForm({ name, fields, source, validate, save, onDirtyChange, onSaved }) {
  const [saved, setSaved] = useState(() => pick(source, fields));
  const [values, setValues] = useState(saved);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const dirty = !same(values, saved);
  useEffect(() => {
    onDirtyChange?.(name, dirty);
  }, [name, dirty, onDirtyChange]);

  const setValue = useCallback((field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => {
      if (!(field in e) && !Object.keys(e).some((k) => k.startsWith(`${field}.`))) return e;
      const next = { ...e };
      for (const k of Object.keys(next)) if (k === field || k.startsWith(`${field}.`)) delete next[k];
      return next;
    });
  }, []);

  function focusFirst(map) {
    for (const key of Object.keys(map)) {
      const el = document.getElementById(`field-${key}`);
      if (el) {
        el.focus();
        return;
      }
    }
  }

  async function submit(e) {
    e?.preventDefault();
    if (busyRef.current || !dirty) return;

    const local = validate(values);
    if (Object.keys(local).length > 0) {
      setErrors(local);
      setGeneral(null);
      focusFirst(local);
      return;
    }

    const changes = Object.fromEntries(fields.filter((f) => !same(values[f], saved[f])).map((f) => [f, values[f]]));
    busyRef.current = true;
    setBusy(true);
    setErrors({});
    setGeneral(null);
    try {
      const result = await save(changes);
      const next = pick(result, fields);
      setSaved(next);
      setValues(next);
      onSaved?.(next);
    } catch (err) {
      const { fields: fieldErrors, general: message } = toFormErrors(err);
      const { _: sectionError, ...perField } = fieldErrors;
      setErrors(perField);
      setGeneral(sectionError ?? message);
      focusFirst(perField);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return { values, setValue, errors, general, busy, dirty, submit };
}
