import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { AppShell } from "@/components/layout/AppShell";
import HomePage from "@/pages/HomePage";
import ProjectsPage from "@/pages/ProjectsPage";
import BlogPage from "@/pages/BlogPage";
import ProjectDetailPage from "@/pages/ProjectDetailPage";
import BlogDetailPage from "@/pages/BlogDetailPage";
import NotFoundPage from "@/pages/NotFoundPage";

// Admin dimuat terpisah agar bundle situs publik tidak membesar.
const AdminApp = lazy(() => import("@/pages/admin/AdminApp"));

export const router = createBrowserRouter([
  {
    path: `${ROUTES.ADMIN}/*`,
    element: (
      <Suspense fallback={<div className="min-h-dvh bg-bg" aria-busy="true" />}>
        <AdminApp />
      </Suspense>
    ),
  },
  {
    element: <AppShell />,
    children: [
      { path: ROUTES.HOME, element: <HomePage /> },
      { path: ROUTES.PROJECTS, element: <ProjectsPage /> },
      { path: ROUTES.PROJECT_DETAIL, element: <ProjectDetailPage /> },
      { path: ROUTES.BLOG, element: <BlogPage /> },
      { path: ROUTES.BLOG_DETAIL, element: <BlogDetailPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
