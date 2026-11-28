import { ROUTES } from "@/constants/routes";

/**
 * Menu utama.
 * - `to`      : tujuan saat diklik.
 * - `section` : id section di Home — menu aktif saat section ini sedang terlihat (scroll spy).
 * - `match`   : awalan URL — menu aktif saat berada di halaman ini (mis. /projects/slug).
 */
export const MAIN_NAV = [
  { label: "Home", to: ROUTES.HOME },
  { label: "About", to: `${ROUTES.HOME}#about`, section: "about" },
  { label: "Projects", to: ROUTES.PROJECTS, section: "projects", match: ROUTES.PROJECTS },
  { label: "Blog", to: ROUTES.BLOG, section: "blog", match: ROUTES.BLOG },
];

/** Id section di Home yang dipantau scroll spy. */
export const SPY_SECTIONS = MAIN_NAV.map((item) => item.section).filter(Boolean);

export const FOOTER_NAV = [
  {
    title: "Navigation",
    links: [
      { label: "Home", to: ROUTES.HOME },
      { label: "About", to: `${ROUTES.HOME}#about` },
      { label: "Experience", to: `${ROUTES.HOME}#journey` },
      { label: "How I work", to: `${ROUTES.HOME}#how-i-work` },
    ],
  },
  {
    title: "Work",
    links: [
      { label: "All projects", to: ROUTES.PROJECTS },
      { label: "Blog", to: ROUTES.BLOG },
            ],
  },
];
