/**
 * State sesi admin (store kecil di luar React, dibaca lewat useSyncExternalStore di hooks/useSession).
 * Tidak menyimpan token: token ada di cookie httpOnly. Hanya status dan data user dari respons API.
 *
 * status : "loading" (cek sesi awal) | "authenticated" | "anonymous"
 * expired: refresh gagal saat sesi berjalan -> dialog "Sesi berakhir" (UX-1 5.3); request yang gagal menunggu masuk ulang
 * reason : kenapa anonymous ("logout" | "password-changed" | "abandoned"), dipakai guard dan halaman login
 */
import { ApiError } from "./ApiError.js";

let state = { status: "loading", user: null, expired: false, reason: null };
const listeners = new Set();
let waiters = [];
let bypassUnsaved = false;
const unsaved = new Map();

function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export const sessionStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => state,

  setAuthenticated(user) {
    bypassUnsaved = false;
    set({ status: "authenticated", user, expired: false, reason: null });
    waiters.forEach((w) => w.resolve());
    waiters = [];
  },
  setAnonymous(reason = null) {
    set({ status: "anonymous", user: null, expired: false, reason });
  },
  clearReason() {
    if (state.reason) set({ reason: null });
  },

  /** Dipanggil apiClient saat refresh gagal. Mengembalikan promise yang selesai setelah masuk ulang, atau ditolak bila ditinggalkan. */
  waitForReauth() {
    if (state.status !== "authenticated") return Promise.reject(new ApiError(401, "UNAUTHORIZED", "Belum masuk."));
    return new Promise((resolve, reject) => {
      waiters.push({ resolve, reject });
      if (!state.expired) set({ expired: true });
    });
  },
  /** "Keluar ke halaman login" dari dialog sesi berakhir. */
  abandonSession() {
    bypassUnsaved = true;
    const pending = waiters;
    waiters = [];
    pending.forEach((w) => w.reject(new ApiError(401, "SESSION_ENDED", "Sesi berakhir.")));
    set({ status: "anonymous", user: null, expired: false, reason: "abandoned" });
  },
  /** Logout atau ganti password: sesi sengaja diakhiri, perubahan yang belum disimpan dibuang. */
  endSession(reason) {
    bypassUnsaved = true;
    set({ status: "anonymous", user: null, expired: false, reason });
  },

  // Registri perubahan belum disimpan (diisi UnsavedGuard).
  setUnsaved(id, dirty) {
    if (dirty) unsaved.set(id, true);
    else unsaved.delete(id);
  },
  hasUnsaved: () => unsaved.size > 0,
  isLeaveAllowed: () => bypassUnsaved,
};
