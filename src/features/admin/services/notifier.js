/**
 * Pemberitahuan admin (store kecil di luar React): toast tampil singkat + pengumuman layar-baca lewat satu
 * live region sopan (UX-2 12). Dibaca oleh ToastHost lewat useSyncExternalStore.
 * Tipe toast: success | info | warning | error (makna selalu lewat ikon + teks, bukan hanya warna).
 */
let state = { toasts: [], announcement: { id: 0, text: "" } };
let nextId = 1;
const listeners = new Set();

function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function push(type, message, link) {
  const id = nextId++;
  set({ toasts: [...state.toasts, { id, type, message, link: link ?? null }].slice(-4) });
  return id;
}

export const notifier = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => state,

  /** @param {string} message @param {{ link?: { href: string, label: string }, type?: "success"|"info"|"warning"|"error" }} [options] */
  toast(message, { link, type = "success" } = {}) {
    return push(type, message, link);
  },
  success: (message, options) => push("success", message, options?.link),
  info: (message, options) => push("info", message, options?.link),
  warning: (message, options) => push("warning", message, options?.link),
  error: (message, options) => push("error", message, options?.link),
  dismiss(id) {
    set({ toasts: state.toasts.filter((t) => t.id !== id) });
  },
  /** Pengumuman untuk pembaca layar tanpa tampilan visual (mis. "Peran 2 pindah ke posisi 1 dari 3"). */
  announce(text) {
    set({ announcement: { id: nextId++, text } });
  },
};
