import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { ChevronDownIcon, ChevronUpIcon, PlusIcon, SOCIAL_ICONS, TrashIcon } from "@/components/common/Icons";
import { SectionLabel } from "@/components/common/SectionLabel";
import { ConfirmDialog } from "./ConfirmDialog";
import { FormErrorSummary } from "./FormErrorSummary";
import { InlineNotice } from "./InlineNotice";
import { SwitchToggle } from "./SwitchToggle";
import { TextField } from "./TextField";
import { createSocialLink, deleteSocialLink, updateSocialLink } from "../services/siteService.js";
import { saveOrder } from "../services/collectionService.js";
import { toFormErrors } from "../services/errors.js";
import { sameIds } from "../lib/listing.js";
import { notifier } from "../services/notifier.js";
import { VIEW_SITE_LINK } from "../constants.js";
import { checkSocialHref, checkText } from "../lib/validation.js";

const KEY_LABEL = { linkedin: "LinkedIn", github: "GitHub", email: "Email" };
const KEY_PREFIX = { linkedin: "https://", github: "https://", email: "mailto:" };
const MOVE_BUTTON =
  "grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:text-dim aria-disabled:hover:border-line";
const same = (a, b) => a.label === b.label && a.href === b.href && a.isActive === b.isActive;

let cidCounter = 0;
const toRow = (link) => ({ cid: `s${link.id}`, id: link.id, key: link.key, label: link.label, href: link.href, isActive: link.isActive });

/**
 * Seksi Tautan sosial. Key hanya linkedin/github/email (yang punya ikon); key tak bisa diubah setelah dibuat.
 * Satu Simpan untuk seluruh seksi: baris baru = POST, baris berubah = PUT; hapus langsung (dengan konfirmasi).
 * Urutan: Naik/Turun per baris (staging lokal); saat Simpan, bila urutan berubah, satu PUT /order (BE-5) sesudah
 * baris dibuat/diubah, berisi semua id tersimpan menurut urutan tampil.
 */
