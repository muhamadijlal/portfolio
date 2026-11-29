import { PostContent } from "@/features/blog";
import { Button } from "@/components/common/Button";
import { formatDate } from "@/lib/formatDate";
import { BLOCK_NAME, previewSegments } from "../lib/blogPosts.js";

/**
 * Pratinjau artikel (UX-2 7.5): `PostContent` publik dalam wadah 680px, memakai isi editor yang BELUM disimpan.
 * Blok yang belum lolos validasi klien tidak dikirim ke PostContent; diganti kotak putus-putus dengan alasan
 * dan tombol "Perbaiki" (kembali ke tab Edit dan memfokus blok). Menit baca/tanggal terbit = nilai tersimpan.
 */
export function PostPreview({ values, categoryName, saved, ctx, onFix }) {
  const segments = previewSegments(values.content, ctx);
  const published = saved?.publishedAt ? formatDate(saved.publishedAt.slice(0, 10)) : null;
  return (
    <div className="bg-bg border-line flex flex-col gap-8 rounded-2xl border p-5 sm:p-8">
      <header className="mx-auto flex w-full max-w-[680px] flex-col gap-4">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
          <span className="rounded-full border border-line-strong px-2.5 py-1 text-soft">{categoryName || "(kategori)"}</span>
          {published && <span>{published}</span>}
          {saved && <span>{saved.readingMinutes} min read</span>}
        </p>
        <h2 className="text-[clamp(28px,4vw,44px)] leading-[1.08] font-medium tracking-[-0.04em]">{values.title.trim() || "(judul)"}</h2>
        <p className="text-lg leading-8 font-light text-soft">{values.excerpt.trim() || "(ringkasan)"}</p>
        <p className="text-[13px] text-muted">Menit baca dihitung ulang saat disimpan.</p>
      </header>
      {values.content.length === 0 && <p className="mx-auto w-full max-w-[680px] text-[15px] text-soft">Belum ada isi.</p>}
      <div className="mx-auto flex w-full max-w-[680px] flex-col gap-6">
        {segments.map((seg, i) =>
          seg.kind === "valid" ? (
            <PostContent key={i} blocks={seg.blocks} />
          ) : (
            <div key={i} role="group" aria-label={`Blok ${seg.index + 1} belum valid`} className="border-line flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed p-4 text-[14px] text-soft">
              <span>Blok {seg.index + 1} ({BLOCK_NAME[seg.block.type]}) belum valid: {seg.reason}</span>
              <Button variant="outline" size="sm" className="min-h-11" onClick={() => onFix(seg.index)}>Perbaiki</Button>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
