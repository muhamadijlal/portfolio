export const ROUTES = {
  HOME: "/",
  PROJECTS: "/projects",
  PROJECT_DETAIL: "/projects/:slug",
  BLOG: "/blog",
  BLOG_DETAIL: "/blog/:slug",
  ADMIN: "/admin",
};

/** Bangun URL detail dari slug. */
export const toProject = (slug) => `${ROUTES.PROJECTS}/${slug}`;
export const toPost = (slug) => `${ROUTES.BLOG}/${slug}`;
