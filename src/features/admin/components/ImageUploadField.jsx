import { useId, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { ImageFrame } from "@/components/common/ImageFrame";
import { cn } from "@/lib/utils";
import { InlineNotice } from "./InlineNotice";
import { checkImageFile, IMAGE_ACCEPT, IMAGE_HINT, resolveUploadUrl, uploadErrorMessage } from "../lib/uploadImage.js";
import { uploadImage } from "../services/uploadService.js";

/**
 * Kontrol unggah gambar (UX-2 8.1), terkontrol: `value` = path `/uploads/<uuid>.webp` (atau null),
 * `onChange(url)` dipanggil setelah unggah sukses. Mengunggah bukan menyimpan; nilai ikut Simpan form pemanggil.
 * Tanpa tombol hapus (potret wajib; slot opsional ditambahkan pemanggil bila perlu).
 *
 * @param {{
 *   name: string,            id tombol = `field-${name}` (untuk fokus error)
 *   label: string,
 *   value?: string|null,
 *   onChange: (url: string) => void,
 *   alt?: string,            alt pratinjau (default ""; pemanggil mengisi sesuai field alt-nya)
 *   error?: string,          error dari server (422 pada field ini)
 *   hint?: string,
 *   disabled?: boolean,
 *   tone?: string,           tone placeholder ImageFrame
 *   previewClassName?: string,
 *   onUploadingChange?: (uploading: boolean) => void,
 * }} props
 */
export function ImageUploadField({ name, label, value, onChange, alt = "", error, hint, disabled, tone = "mono", previewClassName = "aspect-[4/5] w-44", onUploadingChange }) {
  const uid = useId();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [fileName, setFileName] = useState(null);
  const describedBy = `${uid}-hint`;
  const shownError = localError ?? error;

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // pilih berkas yang sama lagi tetap memicu change
    if (!file || uploading) return;

    const problem = checkImageFile(file);
    if (problem) {
      setLocalError(problem);
      return;
    }
    setLocalError(null);
    setFileName(file.name);
    setUploading(true);
    onUploadingChange?.(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      setLocalError(uploadErrorMessage(err));
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div className="flex flex-col gap-3" aria-busy={uploading || undefined}>
      <span className="text-[14px] font-medium">{label}</span>
      <div className="flex flex-wrap items-end gap-5">
        <ImageFrame src={resolveUploadUrl(value)} alt={alt} tone={tone} label={value ? undefined : "Belum ada gambar"} zoomOnHover={false} className={cn("border-line rounded-xl border", previewClassName)} />
        <div className="flex flex-col items-start gap-2">
          <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} tabIndex={-1} aria-hidden="true" className="sr-only" onChange={handleFile} disabled={disabled || uploading} />
          <Button
            id={`field-${name}`}
            variant="outline"
            size="sm"
            className="min-h-11"
            aria-describedby={describedBy}
            aria-invalid={shownError ? true : undefined}
            aria-busy={uploading || undefined}
            disabled={disabled || uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? "Mengunggah..." : value ? "Ganti gambar" : "Pilih gambar"}
          </Button>
          <p id={describedBy} className="text-[13px] text-muted">{hint ?? IMAGE_HINT}</p>
          {fileName && <p className="text-[13px] text-muted">Nama: {fileName}</p>}
        </div>
      </div>
      {shownError && <InlineNotice role="alert" tone="error">{shownError}</InlineNotice>}
    </div>
  );
}
