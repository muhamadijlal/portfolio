const RAW_BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:4000" : "");
export const API_ORIGIN = RAW_BASE.replace(/\/+$/, "");

/** Path unggahan server (`/uploads/<uuid>.webp`) -> URL absolut dari base API. Path/URL lain dibiarkan. */
export function resolveAssetUrl(src) {
  if (!src) return src;
  return src.startsWith("/uploads/") ? `${API_ORIGIN}${src}` : src;
}
