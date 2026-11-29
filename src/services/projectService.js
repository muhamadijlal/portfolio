/**
 * @typedef {Object} Project
 * @property {string} id - id DB (string), hanya untuk key
 * @property {string} slug
 * @property {string} title
 * @property {string} category
 * @property {"webapp"|"dashboard"|"integration"|"personal"} type
 * @property {string} year
 * @property {string} summary
 * @property {string[]} stack
 * @property {boolean} isFeatured
 * @property {string} tone
 * @property {"sm"|"lg"} size
 * @property {string | null} image - URL absolut atau null (placeholder)
 * @property {string[]} [gallery] - hanya di detail
 */

import { getJson, getJsonOrNull } from "@/services/http";
import { resolveAssetUrl } from "@/lib/assetUrl";

/** Path unggahan -> URL absolut; bentuk lain tidak berubah. */
function withImages(project) {
  const next = { ...project, image: resolveAssetUrl(project.image) };
  if (project.gallery) next.gallery = project.gallery.map(resolveAssetUrl);
  return next;
}

export async function getProjects() {
  return (await getJson("/api/projects")).map(withImages);
}

export async function getFeaturedProjects() {
  return (await getJson("/api/projects?featured=true")).map(withImages);
}

export async function getProjectTypes() {
  return getJson("/api/projects/types");
}

/** Detail satu proyek + proyek berikutnya (dari API). Null bila slug tidak ada. */
export async function getProjectBySlug(slug) {
  const data = await getJsonOrNull(`/api/projects/${encodeURIComponent(slug)}`);
  if (!data) return null;
  return { project: withImages(data.project), next: data.next ? withImages(data.next) : null };
}
