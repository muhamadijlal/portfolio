import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/common/Button";
import { FilterChips } from "@/components/common/FilterChips";
import { PlusIcon } from "@/components/common/Icons";
import { AdminList } from "./AdminList";
import { AdminPageHeader } from "./AdminPageHeader";
import { Badge } from "./Badge";
import { ConfirmDialog } from "./ConfirmDialog";
import { InlineNotice } from "./InlineNotice";
import { LoadState } from "./LoadState";
import { ReorderBar } from "./ReorderBar";
import { RowEditLink, RowError, RowTitleLink } from "./RowParts";
import { SwitchToggle } from "./SwitchToggle";
import { UnsavedGuard } from "./UnsavedGuard";
import { useCollection } from "../hooks/useCollection.js";
import { useListAnnounce } from "../hooks/useListAnnounce.js";
import { useOrderSave } from "../hooks/useOrderSave.js";
import { useReorder } from "../hooks/useReorder.js";
import { useRowToggles } from "../hooks/useRowToggles.js";
import { ADMIN_ROUTES } from "../constants.js";
import { STATUS_ITEMS, bySort, matchStatus, parseStatus } from "../lib/listing.js";
import { formatPeriod } from "../lib/period.js";

const CV_ITEMS = [
  { id: "all", label: "Semua" },
  { id: "in", label: "Di CV" },
  { id: "out", label: "Tidak di CV" },
];
const parseCv = (v) => (v === "in" || v === "out" ? v : "all");

/**
 * Daftar perjalanan (journey): filter Semua / Di CV / Tidak di CV (UX-1 6.6) + status, toggle Aktif dan Di CV,
 * reorder aksesibel (urutan situs; urutan CV mengikuti tanggal mulai terbaru, tidak bisa diatur).
 */
export function JourneyList() {
  const { status, items, error, reload, refresh, replaceItem } = useCollection("journey");
  const [params, setParams] = useSearchParams();
  const cvFilter = parseCv(params.get("cv"));
  const statusFilter = parseStatus(params.get("status"));

  const all = useMemo(() => [...items].sort(bySort("sortOrder")), [items]);
  const shown = useMemo(
    () => all.filter((r) => matchStatus(r, statusFilter) && (cvFilter === "all" || (cvFilter === "in" ? r.showInCv : !r.showInCv))),
    [all, cvFilter, statusFilter],
  );
  const orderGroups = useMemo(() => [{ key: "all", title: null, rows: all }], [all]);
  const nameOf = (id) => items.find((r) => r.id === id)?.title ?? "Entri";
  const reorder = useReorder({ groups: orderGroups, labelOf: nameOf });
  const orderSave = useOrderSave({ entity: "journey", reorder, refresh, buildPayloads: (changed) => changed.map((g) => ({ ids: g.ids })) });
  const toggles = useRowToggles({ entity: "journey", replaceItem, nameOf: (r) => r.title });
  useListAnnounce(shown.length, status === "ready");

  const setParam = (key, value) =>
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (value === "all") next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });

  const header = <AdminPageHeader title="Perjalanan" description={status === "ready" ? `${items.length} entri. Urutan CV mengikuti tanggal mulai terbaru.` : "Pekerjaan, sertifikasi, dan pendidikan."} />;
  if (status !== "ready") {
    return (
      <>
        {header}
        <LoadState status={status} error={error} what="perjalanan" onRetry={reload} />
      </>
    );
  }

  const cvCounts = { all: items.length, in: items.filter((r) => r.showInCv).length, out: items.filter((r) => !r.showInCv).length };
  const statusCounts = { all: items.length, active: items.filter((r) => r.isActive).length, draft: items.filter((r) => !r.isActive).length };
  const editPath = (row) => `${ADMIN_ROUTES.JOURNEY}/${row.id}`;

  function renderRow(row) {
    const period = formatPeriod(row.kind, row.startDate, row.endDate);
    return {
      label: row.title,
      title: <RowTitleLink to={editPath(row)}>{row.title}</RowTitleLink>,
      sub: [row.place, row.location].filter(Boolean).join(" - "),
      meta: [row.kind, period].filter(Boolean).join(" · "),
      badges: [<Badge key="c">{row.showInCv ? "Di CV" : "Tidak di CV"}</Badge>, ...(row.isActive ? [] : [<Badge key="d" strong>Draf</Badge>])],
      dim: !row.isActive,
      toggles: (
        <>
          <SwitchToggle
            label={`Aktifkan ${row.title}`}
            checked={row.isActive}
            disabled={toggles.busy[row.id]}
            onChange={(v) => toggles.request(row, { isActive: v }, !v && row.isActive ? "Entri ini akan hilang dari situs dan CV sampai diaktifkan lagi." : undefined)}
          />
          <SwitchToggle
            label={`Masukkan ${row.title} ke CV`}
            checked={row.showInCv}
            onText="Di CV"
            offText="Tidak di CV"
            disabled={toggles.busy[row.id]}
            onChange={(v) => toggles.request(row, { showInCv: v })}
          />
        </>
      ),
      edit: <RowEditLink to={editPath(row)} />,
      error: <RowError message={toggles.errors[row.id]} fixTo={editPath(row)} />,
    };
  }

  return (
    <>
      <UnsavedGuard dirty={reorder.dirty} />
      {header}
      <div className="flex flex-col gap-5">
        {!reorder.active && (
          <div className="flex flex-wrap gap-2">
            <Button to={`${ADMIN_ROUTES.JOURNEY}/new`} className="min-h-11"><PlusIcon size={14} /> Tambah entri</Button>
            <Button variant="outline" className="min-h-11" onClick={reorder.start}>Atur urutan</Button>
          </div>
        )}
        <div inert={reorder.active} aria-disabled={reorder.active || undefined} className="flex flex-col gap-3 aria-disabled:opacity-50">
          <FilterChips label="Tampil di CV" items={CV_ITEMS.map((i) => ({ ...i, count: cvCounts[i.id] }))} activeId={cvFilter} onSelect={(id) => setParam("cv", id)} />
          <FilterChips label="Status" items={STATUS_ITEMS.map((i) => ({ ...i, count: statusCounts[i.id] }))} activeId={statusFilter} onSelect={(id) => setParam("status", id)} />
        </div>
        {reorder.active && <p className="text-[13px] text-muted">Filter dinonaktifkan selama mode urut; semua entri (termasuk draf) ikut diurutkan.</p>}
        {reorder.active && <ReorderBar reorder={reorder} busy={orderSave.saving} error={orderSave.error} onSave={orderSave.save} onReload={orderSave.onReload} />}

        {items.length === 0 ? (
          <InlineNotice>Belum ada entri perjalanan. Mulai dengan Tambah entri.</InlineNotice>
        ) : (
          <AdminList groups={reorder.active ? orderGroups : [{ key: "all", title: null, rows: shown }]} reorder={reorder} renderRow={renderRow} emptyText="Tidak ada entri untuk filter ini." />
        )}
      </div>

      <ConfirmDialog open={toggles.ask !== null} title="Nonaktifkan entri ini?" confirmLabel="Nonaktifkan" onCancel={toggles.cancel} onConfirm={toggles.confirm}>
        {toggles.ask?.text}
      </ConfirmDialog>
    </>
  );
}
