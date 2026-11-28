import { createBrowserRouter } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { AppShell } from "@/components/layout/AppShell";
import HomePage from "@/pages/HomePage";
import ProjectsPage from "@/pages/ProjectsPage";
import BlogPage from "@/pages/BlogPage";
import ProjectDetailPage from "@/pages/ProjectDetailPage";
import BlogDetailPage from "@/pages/BlogDetailPage";
import NotFoundPage from "@/pages/NotFoundPage";

export const router = createBrowserRouter([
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
