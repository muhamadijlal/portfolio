import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { PlusIcon } from "@/components/common/Icons";
import { truncate } from "@/lib/utils";
import { AdminList } from "./AdminList";
import { AdminPageHeader } from "./AdminPageHeader";
import { Badge } from "./Badge";
import { ConfirmDialog } from "./ConfirmDialog";
import { InlineNotice } from "./InlineNotice";
import { LoadState } from "./LoadState";
import { PrincipleEditor } from "./PrincipleEditor";
import { ReorderBar } from "./ReorderBar";
import { RowError } from "./RowParts";
import { SwitchToggle } from "./SwitchToggle";
import { UnsavedGuard } from "./UnsavedGuard";
import { useCollection } from "../hooks/useCollection.js";
import { useOrderSave } from "../hooks/useOrderSave.js";
import { useReorder } from "../hooks/useReorder.js";
import { useRowToggles } from "../hooks/useRowToggles.js";
import { bySort, pad2 } from "../lib/listing.js";

/**
 * Halaman Prinsip kerja (UX-2 6.6): daftar kecil, ubah/tambah inline (disclosure di bawah baris), toggle Aktif,
 * reorder aksesibel. Nomor "01.." hanya-baca, diturunkan dari posisi di antara baris aktif.
 */
export function PrinciplesManager() {
  const { status, items, meta, error, reload, refresh, replaceItem, addItem, removeItem } = useCollection("principles");
  const [openIds, setOpenIds] = useState([]);
  const [adding, setAdding] = useState(false);
  const [dirtyMap, setDirtyMap] = useState({});
  const onDirtyChange = useCallback((key, dirty) => setDirtyMap((m) => (m[key] === dirty ? m : { ...m, [key]: dirty })), []);

  const sorted = useMemo(() => [...items].sort(bySort("sortOrder")), [items]);
  const groups = useMemo(() => [{ key: "all", title: null, rows: sorted }], [sorted]);
  const nameOf = (id) => items.find((r) => r.id === id)?.title ?? "Prinsip";
  const reorder = useReorder({ groups, labelOf: nameOf });
  const orderSave = useOrderSave({ entity: "principles", reorder, refresh, buildPayloads: (changed) => changed.map((g) => ({ ids: g.ids })) });
  const toggles = useRowToggles({ entity: "principles", replaceItem, nameOf: (r) => r.title });

  const anyPanelDirty = Object.values(dirtyMap).some(Boolean);
  const header = (
    <AdminPageHeader
      title="Prinsip kerja"
      description="Nomor 01.. mengikuti urutan baris yang aktif. Prinsip yang baru dibuat berstatus draf sampai diaktifkan."
    />
  );
  if (status !== "ready") {
    return (
      <>
        {header}
        <LoadState status={status} error={error} what="prinsip kerja" onRetry={reload} />
      </>
    );
  }

  const limits = meta.limits.principle;
  const activeNumber = new Map(sorted.filter((r) => r.isActive).map((r, i) => [r.id, pad2(i + 1)]));
  const toggleOpen = (id) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const orderBlocked = anyPanelDirty || adding;

  function renderRow(row) {
    const open = openIds.includes(row.id);
    const panelId = `principle-panel-${row.id}`;
    return {
      label: row.title,
      number: reorder.active ? undefined : (activeNumber.get(row.id) ?? "-"),
      title: (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => toggleOpen(row.id)}
          className="min-h-11 rounded-sm text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {row.title}
        </button>
      ),
      sub: truncate(row.body, 110),
      badges: row.isActive ? [] : [<Badge key="d" strong>Draf</Badge>],
      dim: !row.isActive,
      toggles: (
        <SwitchToggle
          label={`Aktifkan ${row.title}`}
          checked={row.isActive}
          disabled={toggles.busy[row.id]}
          onChange={(v) => toggles.request(row, { isActive: v }, !v && row.isActive ? "Prinsip ini akan hilang dari situs, dan nomor prinsip lain bergeser." : undefined)}
        />
      ),
      error: <RowError message={toggles.errors[row.id]} />,
      below: open && !reorder.active && (
        <PrincipleEditor
          item={row}
          limits={limits}
          panelId={panelId}
          onDirtyChange={onDirtyChange}
          onSaved={(dto) => {
            replaceItem(dto);
            toggleOpen(row.id);
          }}
          onDeactivated={replaceItem}
          onDeleted={(id) => {
            removeItem(id);
            setOpenIds((ids) => ids.filter((x) => x !== id));
          }}
          onClose={() => toggleOpen(row.id)}
        />
      ),
    };
  }

  return (
    <>
      <UnsavedGuard dirty={anyPanelDirty || reorder.dirty} />
      {header}
      <div className="flex flex-col gap-5">
        {!reorder.active && (
          <div className="flex flex-wrap items-center gap-2">
            <Button className="min-h-11" aria-expanded={adding} onClick={() => setAdding((a) => !a)}><PlusIcon size={14} /> Tambah prinsip</Button>
            <Button variant="outline" className="min-h-11" aria-disabled={orderBlocked || undefined} aria-describedby={orderBlocked ? "order-hint" : undefined} onClick={() => !orderBlocked && (setOpenIds([]), reorder.start())}>
              Atur urutan
            </Button>
          </div>
        )}
        {orderBlocked && !reorder.active && <p id="order-hint" className="text-[13px] text-muted">Simpan atau tutup form yang terbuka sebelum mengatur urutan.</p>}
        {reorder.active && <ReorderBar reorder={reorder} busy={orderSave.saving} error={orderSave.error} onSave={orderSave.save} onReload={orderSave.onReload} />}

        {adding && !reorder.active && (
          <section aria-label="Prinsip baru" className="bg-card border-line rounded-2xl border p-4">
            <h2 className="text-[15px] font-medium">Prinsip baru</h2>
            <PrincipleEditor
              item={null}
              limits={limits}
              panelId="principle-panel-new"
              onDirtyChange={onDirtyChange}
              onSaved={(dto) => {
                addItem(dto);
                setAdding(false);
              }}
              onClose={() => setAdding(false)}
            />
          </section>
        )}

        {items.length === 0 ? (
          <InlineNotice>Belum ada prinsip kerja. Mulai dengan Tambah prinsip.</InlineNotice>
        ) : (
          <AdminList groups={groups} reorder={reorder} renderRow={renderRow} />
        )}
      </div>

      <ConfirmDialog open={toggles.ask !== null} title="Nonaktifkan prinsip ini?" confirmLabel="Nonaktifkan" onCancel={toggles.cancel} onConfirm={toggles.confirm}>
        {toggles.ask?.text}
      </ConfirmDialog>
    </>
  );
}
