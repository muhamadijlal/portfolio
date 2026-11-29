import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/common/Button";
import { FilterChips } from "@/components/common/FilterChips";
import { PlusIcon } from "@/components/common/Icons";
import { TechLogo } from "@/components/common/TechLogo";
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
import { CV_GROUP_LABELS, LENS_ITEMS, PLACEMENT_LABEL, STATUS_ITEMS, parseLens, parseStatus, placementOf, techStackGroups, techStackOrderPayload } from "../lib/listing.js";

/**
 * Daftar tech stack (UX-1 6.3, UX-2 4): lensa Situs/CV/Keduanya (query `?lens=`), filter status, toggle Aktif,
 * reorder aksesibel hanya di lensa Situs atau CV. Baris khusus-CV (show_in_site=false) diberi kerangka putus-putus.
 */
export function TechStackList() {
  const { status, items, meta, error, reload, refresh, replaceItem } = useCollection("techStack");
  const [params, setParams] = useSearchParams();
  const lens = parseLens(params.get("lens"));
  const statusFilter = parseStatus(params.get("status"));
  const cvGroupOrder = meta?.enums.cvGroups ?? [];

  const shownGroups = useMemo(() => techStackGroups(items, lens, cvGroupOrder, statusFilter), [items, lens, cvGroupOrder, statusFilter]);
  const orderGroups = useMemo(() => techStackGroups(items, lens, cvGroupOrder, "all"), [items, lens, cvGroupOrder]);
  const nameOf = (id) => items.find((r) => r.id === id)?.name ?? "Baris";
  const reorder = useReorder({ groups: orderGroups, labelOf: nameOf });
  const orderSave = useOrderSave({
    entity: "techStack",
    reorder,
    refresh,
    buildPayloads: (changed) => changed.map((g) => techStackOrderPayload(lens, g.key, g.ids)),
  });
  const toggles = useRowToggles({ entity: "techStack", replaceItem, nameOf: (r) => r.name });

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
      title="Tech stack"
      description={status === "ready" ? `${items.length} baris. Logo tampil di grid stack situs; baris CV masuk bagian Skill di CV.` : "Logo yang tampil di grid stack situs dan baris Skill di CV."}
    />
  );
  if (status !== "ready") {
    return (
      <>
        {header}
        <LoadState status={status} error={error} what="tech stack" onRetry={reload} />
      </>
    );
  }

  const lensCounts = { site: items.filter((r) => r.showInSite).length, cv: items.filter((r) => r.showInCv).length, both: items.length };
  const statusCounts = { all: items.length, active: items.filter((r) => r.isActive).length, draft: items.filter((r) => !r.isActive).length };
  const orderBlocked = lens === "both";
  const editPath = (row) => `${ADMIN_ROUTES.TECH_STACK}/${row.id}`;

  function renderRow(row) {
    const placement = placementOf(row);
    const subParts = [];
    if (placement === "cv") subParts.push("Tidak tampil di situs");
    if (row.showInCv && row.cvGroup) subParts.push(`Grup CV: ${CV_GROUP_LABELS[row.cvGroup] ?? row.cvGroup}`);
    return {
      label: row.name,
      title: (
        <span className="inline-flex items-center gap-2.5">
          {row.logo && <TechLogo name={row.logo} className="size-4 shrink-0" />}
          <RowTitleLink to={editPath(row)}>{row.name}</RowTitleLink>
        </span>
      ),
      sub: subParts.join(" · ") || null,
      badges: [<Badge key="p">{PLACEMENT_LABEL[placement]}</Badge>, ...(row.isActive ? [] : [<Badge key="d" strong>Draf</Badge>])],
      dashed: placement === "cv",
      dim: !row.isActive,
      toggles: (
        <SwitchToggle
          label={`Aktifkan ${row.name}`}
          checked={row.isActive}
          disabled={toggles.busy[row.id]}
          onChange={(v) => toggles.request(row, { isActive: v }, !v && row.isActive ? "Baris ini akan hilang dari situs dan CV sampai diaktifkan lagi." : undefined)}
        />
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
        <div className="flex flex-wrap gap-2">
          {!reorder.active && (
            <>
              <Button to={`${ADMIN_ROUTES.TECH_STACK}/new`} className="min-h-11">
                <PlusIcon size={14} /> Tambah tech stack
              </Button>
              <Button to={`${ADMIN_ROUTES.TECH_STACK}/new?mode=cv`} variant="outline" className="min-h-11">
                <PlusIcon size={14} /> Tambah baris khusus CV
              </Button>
            </>
          )}
          {!reorder.active && (
            <Button
              variant="outline"
              className="min-h-11"
              aria-disabled={orderBlocked || undefined}
              aria-describedby={orderBlocked ? "order-hint" : undefined}
              onClick={() => !orderBlocked && reorder.start()}
            >
              Atur urutan
            </Button>
          )}
        </div>
        {orderBlocked && <p id="order-hint" className="text-[13px] text-muted">Pilih Situs atau CV untuk mengatur urutan.</p>}

        <div inert={reorder.active} className="flex flex-col gap-3 aria-disabled:opacity-50" aria-disabled={reorder.active || undefined}>
          <FilterChips label="Lensa tampilan" items={LENS_ITEMS.map((i) => ({ ...i, count: lensCounts[i.id] }))} activeId={lens} onSelect={(id) => setParam("lens", id, "both")} />
          <FilterChips label="Status" items={STATUS_ITEMS.map((i) => ({ ...i, count: statusCounts[i.id] }))} activeId={statusFilter} onSelect={(id) => setParam("status", id, "all")} />
        </div>
        {reorder.active && <p className="text-[13px] text-muted">Filter dinonaktifkan selama mode urut; semua baris pada lensa ini (termasuk draf) ikut diurutkan.</p>}
        {lens === "cv" && !reorder.active && (
          <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
            <CvDownloadButton />
            <p className="text-[13px] text-muted">Urutan di sini adalah urutan di CV, per grup.</p>
          </div>
        )}

        {reorder.active && <ReorderBar reorder={reorder} busy={orderSave.saving} error={orderSave.error} onSave={orderSave.save} onReload={orderSave.onReload} />}

        {items.length === 0 ? (
          <InlineNotice>Belum ada tech stack. Mulai dengan Tambah tech stack.</InlineNotice>
        ) : (
          <AdminList
            groups={reorder.active ? orderGroups : shownGroups}
            reorder={reorder}
            renderRow={renderRow}
            emptyText="Tidak ada baris untuk filter ini."
          />
        )}
      </div>

      <ConfirmDialog open={toggles.ask !== null} title="Nonaktifkan baris ini?" confirmLabel="Nonaktifkan" onCancel={toggles.cancel} onConfirm={toggles.confirm}>
        {toggles.ask?.text}
      </ConfirmDialog>
    </>
  );
}
