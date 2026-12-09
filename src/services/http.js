import { API_ORIGIN } from "@/lib/assetUrl";

/** Kegagalan permintaan ke API publik. `status` 0 = jaringan/server tak terjangkau. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

/**
 * GET ke API publik; mengembalikan `data` dari amplop `{ success, data }`.
 * Melempar HttpError bila gagal (termasuk 404). Sengaja terpisah dari klien admin agar bundle publik tidak menarik kode admin.
 * @param {string} path - mis. "/api/projects"
 */
export async function getJson(path) {
  let res;
  try {
    res = await fetch(`${API_ORIGIN}${path}`, { headers: { Accept: "application/json" } });
  } catch {
    throw new HttpError(0, "Kesalahan jaringan");
  }
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* badan kosong atau bukan JSON */
  }
  if (!res.ok || !json || json.success !== true) {
    throw new HttpError(res.status, json?.error?.message ?? `Permintaan gagal (${res.status})`);
  }
  return json.data;
}

/** Seperti getJson, tetapi 404 menjadi `null` (slug tidak ada atau draf). */
export async function getJsonOrNull(path) {
  try {
    return await getJson(path);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return null;
    throw error;
  }
}
