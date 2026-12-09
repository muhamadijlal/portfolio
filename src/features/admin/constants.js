/** Path route admin (bahasa Inggris, label UI bahasa Indonesia; lihat docs/design/admin-panel.md bagian 3). */
export const ADMIN_ROUTES = {
  ROOT: "/admin",
  LOGIN: "/admin/login",
  PASSWORD: "/admin/account/password",
  PROJECTS: "/admin/projects",
  BLOG: "/admin/blog",
  BLOG_CATEGORIES: "/admin/blog/categories",
  TECH_STACK: "/admin/tech-stack",
  JOURNEY: "/admin/journey",
  PRINCIPLES: "/admin/principles",
  SITE: "/admin/site",
  MEDIA: "/admin/media",
  CV: "/admin/cv",
};

/**
 * Navigasi sidebar. `match` menentukan item aktif (aria-current) dari pathname.
 * Urutan dan kelompok tetap sesuai UX-1 3.1.
 */
export const NAV_GROUPS = [
  {
    label: null,
    items: [{ to: ADMIN_ROUTES.ROOT, label: "Dashboard", icon: "dashboard", match: (p) => p === ADMIN_ROUTES.ROOT }],
  },
  {
    label: "Konten situs",
    items: [
      { to: ADMIN_ROUTES.PROJECTS, label: "Proyek", icon: "projects", match: (p) => p.startsWith(ADMIN_ROUTES.PROJECTS) },
      {
        to: ADMIN_ROUTES.BLOG,
        label: "Blog", icon: "blog",
        match: (p) => p.startsWith(ADMIN_ROUTES.BLOG),
        children: [
          {
            to: ADMIN_ROUTES.BLOG,
            label: "Tulisan",
            match: (p) => p.startsWith(ADMIN_ROUTES.BLOG) && !p.startsWith(ADMIN_ROUTES.BLOG_CATEGORIES),
          },
          { to: ADMIN_ROUTES.BLOG_CATEGORIES, label: "Kategori", match: (p) => p.startsWith(ADMIN_ROUTES.BLOG_CATEGORIES) },
        ],
      },
      { to: ADMIN_ROUTES.TECH_STACK, label: "Tech stack", icon: "techStack", match: (p) => p.startsWith(ADMIN_ROUTES.TECH_STACK) },
      { to: ADMIN_ROUTES.JOURNEY, label: "Perjalanan", icon: "journey", match: (p) => p.startsWith(ADMIN_ROUTES.JOURNEY) },
      { to: ADMIN_ROUTES.PRINCIPLES, label: "Prinsip kerja", icon: "principles", match: (p) => p.startsWith(ADMIN_ROUTES.PRINCIPLES) },
    ],
  },
  {
    label: "Profil",
    items: [
      { to: ADMIN_ROUTES.SITE, label: "Pengaturan situs", icon: "site", match: (p) => p.startsWith(ADMIN_ROUTES.SITE) },
      { to: ADMIN_ROUTES.MEDIA, label: "Media", icon: "media", match: (p) => p.startsWith(ADMIN_ROUTES.MEDIA) },
    ],
  },
  {
    label: "CV",
    items: [{ to: ADMIN_ROUTES.CV, label: "Pengaturan CV", icon: "cv", match: (p) => p.startsWith(ADMIN_ROUTES.CV) }],
  },
];

/** Tautan "Lihat di situs" pada toast setelah simpan (halaman publik, tab baru). */
export const VIEW_SITE_LINK = { href: "/", label: "Lihat di situs" };

/** Halaman entitas yang belum dikerjakan (placeholder "segera"): path route -> judul. */
export const PLACEHOLDER_PAGES = [];

/** Batas pengaturan CV (kontrak BE-8; `GET /api/admin/meta` belum mengekspos batas ini). Server tetap sumber kebenaran. */
export const CV_LIMITS = { summary: 1200, location: 120, language: 40, languagesMax: 10 };

/** Pintasan dashboard (UX-1 3.2). */
export const SHORTCUTS = [
  { to: `${ADMIN_ROUTES.PROJECTS}/new`, label: "Tambah proyek" },
  { to: `${ADMIN_ROUTES.BLOG}/new`, label: "Tulis artikel" },
  { to: ADMIN_ROUTES.CV, label: "Buat CV" },
];

/**
 * Path tujuan setelah login: hanya path `/admin/...` yang diterima (UX-1 4.1); selain itu ke Dashboard.
 * @param {string|null|undefined} next
 */
export function safeNext(next) {
  if (typeof next !== "string") return ADMIN_ROUTES.ROOT;
  const ok = /^\/admin(\/[A-Za-z0-9\-_./%]*)?(\?[A-Za-z0-9\-_.=&%]*)?$/.test(next) && !next.includes("//") && !next.includes("..");
  if (!ok || next === ADMIN_ROUTES.LOGIN || next.startsWith(`${ADMIN_ROUTES.LOGIN}?`)) return ADMIN_ROUTES.ROOT;
  return next;
}
