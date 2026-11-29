import { useId } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { pad2 } from "../lib/listing.js";

const REORDER_BUTTON =
  "grid size-11 sm:size-9 shrink-0 place-items-center rounded-full border border-line-strong text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:text-dim aria-disabled:hover:border-line";

/**
 * Daftar baris kartu satu pola untuk semua koleksi (UX-2 4.1). `renderRow(row, { position, count })` mengembalikan:
 * { label, title, sub, meta, badges[], toggles, edit, number, dashed, dim, error, below }.
 * Dalam mode urut (`reorder.active`) kolom toggle/ubah diganti nomor posisi + tombol Naik/Turun (aksesibel;
 * tombol di tepi `aria-disabled`, bukan hilang). Tiap kelompok = satu <ul>, judul kelompok = h2.
 */
export function AdminList({ groups, reorder, renderRow, emptyText = "Belum ada data." }) {
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  if (total === 0) return <p className="text-[15px] text-soft">{emptyText}</p>;

  return (
    <div className="flex flex-col gap-8">
      {groups.map((group) => (
        <ListGroup key={group.key} group={group} reorder={reorder} renderRow={renderRow} />
      ))}
    </div>
  );
}

function ListGroup({ group, reorder, renderRow }) {
  const headingId = useId();
  const reordering = Boolean(reorder?.active);
  const rows = reordering ? reorder.orderedRows(group) : group.rows;
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby={group.title ? headingId : undefined} className="flex flex-col gap-3">
      {group.title && (
        <h2 id={headingId} className="text-[13px] font-medium tracking-[0.04em] text-muted uppercase">
          {group.title} <span className="font-mono text-[11px] text-dim">{rows.length}</span>
        </h2>
      )}
      <ul className="flex flex-col gap-3">
        {rows.map((row, i) => {
          const spec = renderRow(row, { position: i + 1, count: rows.length });
          const moved = reordering && reorder.lastMoved === row.id;
          return (
            <li key={row.id} className={cn("bg-card rounded-2xl border p-4", spec.dashed ? "border-dashed border-line" : "border-line", moved && "border-ink")}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <span className="w-7 shrink-0 font-mono text-[12px] text-dim" aria-hidden={reordering ? undefined : "true"}>
                  {spec.number ?? pad2(i + 1)}
                </span>
                <div className="min-w-0 flex-1 basis-52">
                  <div className={cn("text-[15px] font-medium", spec.dim && "text-soft")}>{spec.title}</div>
                  {spec.sub && <div className="mt-0.5 text-[13px] text-muted">{spec.sub}</div>}
                </div>
                {spec.meta && <div className="font-mono text-[12px] text-muted">{spec.meta}</div>}
                {spec.badges?.length > 0 && <div className="flex flex-wrap gap-2">{spec.badges}</div>}
                {reordering ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      id={`reorder-up-${row.id}`}
                      aria-label={`Naik: ${spec.label}, posisi ${i + 1} dari ${rows.length}`}
                      aria-disabled={i === 0 || undefined}
                      onClick={() => reorder.move(group.key, row.id, -1)}
                      className={REORDER_BUTTON}
                    >
                      <ChevronUpIcon />
                    </button>
                    <button
                      type="button"
                      id={`reorder-down-${row.id}`}
                      aria-label={`Turun: ${spec.label}, posisi ${i + 1} dari ${rows.length}`}
                      aria-disabled={i === rows.length - 1 || undefined}
                      onClick={() => reorder.move(group.key, row.id, 1)}
                      className={REORDER_BUTTON}
                    >
                      <ChevronDownIcon />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-4">
                    {spec.toggles}
                    {spec.edit}
                  </div>
                )}
              </div>
              {spec.error}
              {spec.below}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
