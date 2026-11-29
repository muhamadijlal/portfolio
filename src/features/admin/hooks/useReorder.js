import { useCallback, useEffect, useRef, useState } from "react";
import { moveId, sameIds } from "../lib/listing.js";
import { notifier } from "../services/notifier.js";

/**
 * Mode "Atur urutan" (UX-1 4.4, UX-2 4.3). Perubahan hanya staging lokal sampai pemanggil menyimpan batch.
 * `groups` = [{ key, rows }] urutan kanonik dari server (Naik/Turun tidak melewati batas kelompok).
 * Fokus tetap pada tombol yang sama di posisi baru; tiap perpindahan diumumkan lewat live region.
 * Id tombol: `reorder-up-<id>` / `reorder-down-<id>`.
 */
export function useReorder({ groups, labelOf }) {
  const [active, setActive] = useState(false);
  const [staged, setStaged] = useState({});
  const [lastMoved, setLastMoved] = useState(null);
  const focusTarget = useRef(null);

  const canonical = Object.fromEntries(groups.map((g) => [g.key, g.rows.map((r) => r.id)]));
  const idsFor = (key) => (active && staged[key]) || canonical[key] || [];

  useEffect(() => {
    const target = focusTarget.current;
    if (!target) return;
    focusTarget.current = null;
    document.getElementById(`reorder-${target}`)?.focus();
  });

  useEffect(() => {
    if (lastMoved === null) return undefined;
    const t = setTimeout(() => setLastMoved(null), 1000);
    return () => clearTimeout(t);
  }, [lastMoved]);

  const start = useCallback(() => {
    setStaged(Object.fromEntries(groups.map((g) => [g.key, g.rows.map((r) => r.id)])));
    setActive(true);
  }, [groups]);

  const cancel = useCallback(() => {
    setActive(false);
    setStaged({});
    setLastMoved(null);
  }, []);

  function move(key, id, delta) {
    const ids = idsFor(key);
    const next = moveId(ids, id, delta);
    if (!next) return;
    focusTarget.current = `${delta < 0 ? "up" : "down"}-${id}`;
    setStaged((s) => ({ ...s, [key]: next }));
    setLastMoved(id);
    notifier.announce(`${labelOf(id)} pindah ke posisi ${next.indexOf(id) + 1} dari ${next.length}`);
  }

  /** Baris kelompok menurut urutan staging (atau kanonik di luar mode). */
  function orderedRows(group) {
    const ids = idsFor(group.key);
    const byId = new Map(group.rows.map((r) => [r.id, r]));
    return ids.map((id) => byId.get(id)).filter(Boolean);
  }

  const changed = groups.filter((g) => active && staged[g.key] && !sameIds(staged[g.key], canonical[g.key])).map((g) => ({ key: g.key, ids: staged[g.key] }));

  return { active, start, cancel, move, orderedRows, changed, dirty: changed.length > 0, lastMoved };
}
