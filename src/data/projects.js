/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} slug         - juga nama file gambar: /images/projects/<slug>.jpg
 * @property {string} title
 * @property {string} category
 * @property {"webapp"|"dashboard"|"mobile"|"personal"} type
 * @property {string} year
 * @property {string} summary
 * @property {string[]} stack
 * @property {boolean} isFeatured
 * @property {"crimson"|"cobalt"|"sage"|"coral"|"sand"|"slate"} tone  - warna placeholder
 * @property {"sm"|"lg"} size      - ukuran kartu di grid "Selected Work"
 */

// TODO: pastikan proyek kantor boleh ditampilkan publik; isi tahun yang benar.
/** @type {Project[]} */
export const projects = [
  { id: "p1", slug: "travoypark", title: "TravoyPark", category: "Web App · Digital parking", type: "webapp", year: "[Year]", summary: "Digital parking system — entry/exit transactions, rates, and reports.", stack: ["React", "Node.js", "REST API"], isFeatured: true, tone: "crimson", size: "sm" },
  { id: "p2", slug: "tmii-dashboard", title: "TMII Dashboard", category: "Dashboard · Monitoring", type: "dashboard", year: "[Year]", summary: "Real-time visitor monitoring from turnstile data.", stack: ["React", "Chart", "API"], isFeatured: true, tone: "cobalt", size: "lg" },
  { id: "p3", slug: "kartu-dinas", title: "Kartu Dinas", category: "Web App · Registration", type: "webapp", year: "[Year]", summary: "Service card registration and vehicle whitelisting with a verification flow.", stack: ["React", "Express", "PostgreSQL"], isFeatured: true, tone: "slate", size: "lg" },
  { id: "p4", slug: "mobile-reader-parkir", title: "Mobile Reader Parkir", category: "Web view · Handheld", type: "mobile", year: "[Year]", summary: "A web view on handheld devices for transactions during heavy queues.", stack: ["React", "Web view"], isFeatured: true, tone: "sage", size: "sm" },
  { id: "p5", slug: "travoyhub-travoy-rest", title: "TravoyHub & Travoy Rest", category: "Web App · Tenant management", type: "webapp", year: "[Year]", summary: "Rest area tenant management: revenue reports and partnership schemes.", stack: ["React", "Node.js"], isFeatured: true, tone: "coral", size: "sm" },
  { id: "p6", slug: "nodejs-starter-pack", title: "Node.js Starter Pack", category: "Personal · Open source", type: "personal", year: "2026", summary: "A Node.js + Express starter project with best-practice rules per folder.", stack: ["Node.js", "Express"], isFeatured: true, tone: "sand", size: "lg" },
  { id: "p7", slug: "portfolio", title: "This portfolio", category: "Personal · Website", type: "personal", year: "2026", summary: "A portfolio website built with React and Tailwind CSS.", stack: ["React", "Tailwind CSS"], isFeatured: false, tone: "slate", size: "sm" },
];

export const projectTypes = [
  { id: "all", label: "All" },
  { id: "webapp", label: "Web App" },
  { id: "dashboard", label: "Dashboard" },
  { id: "mobile", label: "Web view" },
  { id: "personal", label: "Personal" },
];
