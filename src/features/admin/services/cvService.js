import { api } from "./apiClient.js";

/** Kontrak: ../portfolio-api/docs/api.md bagian "Admin: pengaturan CV (BE-8)". `no-store`; `phone` hanya ada di endpoint ini. */

export const getCvSettings = () => api.get("/api/admin/cv-settings");

/** PATCH parsial: kirim hanya field yang berubah. `null` mengosongkan; `cvLanguages: []` mengosongkan daftar. */
export const updateCvSettings = (patch) => api.patch("/api/admin/cv-settings", patch);
