import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { PlusIcon } from "@/components/common/Icons";
import { AdminList } from "./AdminList";
import { AdminPageHeader } from "./AdminPageHeader";
import { CategoryEditor } from "./CategoryEditor";
import { InlineNotice } from "./InlineNotice";
import { LoadState } from "./LoadState";
import { UnsavedGuard } from "./UnsavedGuard";
import { listCategories } from "../services/blogCategoryService.js";
import { getAdminMeta } from "../services/siteService.js";
import { toFormErrors } from "../services/errors.js";

const byName = (a, b) => a.name.localeCompare(b.name, "id");

/** Halaman Kategori blog (UX-2 6.5): daftar urut nama, tambah di atas, ubah/hapus inline. Tanpa reorder dan toggle. */
export function BlogCategoriesManager() {
  const [state, setState] = useState({ status: "loading", items: [], meta: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [openIds, setOpenIds] = useState([]);
  const [adding, setAdding] = useState(false);
  const [dirtyMap, setDirtyMap] = useState({});
  const onDirtyChange = useCallback((key, dirty) => setDirtyMap((m) => (m[key] === dirty ? m : { ...m, [key]: dirty })), []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listCategories(), getAdminMeta()])
      .then(([items, meta]) => !cancelled && setState({ status: "ready", items, meta, error: null }))
      .catch((err) => !cancelled && setState({ status: "error", items: [], meta: null, error: toFormErrors(err).general }));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = () => {
    setState({ status: "loading", items: [], meta: null, error: null });
    setAttempt((n) => n + 1);
  };
  const patchItems = (fn) => setState((s) => ({ ...s, items: fn(s.items) }));

  const sorted = useMemo(() => [...state.items].sort(byName), [state.items]);
  const groups = useMemo(() => [{ key: "all", title: null, rows: sorted }], [sorted]);
  const dirty = Object.values(dirtyMap).some(Boolean);

  const header = (
    <AdminPageHeader title="Kategori blog" description="Diurutkan menurut nama. Kategori yang masih dipakai tulisan tidak bisa dihapus." />
  );
  if (state.status !== "ready") {
    return (
      <>
        {header}
        <LoadState status={state.status} error={state.error} what="kategori blog" onRetry={reload} />
      </>
    );
  }

  const limits = state.meta.limits.blogCategory;
  const toggleOpen = (id) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  function renderRow(row) {
    const open = openIds.includes(row.id);
    const panelId = `category-panel-${row.id}`;
    return {
      label: row.name,
      number: "-",
      title: (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => toggleOpen(row.id)}
          className="min-h-11 rounded-sm text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {row.name}
        </button>
      ),
      sub: <span className="font-mono">{row.slug}</span>,
      meta: row.postCount > 0 ? `Dipakai ${row.postCount} tulisan` : "Belum dipakai",
      below: open && (
        <CategoryEditor
          item={row}
          limits={limits}
          panelId={panelId}
          onDirtyChange={onDirtyChange}
          onSaved={(dto) => {
            patchItems((items) => items.map((r) => (r.id === dto.id ? dto : r)));
            toggleOpen(row.id);
          }}
          onDeleted={(id) => {
            patchItems((items) => items.filter((r) => r.id !== id));
            setOpenIds((ids) => ids.filter((x) => x !== id));
          }}
          onClose={() => toggleOpen(row.id)}
        />
      ),
    };
  }

  return (
    <>
      <UnsavedGuard dirty={dirty} />
      {header}
      <div className="flex flex-col gap-5">
        <div>
          <Button className="min-h-11" aria-expanded={adding} onClick={() => setAdding((a) => !a)}><PlusIcon size={14} /> Tambah kategori</Button>
        </div>

        {adding && (
          <section aria-label="Kategori baru" className="bg-card border-line rounded-2xl border p-4">
            <h2 className="text-[15px] font-medium">Kategori baru</h2>
            <CategoryEditor
              item={null}
              limits={limits}
              panelId="category-panel-new"
              onDirtyChange={onDirtyChange}
              onSaved={(dto) => {
                patchItems((items) => [...items, dto]);
                setAdding(false);
              }}
              onClose={() => setAdding(false)}
            />
          </section>
        )}

        {sorted.length === 0 ? (
          <InlineNotice>Belum ada kategori. Mulai dengan Tambah kategori.</InlineNotice>
        ) : (
          <AdminList groups={groups} renderRow={renderRow} />
        )}
      </div>
    </>
  );
}
