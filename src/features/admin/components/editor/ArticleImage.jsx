import { Node } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import { ImageFrame } from "@/components/common/ImageFrame";
import { cn } from "@/lib/utils";
import { resolveUploadUrl } from "../../lib/uploadImage.js";

const UPLOAD_SRC = /^\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;

const FIELD = "bg-bg border-line-strong w-full rounded-lg border px-3 py-1.5 text-[14px] text-ink placeholder:text-dim";

/** Isi node gambar: pratinjau + alt (wajib) + keterangan (opsional) + hapus. */
function ImageView({ node, updateAttributes, deleteNode, selected, extension }) {
  const { src, alt, caption } = node.attrs;
  const { limits } = extension.options;
  const missingAlt = alt.trim() === "";
  return (
    <NodeViewWrapper
      data-article-image=""
      className={cn("article-image bg-card my-4 flex flex-col gap-3 rounded-xl border p-3", selected ? "border-ink" : "border-line")}
    >
      <div contentEditable={false} className="flex flex-col gap-3">
        <ImageFrame src={resolveUploadUrl(src)} alt={alt} label={alt || "Gambar"} zoomOnHover={false} imgClassName="object-contain" className="border-line aspect-[16/9] w-full rounded-lg border" />
        <label className="flex flex-col gap-1 text-[13px] text-soft">
          <span>Teks alternatif (wajib)</span>
          <input
            type="text"
            data-image-alt=""
            value={alt}
            maxLength={limits.alt}
            required
            aria-required="true"
            aria-invalid={missingAlt || undefined}
            placeholder="Jelaskan isi gambar untuk pembaca layar"
            onChange={(e) => updateAttributes({ alt: e.target.value })}
            className={cn(FIELD, missingAlt && "border-ink border-2")}
          />
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-soft">
          <span>Keterangan gambar (opsional)</span>
          <input type="text" value={caption} maxLength={limits.caption} onChange={(e) => updateAttributes({ caption: e.target.value })} className={FIELD} />
        </label>
        <div>
          <button type="button" onClick={deleteNode} className="border-line-strong hover:border-ink rounded-full border px-3 py-1.5 text-[13px] text-ink">
            Hapus gambar
          </button>
        </div>
      </div>
    </NodeViewWrapper>
  );
}

/**
 * Node gambar (atom). `src` hanya `/uploads/<uuid>.webp` (kontrak server); markup lain yang ditempel tidak dikenali.
 * Alt wajib diisi pengguna (A17); keterangan opsional.
 */
export const ArticleImage = Node.create({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addOptions() {
    return { limits: { alt: 200, caption: 200 } };
  },
  addAttributes() {
    return {
      src: { default: "", parseHTML: (el) => (UPLOAD_SRC.test(el.getAttribute("data-src") ?? "") ? el.getAttribute("data-src") : "") },
      alt: { default: "", parseHTML: (el) => el.getAttribute("data-alt") ?? "" },
      caption: { default: "", parseHTML: (el) => el.getAttribute("data-caption") ?? "" },
    };
  },
  // Hanya markup buatan editor ini yang dikenali (salin-tempel antar-editor); <img> asing diabaikan.
  parseHTML() {
    return [{ tag: "figure[data-article-image]", getAttrs: (el) => (UPLOAD_SRC.test(el.getAttribute("data-src") ?? "") ? null : false) }];
  },
  renderHTML({ node }) {
    const { src, alt, caption } = node.attrs;
    return ["figure", { "data-article-image": "", "data-src": src, "data-alt": alt, "data-caption": caption }];
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageView);
  },
});
