import { API_ORIGIN } from "@/lib/assetUrl";

/** Nama berkas cadangan bila header Content-Disposition tidak terbaca. Nama asli ditentukan server. */
export const CV_FILENAME = "Muhamad-Haidar-Ijlal-CV.pdf";

/** URL endpoint CV (kontrak: GET /api/cv; `?variant=full` hanya untuk admin login). */
export function cvUrl(variant = "public") {
  return `${API_ORIGIN}/api/cv${variant === "full" ? "?variant=full" : ""}`;
}

/** Kegagalan unduh CV. `status` 0 = jaringan/CORS; `code` dari error standar API; `details` (mis. `fields` pada 409). */
export class CvDownloadError extends Error {
  constructor(status, code, message, { details = null, retryAfter = null } = {}) {
    super(message);
    this.name = "CvDownloadError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

function filenameFrom(disposition) {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition ?? "");
  const name = match?.[1] ? decodeURIComponent(match[1]).replace(/[\\/]/g, "") : "";
  return name || CV_FILENAME;
}

/**
 * Ambil PDF CV sebagai blob. Varian publik tanpa cookie; varian full memakai cookie sesi (hanya dipanggil dari admin).
 * @returns {Promise<{ blob: Blob, filename: string, pages: number|null }>}
 * @throws {CvDownloadError}
 */
export async function fetchCv({ variant = "public" } = {}) {
  let res;
  try {
    res = await fetch(cvUrl(variant), {
      headers: { Accept: "application/pdf" },
      credentials: variant === "full" ? "include" : "omit",
    });
  } catch {
    throw new CvDownloadError(0, "NETWORK_ERROR", "Kesalahan jaringan");
  }

  if (!res.ok) {
    let json = null;
    try {
      json = await res.json();
    } catch {
      /* bukan JSON */
    }
    const retryAfter = Number(res.headers.get("Retry-After"));
    throw new CvDownloadError(res.status, json?.error?.code ?? "HTTP_ERROR", json?.error?.message ?? `Permintaan gagal (${res.status})`, {
      details: json?.error?.details ?? null,
      retryAfter: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
    });
  }

  const blob = await res.blob();
  const pages = Number(res.headers.get("X-CV-Pages"));
  return { blob, filename: filenameFrom(res.headers.get("Content-Disposition")), pages: Number.isFinite(pages) && pages > 0 ? pages : null };
}

/** Simpan blob sebagai berkas unduhan (tautan sementara). */
export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
