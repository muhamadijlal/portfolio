import { Button } from "@/components/common/Button";
import { useCvDownload } from "@/hooks/useCvDownload";
import { cvUrl, fetchCv } from "@/services/cvService";

const fetchPublicCv = () => fetchCv({ variant: "public" });

/** Pesan untuk pengunjung per jenis kegagalan (kontrak CV: 409/429/503/504/500, 0 = jaringan). */
function messageFor(error) {
  switch (error?.status) {
    case 429:
      return `Terlalu banyak permintaan. Silakan coba lagi${error.retryAfter ? ` dalam ${error.retryAfter} detik` : " beberapa menit lagi"}.`;
    case 503:
      return "Layanan CV sedang sibuk. Silakan coba lagi dalam beberapa detik.";
    case 409:
      return "CV saya belum tersedia. Silakan cek lagi nanti.";
    case 0:
      return "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.";
    default:
      return "CV belum bisa disiapkan saat ini. Silakan coba lagi sebentar lagi.";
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
        {loading ? "Menyiapkan CV…" : "Unduh CV ↓"}
      </Button>
      <p role={status === "error" ? "alert" : "status"} className="min-h-5 text-sm text-muted">
        {loading && "Menyiapkan CV Anda… ini bisa memakan waktu beberapa detik."}
        {status === "error" && messageFor(error)}
      </p>
    </div>
  );
}
