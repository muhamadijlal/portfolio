/**
 * @typedef {Object} BlogPost
 * @property {string} id - id DB (string), hanya untuk key
 * @property {string} slug
 * @property {string} title
 * @property {string} excerpt
 * @property {string} category
 * @property {string} publishedAt - ISO 8601
 * @property {number} readingMinutes
 * @property {string} tone
 * @property {string | null} coverImage - URL absolut atau null (placeholder)
 */

import { getJson, getJsonOrNull } from "@/services/http";
import { resolveAssetUrl } from "@/lib/assetUrl";

const withCover = (post) => ({ ...post, coverImage: resolveAssetUrl(post.coverImage) });

export async function getPosts() {
  return (await getJson("/api/blog")).map(withCover);
}

export async function getLatestPosts(limit = 3) {
  return (await getJson(`/api/blog?limit=${limit}`)).map(withCover);
}

/** Detail satu tulisan + tulisan lain untuk dibaca berikutnya. Null bila slug tidak ada. */
export async function getPostBySlug(slug, relatedLimit = 3) {
  const data = await getJsonOrNull(`/api/blog/${encodeURIComponent(slug)}?related=${relatedLimit}`);
  if (!data) return null;
  return { post: withCover(data.post), related: data.related.map(withCover) };
}
