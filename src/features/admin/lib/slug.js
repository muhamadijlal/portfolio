/** Saran slug dari nama (huruf kecil, a-z0-9 dipisah satu tanda hubung; aksen dibuang). Server tetap memvalidasi. */
export function slugify(text, max = 60) {
  return (text ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
