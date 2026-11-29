import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/common/Button";
import { FilterChips } from "@/components/common/FilterChips";
import { PlusIcon } from "@/components/common/Icons";
import { formatDate } from "@/lib/formatDate";
import { AdminList } from "./AdminList";
import { AdminPageHeader } from "./AdminPageHeader";
import { Badge } from "./Badge";
import { ConfirmDialog } from "./ConfirmDialog";
import { InlineNotice } from "./InlineNotice";
import { LoadState } from "./LoadState";
import { RowEditLink, RowError, RowTitleLink } from "./RowParts";
import { SwitchToggle } from "./SwitchToggle";
import { useBlogCategories } from "../hooks/useBlogCategories.js";
import { useCollection } from "../hooks/useCollection.js";
import { useListAnnounce } from "../hooks/useListAnnounce.js";
import { useRowToggles } from "../hooks/useRowToggles.js";
import { ADMIN_ROUTES } from "../constants.js";
import { STATUS_ITEMS, matchStatus, parseStatus } from "../lib/listing.js";

/** Daftar tulisan (server mengurutkan terbaru dulu): filter `?categoryId=N` dan `?status=`, toggle Aktif (dengan konfirmasi). */
export function BlogPostList() {
  const { status, items, error, reload, replaceItem } = useCollection("blogPosts");
  const cats = useBlogCategories();
  const [params, setParams] = useSearchParams();
  const rawCat = Number(params.get("categoryId"));
  const categoryId = Number.isInteger(rawCat) && rawCat > 0 ? rawCat : null;
  const statusFilter = parseStatus(params.get("status"));

  const toggles = useRowToggles({ entity: "blogPosts", replaceItem, nameOf: (r) => r.title });
  const shown = useMemo(
    () => items.filter((r) => matchStatus(r, statusFilter) && (categoryId === null || r.categoryId === categoryId)),
    [items, statusFilter, categoryId],
  );
  useListAnnounce(shown.length, status === "ready");

  const setParam = (key, value) =>
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (value === "all") next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });

  const header = <AdminPageHeader title="Tulisan" description={status === "ready" ? `${items.length} tulisan, terbaru dulu.` : "Artikel blog."} />;
  if (status !== "ready") {
    return (
      <>
        {header}
        <LoadState status={status} error={error} what="tulisan" onRetry={reload} />
      </>
    );
  }

  const statusCounts = { all: items.length, active: items.filter((r) => r.isActive).length, draft: items.filter((r) => !r.isActive).length };
  const catItems = [
    { id: "all", label: "Semua kategori", count: items.length },
    ...cats.categories.map((c) => ({ id: String(c.id), label: c.name, count: items.filter((r) => r.categoryId === c.id).length })),
  ];
  const editPath = (row) => `${ADMIN_ROUTES.BLOG}/${row.id}`;

  function renderRow(row) {
    const published = row.publishedAt ? `Diterbitkan ${formatDate(row.publishedAt.slice(0, 10))}` : "Belum pernah diterbitkan";
    const confirmText = row.isActive
      ? "Tulisan ini akan ditarik dari situs publik. Tanggal terbit tetap tercatat."
      : row.publishedAt
        ? "Tulisan ini akan tampil di situs publik dan slug dikunci lagi."
        : "Tulisan ini akan tampil di situs publik, slug dikunci, dan tanggal terbit dicatat otomatis.";
    return {
      label: row.title,
      title: <RowTitleLink to={editPath(row)}>{row.title}</RowTitleLink>,
      sub: `${row.category?.name ?? "-"} - ${published}`,
      meta: `${row.readingMinutes} menit`,
      badges: row.isActive ? [<Badge key="a">Aktif</Badge>] : [<Badge key="d" strong>Draf</Badge>],
      dim: !row.isActive,
      toggles: (
        <SwitchToggle
          label={`${row.isActive ? "Tarik" : "Terbitkan"} ${row.title}`}
          checked={row.isActive}
          disabled={toggles.busy[row.id]}
          onChange={(v) => toggles.request(row, { isActive: v }, confirmText)}
        />
      ),
      edit: <RowEditLink to={editPath(row)} />,
      error: <RowError message={toggles.errors[row.id]} fixTo={editPath(row)} />,
    };
  }

  return (
    <>
      {header}
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          <Button to={`${ADMIN_ROUTES.BLOG}/new`} className="min-h-11"><PlusIcon size={14} /> Tulis artikel</Button>
          <Button to={ADMIN_ROUTES.BLOG_CATEGORIES} variant="outline" className="min-h-11">Kelola kategori</Button>
        </div>
        <div className="flex flex-col gap-3">
          <FilterChips label="Kategori" items={catItems} activeId={categoryId === null ? "all" : String(categoryId)} onSelect={(id) => setParam("categoryId", id)} />
          <FilterChips label="Status" items={STATUS_ITEMS.map((i) => ({ ...i, count: statusCounts[i.id] }))} activeId={statusFilter} onSelect={(id) => setParam("status", id)} />
        </div>
        {items.length === 0 ? (
          <InlineNotice>Belum ada tulisan. Mulai dengan Tulis artikel.</InlineNotice>
        ) : (
          <AdminList groups={[{ key: "all", title: null, rows: shown }]} renderRow={renderRow} emptyText="Tidak ada tulisan untuk filter ini." />
        )}
      </div>
      <ConfirmDialog open={toggles.ask !== null} title="Ubah status tulisan?" confirmLabel={toggles.ask?.patch.isActive ? "Terbitkan" : "Tarik dari situs"} onCancel={toggles.cancel} onConfirm={toggles.confirm}>
        {toggles.ask?.text}
      </ConfirmDialog>
    </>
  );
}
