import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/common/Button";
import { FilterChips } from "@/components/common/FilterChips";
import { PlusIcon } from "@/components/common/Icons";
import { AdminList } from "./AdminList";
import { AdminPageHeader } from "./AdminPageHeader";
import { Badge } from "./Badge";
import { ConfirmDialog } from "./ConfirmDialog";
import { CvDownloadButton } from "./CvDownloadButton";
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
import { LENS_ITEMS, PLACEMENT_LABEL, STATUS_ITEMS, parseLens, parseStatus, placementOf } from "../lib/listing.js";
import { CV_SECTION_LABELS, PROJECT_TYPE_LABELS, projectGroups, projectOrderPayload } from "../lib/projects.js";

/**
 * Daftar proyek (UX-1 6.2, UX-2 4): lensa Situs/CV/Keduanya (`?lens=`), filter status (`?status=`), badge penempatan,
 * toggle Aktif / Unggulan / Di CV, reorder aksesibel hanya di lensa Situs (sort_order) atau CV (cv_sort_order per bagian).
 */
export function ProjectList() {
  const { status, items, meta, error, reload, refresh, replaceItem } = useCollection("projects");
  const [params, setParams] = useSearchParams();
  const lens = parseLens(params.get("lens"));
  const statusFilter = parseStatus(params.get("status"));
  const sectionOrder = meta?.enums.cvSections ?? [];

  const shownGroups = useMemo(() => projectGroups(items, lens, sectionOrder, statusFilter), [items, lens, sectionOrder, statusFilter]);
  const orderGroups = useMemo(() => projectGroups(items, lens, sectionOrder, "all"), [items, lens, sectionOrder]);
  const titleOf = (id) => items.find((r) => r.id === id)?.title ?? "Proyek";
  const reorder = useReorder({ groups: orderGroups, labelOf: titleOf });
  const orderSave = useOrderSave({
    entity: "projects",
    reorder,
    refresh,
    buildPayloads: (changed) => changed.map((g) => projectOrderPayload(lens, g.key, g.ids)),
  });
  const toggles = useRowToggles({ entity: "projects", replaceItem, nameOf: (r) => r.title });

  const shownCount = shownGroups.reduce((n, g) => n + g.rows.length, 0);
  useListAnnounce(shownCount, status === "ready");

  const setParam = (key, value, fallback) =>
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (value === fallback) next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });

  const header = (
    <AdminPageHeader
      title="Proyek"
      description={status === "ready" ? `${items.length} proyek. Kartu dan halaman detail di situs, serta butir proyek di CV.` : "Proyek di situs publik dan di CV."}
    />
  );
  if (status !== "ready") {
    return (
      <>
        {header}
        <LoadState status={status} error={error} what="proyek" onRetry={reload} />
      </>
    );
  }

  const lensCounts = { site: items.filter((r) => r.showInSite).length, cv: items.filter((r) => r.showInCv).length, both: items.length };
  const statusCounts = { all: items.length, active: items.filter((r) => r.isActive).length, draft: items.filter((r) => !r.isActive).length };
  const orderBlocked = lens === "both";
  const editPath = (row) => `${ADMIN_ROUTES.PROJECTS}/${row.id}`;

  function renderRow(row) {
    const placement = placementOf(row);
    const cvOnly = placement === "cv";
    const sub = cvOnly
      ? `Tidak tampil di situs${row.cvTitle ? ` · CV: ${row.cvTitle}` : ""}`
      : row.slug ? `/projects/${row.slug}` : "Slug belum diisi";
    const metaText = [!cvOnly && PROJECT_TYPE_LABELS[row.type], !cvOnly && row.year, !cvOnly && row.size, lens !== "site" && row.showInCv && CV_SECTION_LABELS[row.cvSection]]
      .filter(Boolean)
      .join(" · ");
    return {
      label: row.title,
      title: <RowTitleLink to={editPath(row)}>{row.title}</RowTitleLink>,
      sub,
      meta: metaText,
      badges: [
        <Badge key="p">{PLACEMENT_LABEL[placement]}</Badge>,
        ...(row.isFeatured ? [<Badge key="f">Unggulan</Badge>] : []),
        ...(row.isActive ? [] : [<Badge key="d" strong>Draf</Badge>]),
      ],
      dashed: cvOnly,
      dim: !row.isActive,
      toggles: (
        <>
          <SwitchToggle
            label={`Aktifkan ${row.title}`}
            checked={row.isActive}
            disabled={toggles.busy[row.id]}
            onChange={(v) => toggles.request(row, { isActive: v }, !v && row.isActive ? "Proyek ini akan hilang dari situs dan CV sampai diaktifkan lagi." : undefined)}
          />
          {!cvOnly && (
            <SwitchToggle
              label={`Tandai ${row.title} sebagai unggulan`}
              checked={row.isFeatured}
              onText="Unggulan"
              offText="Biasa"
              disabled={toggles.busy[row.id]}
              onChange={(v) => toggles.request(row, { isFeatured: v })}
            />
          )}
          {!cvOnly && (
            <SwitchToggle
              label={`Masukkan ${row.title} ke CV`}
              checked={row.showInCv}
              onText="Di CV"
              offText="Tidak di CV"
              disabled={toggles.busy[row.id]}
              onChange={(v) => toggles.request(row, { showInCv: v }, v ? undefined : row.isActive ? "Proyek ini akan hilang dari CV." : undefined)}
            />
          )}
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
            <Button to={`${ADMIN_ROUTES.PROJECTS}/new`} className="min-h-11">
              <PlusIcon size={14} /> Tambah proyek
            </Button>
            <Button to={`${ADMIN_ROUTES.PROJECTS}/new?mode=cv`} variant="outline" className="min-h-11">
              <PlusIcon size={14} /> Tambah butir khusus CV
            </Button>
            <Button
              variant="outline"
              className="min-h-11"
              aria-disabled={orderBlocked || undefined}
              aria-describedby={orderBlocked ? "order-hint" : undefined}
              onClick={() => !orderBlocked && reorder.start()}
            >
              Atur urutan
            </Button>
          </div>
        )}
        {orderBlocked && !reorder.active && <p id="order-hint" className="text-[13px] text-muted">Pilih Situs atau CV untuk mengatur urutan.</p>}

        <div inert={reorder.active} className="flex flex-col gap-3 aria-disabled:opacity-50" aria-disabled={reorder.active || undefined}>
          <FilterChips label="Lensa tampilan" items={LENS_ITEMS.map((i) => ({ ...i, count: lensCounts[i.id] }))} activeId={lens} onSelect={(id) => setParam("lens", id, "both")} />
          <FilterChips label="Status" items={STATUS_ITEMS.map((i) => ({ ...i, count: statusCounts[i.id] }))} activeId={statusFilter} onSelect={(id) => setParam("status", id, "all")} />
        </div>
        {reorder.active && <p className="text-[13px] text-muted">Filter dinonaktifkan selama mode urut; semua proyek pada lensa ini (termasuk draf) ikut diurutkan.</p>}
        {lens === "cv" && !reorder.active && (
          <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
            <CvDownloadButton />
            <p className="text-[13px] text-muted">Urutan di sini adalah urutan di CV, per bagian.</p>
          </div>
        )}
        {lens === "site" && !reorder.active && <p className="text-[13px] text-muted">Urutan di sini adalah urutan di situs publik.</p>}

        {reorder.active && <ReorderBar reorder={reorder} busy={orderSave.saving} error={orderSave.error} onSave={orderSave.save} onReload={orderSave.onReload} />}

        {items.length === 0 ? (
          <InlineNotice>Belum ada proyek. Mulai dengan Tambah proyek.</InlineNotice>
        ) : (
          <AdminList groups={reorder.active ? orderGroups : shownGroups} reorder={reorder} renderRow={renderRow} emptyText="Tidak ada proyek untuk filter ini." />
        )}
      </div>

      <ConfirmDialog open={toggles.ask !== null} title="Ubah proyek ini?" confirmLabel="Lanjutkan" onCancel={toggles.cancel} onConfirm={toggles.confirm}>
        {toggles.ask?.text}
      </ConfirmDialog>
    </>
  );
}
