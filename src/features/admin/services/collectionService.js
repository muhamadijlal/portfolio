import { api } from "./apiClient.js";

/**
 * Koleksi berurutan (tech stack, journey, prinsip, tautan sosial). Kontrak: ../portfolio-api/docs/api.md
 * bagian "Admin: CRUD konten situs" dan "Urut-ulang & toggle (BE-5)". Semua mengembalikan `data` atau melempar ApiError.
 */
export const ENTITY_PATH = {
  projects: "/api/admin/projects",
  blogPosts: "/api/admin/blog-posts",
  techStack: "/api/admin/tech-stack",
  journey: "/api/admin/journey",
  principles: "/api/admin/principles",
  socialLinks: "/api/admin/social-links",
};

export const listItems = (entity) => api.get(ENTITY_PATH[entity]);
export const getItem = (entity, id) => api.get(`${ENTITY_PATH[entity]}/${id}`);
/** POST = buat (201). PUT = penggantian penuh: kirim seluruh isi form. */
export const createItem = (entity, body) => api.post(ENTITY_PATH[entity], body);
export const updateItem = (entity, id, body) => api.put(`${ENTITY_PATH[entity]}/${id}`, body);
export const deleteItem = (entity, id) => api.delete(`${ENTITY_PATH[entity]}/${id}`);
/** Toggle ringan (PATCH parsial): hanya field toggle, mis. { isActive: true }. Mengembalikan DTO lengkap. */
export const toggleItem = (entity, id, patch) => api.patch(`${ENTITY_PATH[entity]}/${id}`, patch);
/**
 * Urut-ulang batch (satu transaksi). `body` = { ids } atau { lens, ids } (+ cvGroup untuk tech stack lensa CV).
 * Himpunan id harus sama persis dengan baris pada lensa/kelompok (aktif + draf), bila kurang -> 409.
 */
export const saveOrder = (entity, body) => api.put(`${ENTITY_PATH[entity]}/order`, body);
