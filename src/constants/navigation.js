import { ROUTES } from "@/constants/routes";

/**
 * Menu utama.
 * - `to`      : tujuan saat diklik.
 * - `section` : id section di Home — menu aktif saat section ini sedang terlihat (scroll spy).
 * - `match`   : awalan URL — menu aktif saat berada di halaman ini (mis. /projects/slug).
 */
export const MAIN_NAV = [
  { label: "Beranda", to: ROUTES.HOME },
  { label: "Tentang", to: `${ROUTES.HOME}#about`, section: "about" },
  { label: "Proyek", to: ROUTES.PROJECTS, section: "projects", match: ROUTES.PROJECTS },
  { label: "Blog", to: ROUTES.BLOG, section: "blog", match: ROUTES.BLOG },
];

/** Id section di Home yang dipantau scroll spy. */
export const SPY_SECTIONS = MAIN_NAV.map((item) => item.section).filter(Boolean);

export const FOOTER_NAV = [
  {
    title: "Navigasi",
    links: [
      { label: "Beranda", to: ROUTES.HOME },
      { label: "Tentang", to: `${ROUTES.HOME}#about` },
      { label: "Pengalaman", to: `${ROUTES.HOME}#journey` },
      { label: "Cara kerja saya", to: `${ROUTES.HOME}#how-i-work` },
    ],
  },
  {
    title: "Karya",
    links: [
      { label: "Semua proyek", to: ROUTES.PROJECTS },
      { label: "Blog", to: ROUTES.BLOG },
            ],
  },
];
