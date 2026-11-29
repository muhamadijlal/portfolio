import { ApiError } from "./ApiError.js";
import { sessionStore } from "./session.js";

const RAW_BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:4000" : "");
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

async function send(path, { method, body }) {
  const headers = { Accept: "application/json" };
  // FormData: biarkan browser menulis Content-Type multipart beserta boundary-nya.
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  // Header CSRF (docs/auth.md): wajib pada request yang mengubah data.
  if (MUTATING.has(method)) headers["X-Requested-With"] = "XMLHttpRequest";

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.");
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    /* badan kosong atau bukan JSON */
  }
  if (res.ok) return json?.data ?? null;

  const err = json?.error;
  const retryAfter = Number(res.headers.get("Retry-After"));
  throw new ApiError(res.status, err?.code ?? "HTTP_ERROR", err?.message ?? `Permintaan gagal (${res.status}).`, {
    details: err?.details ?? null,
    retryAfter: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
  });
}

// Satu refresh pada satu waktu: refresh token berotasi, jadi permintaan paralel harus berbagi hasilnya.
let refreshing = null;
function refreshOnce() {
  refreshing ??= send("/api/auth/refresh", { method: "POST" }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/**
 * Request ke API. Mengembalikan `data` dari respons sukses, atau melempar ApiError.
 * Saat 401: refresh sekali lalu ulang satu kali; bila refresh ditolak, sesi dianggap berakhir dan request
 * menunggu masuk ulang lewat dialog (UX-1 5.2/5.3), lalu diulang satu kali.
 *
 * @param {string} path mis. "/api/auth/me"
 * @param {{ method?: string, body?: unknown, auth?: boolean, interactive?: boolean }} [options]
 *  auth=false: endpoint auth (login/refresh/logout), tanpa refresh otomatis.
 *  interactive=false: bila sesi tidak bisa dipulihkan, lempar 401 (tanpa dialog); dipakai saat cek sesi awal.
 */
export async function request(path, { method = "GET", body, auth = true, interactive = true } = {}) {
  try {
    return await send(path, { method, body });
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || !auth) throw error;

    try {
      await refreshOnce();
    } catch (refreshError) {
      if (!(refreshError instanceof ApiError) || refreshError.status !== 401) throw refreshError;
      if (!interactive) throw error;
      await sessionStore.waitForReauth(); // ditolak (SESSION_ENDED) bila pengguna memilih keluar
    }
    return send(path, { method, body }); // satu percobaan ulang saja
  }
}

export const api = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) => request(path, { ...options, method: "POST", body }),
  put: (path, body, options) => request(path, { ...options, method: "PUT", body }),
  patch: (path, body, options) => request(path, { ...options, method: "PATCH", body }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
};
