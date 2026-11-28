/**
 * Penyimpan tema (light / dark / system) tanpa library.
 * - Pilihan disimpan di localStorage.
 * - Tema yang benar-benar dipakai ditulis ke <html data-theme="light|dark">,
 *   lalu warna di globals.css mengikuti atribut itu.
 * - Skrip kecil di index.html memasang tema lebih awal supaya tidak berkedip saat dimuat.
 */
const STORAGE_KEY = "theme";
export const THEME_OPTIONS = ["light", "dark", "system"];
const META_COLORS = { light: "#f5f4f0", dark: "#0b0b0b" };

const listeners = new Set();
const systemQuery = window.matchMedia("(prefers-color-scheme: light)");

function readPreference() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return THEME_OPTIONS.includes(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

let preference = readPreference();

export function resolveTheme(value) {
  if (value === "system") return systemQuery.matches ? "light" : "dark";
  return value;
}

function applyTheme() {
  const theme = resolveTheme(preference);
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META_COLORS[theme]);
  listeners.forEach((listener) => listener());
}

export function setThemePreference(value) {
  preference = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // localStorage bisa diblokir (mode privat) — tema tetap berlaku untuk sesi ini.
  }
  applyTheme();
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Snapshot berupa string supaya aman dipakai useSyncExternalStore. */
export function getThemeSnapshot() {
  return `${preference}:${resolveTheme(preference)}`;
}

// Ikuti perubahan tema OS saat pilihan = system.
systemQuery.addEventListener("change", () => {
  if (preference === "system") applyTheme();
});

applyTheme();
