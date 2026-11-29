import { ADMIN_ROUTES } from "../constants.js";

/** Field wajib CV (details.fields pada 409 CV_INCOMPLETE) -> label dan tempat mengisinya. */
export const CV_FIELD_INFO = {
  "header.fullName": { label: "Nama lengkap", hint: "Isi di Pengaturan situs.", to: ADMIN_ROUTES.SITE },
  "header.email": { label: "Email", hint: "Isi di Pengaturan situs.", to: ADMIN_ROUTES.SITE },
  "header.location": { label: "Lokasi di CV", hint: "Isi di seksi Kontak & ringkasan di halaman ini." },
  summary: { label: "Ringkasan CV", hint: "Isi di seksi Kontak & ringkasan di halaman ini." },
  experience: { label: "Pengalaman kerja (minimal satu aktif dan di CV)", hint: "Atur di Perjalanan.", to: ADMIN_ROUTES.JOURNEY },
};

/** Daftar field kosong dari error 409 (hanya field yang dikenal; tanpa nilai data pribadi). */
export function missingFields(error) {
  const fields = error?.details?.fields;
  return Array.isArray(fields) ? fields.filter((f) => f in CV_FIELD_INFO) : [];
}

/** Pesan kegagalan unduh CV untuk admin. 409 ditampilkan sebagai checklist terpisah. */
export function cvErrorMessage(error) {
  const wait = error?.retryAfter ? ` Coba lagi dalam ${error.retryAfter} detik.` : "";
  switch (error?.status) {
    case 0:
      return "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.";
    case 401:
      return "Sesi berakhir. Masuk lagi lalu coba unduh ulang.";
    case 403:
      return "Akun ini tidak boleh mengunduh CV lengkap.";
    case 409:
      return "Data CV belum lengkap.";
    case 429:
      return `Terlalu banyak permintaan.${wait}`;
    case 503:
      return `Server sedang sibuk membuat CV.${wait || " Coba lagi beberapa detik lagi."}`;
    case 504:
      return "Pembuatan CV melewati batas waktu. Coba lagi.";
    default:
      return error?.code === "SESSION_ENDED" ? "Sesi berakhir. Masuk lagi lalu coba unduh ulang." : "CV gagal dibuat. Coba lagi; bila terus gagal, periksa log server.";
  }
}
