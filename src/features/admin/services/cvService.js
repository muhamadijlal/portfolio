import { api } from "./apiClient.js";
import { fetchCv } from "@/services/cvService";

/** Kontrak: ../portfolio-api/docs/api.md bagian "Admin: pengaturan CV (BE-8)". `no-store`; `phone` hanya ada di endpoint ini. */

export const getCvSettings = () => api.get("/api/admin/cv-settings");

/** PATCH parsial: kirim hanya field yang berubah. `null` mengosongkan; `cvLanguages: []` mengosongkan daftar. */
export const updateCvSettings = (patch) => api.patch("/api/admin/cv-settings", patch);

/**
 * Unduh CV sebagai blob (`variant` "public" | "full"). Saat 401 (hanya varian full): pulihkan sesi lewat klien API
 * (refresh senyap atau dialog "Sesi berakhir"), lalu ulangi satu kali. Bila masuk ulang ditinggalkan, ApiError SESSION_ENDED dilempar.
 */
export async function downloadCv(variant) {
  try {
    return await fetchCv({ variant });
  } catch (error) {
    if (error?.status !== 401) throw error;
    await api.get("/api/auth/me");
    return fetchCv({ variant });
  }
}
