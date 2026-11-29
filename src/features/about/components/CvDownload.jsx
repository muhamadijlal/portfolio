import { Button } from "@/components/common/Button";
import { useCvDownload } from "@/hooks/useCvDownload";
import { cvUrl, fetchCv } from "@/services/cvService";

const fetchPublicCv = () => fetchCv({ variant: "public" });

/** Pesan untuk pengunjung per jenis kegagalan (kontrak CV: 409/429/503/504/500, 0 = jaringan). */
function messageFor(error) {
  switch (error?.status) {
    case 429:
      return `Too many requests. Please try again${error.retryAfter ? ` in ${error.retryAfter} seconds` : " in a few minutes"}.`;
    case 503:
      return "The CV service is busy right now. Please try again in a few seconds.";
    case 409:
      return "My CV isn't available yet. Please check back soon.";
    case 0:
      return "Couldn't reach the server. Please check your connection and try again.";
    default:
      return "Couldn't prepare the CV right now. Please try again in a moment.";
  }
}

/**
 * Tombol "Download CV". Tautan biasa ke GET /api/cv (tetap berfungsi tanpa JS / klik tengah), tetapi klik biasa
 * memakai fetch -> blob agar kegagalan atau waktu tunggu server (render PDF bisa beberapa detik) terlihat.
 * Nama berkas ditentukan header server.
 */
export function CvDownload() {
  const { status, error, start } = useCvDownload(fetchPublicCv);
  const loading = status === "loading";

  return (
    <div className="reveal flex flex-col items-start gap-3 self-start">
      <Button
        href={cvUrl("public")}
        variant="outline"
        aria-busy={loading || undefined}
        onClick={(event) => {
          // Biarkan Ctrl/Cmd/Shift-klik dan klik tengah membuka tautan seperti biasa.
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
          event.preventDefault();
          start();
        }}
      >
        {loading ? "Preparing CV…" : "Download CV ↓"}
      </Button>
      <p role={status === "error" ? "alert" : "status"} className="min-h-5 text-sm text-muted">
        {loading && "Preparing your CV… this may take a few seconds."}
        {status === "error" && messageFor(error)}
      </p>
    </div>
  );
}
