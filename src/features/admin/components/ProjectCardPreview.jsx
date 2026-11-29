import { ImageFrame } from "@/components/common/ImageFrame";
import { cn } from "@/lib/utils";
import { resolveUploadUrl } from "../lib/uploadImage.js";

/**
 * Pratinjau kartu proyek seperti di halaman publik. `ProjectCard` publik tidak dipakai langsung karena
 * memuat gambar dari `/images/projects/<slug>.jpg`, membungkus dalam <Link> ke situs, dan memakai `reveal-image`
 * (admin tanpa reveal); markup dan kelas disamakan agar tampilan sama tanpa mengubah komponen publik.
 */
export function ProjectCardPreview({ title, category, year, tone, image, slug, wide = false }) {
  return (
    <div className="flex flex-col gap-3" role="group" aria-label="Pratinjau kartu proyek">
      <ImageFrame
        src={resolveUploadUrl(image) ?? (slug ? `/images/projects/${slug}.jpg` : null)}
        alt=""
        tone={tone}
        label={`${slug || "slug"}.jpg`}
        zoomOnHover={false}
        className={cn("w-full", wide ? "aspect-[16/10]" : "aspect-[4/3]")}
      />
      <div className="flex items-start justify-between gap-4">
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-medium tracking-[-0.01em]">{title.trim() || "(judul)"}</span>
          <span className="text-xs text-muted">{category.trim() || "(kategori)"}</span>
        </span>
        <span className="font-mono text-xs text-muted">/{year.trim() || "tahun"}</span>
      </div>
    </div>
  );
}
