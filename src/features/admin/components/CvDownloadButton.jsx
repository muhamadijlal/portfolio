import { Button } from "@/components/common/Button";
import { useCvDownload } from "@/hooks/useCvDownload";
import { CvDownloadStatus, fetchPublicCv } from "./CvDownloadCards";

/** Tombol "Unduh CV" (varian publik) di header lensa CV pada daftar proyek dan tech stack (UX-1 6.3). */
export function CvDownloadButton({ id = "cv-lens-download" }) {
  const dl = useCvDownload(fetchPublicCv);
  return (
    <div className="flex flex-col items-start gap-2">
      <Button size="sm" variant="outline" className="min-h-11" aria-busy={dl.status === "loading" || undefined} aria-describedby={`${id}-status`} onClick={dl.start}>
        {dl.status === "loading" ? "Membuat CV…" : "Unduh CV"}
      </Button>
      <CvDownloadStatus id={`${id}-status`} state={dl} />
    </div>
  );
}