export function SocialLinksSection({ links, limits, socialKeys, onDirtyChange }) {
  const titleId = useId();
  const [saved, setSaved] = useState(() => links.map(toRow));
  const [rows, setRows] = useState(saved);
  const [rowErrors, setRowErrors] = useState({}); // cid -> { fields, general }
  const [busy, setBusy] = useState(false);
  const [pendingKey, setPendingKey] = useState("");
  const [askDeactivate, setAskDeactivate] = useState(false);
  const [askDelete, setAskDelete] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [orderError, setOrderError] = useState(null);
  const busyRef = useRef(false);
  const focusAfter = useRef(null);

  const savedById = new Map(saved.map((r) => [r.cid, r]));
  const orderChanged = !sameIds(
    rows.filter((r) => r.id !== null).map((r) => r.id),
    saved.map((r) => r.id),
  );
  const dirty = rows.length !== saved.length || orderChanged || rows.some((r) => r.id === null || !same(r, savedById.get(r.cid) ?? {}));
  useEffect(() => {
    onDirtyChange?.("social", dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    document.getElementById(target)?.focus();
  });

  function move(i, delta) {
    const j = i + delta;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    focusAfter.current = `social-${delta < 0 ? "up" : "down"}-${next[j].cid}`;
    notifier.announce(`Tautan ${KEY_LABEL[next[j].key] ?? next[j].key} pindah ke posisi ${j + 1} dari ${rows.length}`);
    setRows(next);
    setOrderError(null);
  }

  const available = socialKeys.filter((k) => SOCIAL_ICONS[k] && !rows.some((r) => r.key === k));
  const selectedKey = available.includes(pendingKey) ? pendingKey : (available[0] ?? "");

  const patchRow = (cid, patch) => {
    setRows((rs) => rs.map((r) => (r.cid === cid ? { ...r, ...patch } : r)));
    setRowErrors((e) => (e[cid] ? { ...e, [cid]: { ...e[cid], fields: {}, general: null } } : e));
  };

  function addRow() {
    if (!selectedKey) return;
    const cid = `n${++cidCounter}`;
    setRows((rs) => [...rs, { cid, id: null, key: selectedKey, label: KEY_LABEL[selectedKey] ?? selectedKey, href: KEY_PREFIX[selectedKey] ?? "https://", isActive: true }]);
    notifier.announce(`Tautan ${KEY_LABEL[selectedKey] ?? selectedKey} ditambahkan`);
    setTimeout(() => document.getElementById(`field-link-${cid}-href`)?.focus(), 0);
  }

  function validate() {
    const errors = {};
    for (const r of rows) {
      const fields = {};
      const l = checkText(r.label, { required: true, max: limits.label });
      const h = checkSocialHref(r.key, r.href, limits.href);
      if (l) fields.label = l;
      if (h) fields.href = h;
      if (Object.keys(fields).length) errors[r.cid] = { fields, general: null };
    }
    return errors;
  }

  async function persist() {
    if (busyRef.current) return;
    const local = validate();
    setRowErrors(local);
    const firstBad = rows.find((r) => local[r.cid]);
    if (firstBad) {
      const f = local[firstBad.cid].fields;
      document.getElementById(`field-link-${firstBad.cid}-${f.label ? "label" : "href"}`)?.focus();
      return;
    }

    busyRef.current = true;
    setBusy(true);
    let nextSaved = [...saved];
    const nextRows = [...rows];
    const errors = {};
    for (let i = 0; i < nextRows.length; i += 1) {
      const r = nextRows[i];
      const old = savedById.get(r.cid);
      if (r.id !== null && old && same(r, old)) continue;
      try {
        const body = { key: r.key, label: r.label, href: r.href, isActive: r.isActive };
        const result = r.id === null ? await createSocialLink(body) : await updateSocialLink(r.id, body);
        const row = toRow(result);
        nextRows[i] = row;
        const at = nextSaved.findIndex((s) => s.cid === r.cid);
        if (at >= 0) nextSaved[at] = row;
        else nextSaved.push(row);
      } catch (err) {
        errors[r.cid] = toFormErrors(err);
      }
    }
    // Urutan: satu PUT /order berisi semua id tersimpan menurut urutan tampil (BE-5).
    let orderFailed = null;
    const desired = nextRows.filter((r) => r.id !== null).map((r) => r.id);
    if (!sameIds(desired, nextSaved.map((r) => r.id))) {
      try {
        await saveOrder("socialLinks", { ids: desired });
        const byId = new Map(nextSaved.map((r) => [r.id, r]));
        nextSaved = desired.map((rid) => byId.get(rid));
      } catch (err) {
        const { fields, general } = toFormErrors(err);
        orderFailed = `Urutan tidak tersimpan. ${Object.values(fields).join(" ") || general}`;
      }
    }
    setSaved(nextSaved);
    setRows(nextRows);
    setRowErrors(errors);
    setOrderError(orderFailed);
    busyRef.current = false;
    setBusy(false);

    const failed = nextRows.find((r) => errors[r.cid]);
    if (orderFailed) {
      setTimeout(() => document.getElementById("social-order-error")?.focus(), 0);
    } else if (failed) {
      const e = errors[failed.cid];
      const field = Object.keys(e.fields).find((f) => document.getElementById(`field-link-${failed.cid}-${f}`));
      if (field) document.getElementById(`field-link-${failed.cid}-${field}`).focus();
    } else {
      notifier.toast("Tautan sosial disimpan", { link: VIEW_SITE_LINK });
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!dirty || busyRef.current) return;
    // Menonaktifkan tautan yang sedang tampil: konfirmasi ringan (UX-1 7.2).
    const deactivating = rows.some((r) => r.id !== null && savedById.get(r.cid)?.isActive && !r.isActive);
    if (deactivating) setAskDeactivate(true);
    else persist();
  }

  async function confirmDelete() {
    const row = askDelete;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await deleteSocialLink(row.id);
      setRows((rs) => rs.filter((r) => r.cid !== row.cid));
      setSaved((ss) => ss.filter((r) => r.cid !== row.cid));
      setAskDelete(null);
      notifier.toast(`Tautan ${row.label} dihapus`, { link: VIEW_SITE_LINK });
    } catch (err) {
      setDeleteError(toFormErrors(err).general);
    } finally {
      setDeleteBusy(false);
    }
  }

  function removeLocal(row) {
    setRows((rs) => rs.filter((r) => r.cid !== row.cid));
    notifier.announce(`Tautan ${row.label} dibatalkan`);
  }

  // Ringkasan error di atas seksi: id field = `link-<cid>-<field>`.
  const summary = {};
  const labels = {};
  for (const r of rows) {
    const e = rowErrors[r.cid];
    if (!e) continue;
    for (const [f, msg] of Object.entries(e.fields)) {
      summary[`link-${r.cid}-${f}`] = msg;
      labels[`link-${r.cid}-${f}`] = `${KEY_LABEL[r.key] ?? r.key}: ${f === "label" ? "Label" : "URL"}`;
    }
  }

  return (
    <section aria-labelledby={titleId} className="bg-card border-line flex flex-col gap-5 rounded-2xl border p-5 sm:p-7">
      <header className="flex flex-col gap-2">
        <SectionLabel>Tautan sosial</SectionLabel>
        <h2 id={titleId} className="text-xl font-medium tracking-[-0.03em] sm:text-2xl">Tautan sosial</h2>
        <p className="text-[14px] leading-6 text-muted">Tampil di Footer dan bagian kontak. Hanya LinkedIn, GitHub, dan Email yang punya ikon di situs.</p>
      </header>

      <form
        noValidate
        onSubmit={onSubmit}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s") {
            e.preventDefault();
            e.currentTarget.requestSubmit();
          }
        }}
        className="flex flex-col gap-5"
      >
        <FormErrorSummary errors={summary} labels={labels} />
        {orderError && <InlineNotice id="social-order-error" tabIndex={-1} role="alert" tone="error">{orderError}</InlineNotice>}
        {rows.length === 0 && <p className="text-[14px] text-soft">Belum ada tautan sosial.</p>}
        {rows.length > 1 && <p className="text-[13px] text-muted">Urutan di sini = urutan tampil di situs. Gunakan Naik/Turun; urutan tersimpan bersama tombol Simpan tautan.</p>}
        <ul className="flex flex-col gap-4">
          {rows.map((r, i) => {
            const Icon = SOCIAL_ICONS[r.key];
            const e = rowErrors[r.cid];
            return (
              <li key={r.cid} className="border-line flex flex-col gap-4 rounded-xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-[14px] font-medium">
                    {Icon && <Icon size={16} />}
                    <span>{KEY_LABEL[r.key] ?? r.key}</span>
                    <span className="font-mono text-[11px] font-normal text-dim">{r.key}{r.id === null ? " (baru, belum disimpan)" : ""}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <SwitchToggle label={`Aktifkan tautan ${KEY_LABEL[r.key] ?? r.key}`} checked={r.isActive} onChange={(v) => patchRow(r.cid, { isActive: v })} />
                    <button
                      type="button"
                      id={`social-up-${r.cid}`}
                      aria-label={`Naik: tautan ${KEY_LABEL[r.key] ?? r.key}, posisi ${i + 1} dari ${rows.length}`}
                      aria-disabled={i === 0 || undefined}
                      onClick={() => move(i, -1)}
                      className={MOVE_BUTTON}
                    >
                      <ChevronUpIcon />
                    </button>
                    <button
                      type="button"
                      id={`social-down-${r.cid}`}
                      aria-label={`Turun: tautan ${KEY_LABEL[r.key] ?? r.key}, posisi ${i + 1} dari ${rows.length}`}
                      aria-disabled={i === rows.length - 1 || undefined}
                      onClick={() => move(i, 1)}
                      className={MOVE_BUTTON}
                    >
                      <ChevronDownIcon />
                    </button>
                  </div>
                </div>
                {e?.general && <InlineNotice role="alert" tone="error">{e.general}</InlineNotice>}
                <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
                  <TextField name={`link-${r.cid}-label`} label="Label" required value={r.label} error={e?.fields.label} onChange={(ev) => patchRow(r.cid, { label: ev.target.value })} />
                  <TextField
                    name={`link-${r.cid}-href`}
                    label="URL"
                    required
                    type="text"
                    inputMode={r.key === "email" ? "email" : "url"}
                    autoComplete="off"
                    spellCheck={false}
                    hint={r.key === "email" ? "Format mailto:alamat@email" : "Diawali https://"}
                    value={r.href}
                    error={e?.fields.href}
                    onChange={(ev) => patchRow(r.cid, { href: ev.target.value })}
                  />
                </div>
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-11"
                    onClick={() => (r.id === null ? removeLocal(r) : (setDeleteError(null), setAskDelete(r)))}
                  >
                    <TrashIcon size={14} /> {r.id === null ? "Batalkan tautan" : "Hapus tautan"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-end gap-3">
          {available.length > 0 ? (
            <>
              <div className="flex flex-col gap-2">
                <label htmlFor="social-add-key" className="text-[13px] text-soft">Tambah tautan</label>
                <select
                  id="social-add-key"
                  value={selectedKey}
                  onChange={(e) => setPendingKey(e.target.value)}
                  className="border-line-strong bg-bg min-h-11 rounded-xl border px-4 text-base text-ink focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-[15px]"
                >
                  {available.map((k) => <option key={k} value={k}>{KEY_LABEL[k] ?? k}</option>)}
                </select>
              </div>
              <Button variant="outline" className="min-h-11" onClick={addRow}><PlusIcon size={14} /> Tambah</Button>
            </>
          ) : (
            <p className="text-[13px] text-muted">Semua jenis tautan yang punya ikon sudah ada.</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" className="min-h-11" aria-busy={busy || undefined} aria-disabled={(!dirty && !busy) || undefined} disabled={busy}>
            {busy ? "Menyimpan..." : "Simpan tautan"}
          </Button>
          <span className="text-[13px] text-muted">{dirty ? "Perubahan belum disimpan" : "Tidak ada perubahan"}</span>
        </div>
      </form>

      <ConfirmDialog
        open={askDeactivate}
        title="Nonaktifkan tautan?"
        confirmLabel="Nonaktifkan dan simpan"
        onCancel={() => setAskDeactivate(false)}
        onConfirm={() => {
          setAskDeactivate(false);
          persist();
        }}
      >
        Tautan yang dinonaktifkan akan hilang dari situs publik setelah disimpan.
      </ConfirmDialog>

      <ConfirmDialog
        open={askDelete !== null}
        title={`Hapus tautan ${askDelete?.label ?? ""}?`}
        confirmLabel="Hapus tautan"
        busy={deleteBusy}
        onCancel={() => setAskDelete(null)}
        onConfirm={confirmDelete}
      >
        Tautan ini langsung hilang dari situs publik dan tidak bisa dikembalikan. Perubahan lain di seksi ini yang belum disimpan tidak ikut terhapus.
        {deleteError && <span className="mt-2 block text-ink">Error: {deleteError}</span>}
      </ConfirmDialog>
    </section>
  );
}
