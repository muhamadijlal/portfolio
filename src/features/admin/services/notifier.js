/**
 * Pemberitahuan admin (store kecil di luar React): toast tampil singkat + pengumuman layar-baca lewat satu
 * live region sopan (UX-2 12). Dibaca oleh ToastHost lewat useSyncExternalStore.
 */
let state = { toasts: [], announcement: { id: 0, text: "" } };
let nextId = 1;
const listeners = new Set();

function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export const notifier = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => state,

  /** @param {string} message @param {{ link?: { href: string, label: string } }} [options] */
  toast(message, { link } = {}) {
    const id = nextId++;
    set({ toasts: [...state.toasts, { id, message, link: link ?? null }].slice(-3) });
    return id;
  },
  dismiss(id) {
    set({ toasts: state.toasts.filter((t) => t.id !== id) });
  },
  /** Pengumuman untuk pembaca layar tanpa tampilan visual (mis. "Peran 2 pindah ke posisi 1 dari 3"). */
  announce(text) {
    set({ announcement: { id: nextId++, text } });
  },
};
