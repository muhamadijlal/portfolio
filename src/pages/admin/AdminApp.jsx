import { Route, Routes } from "react-router-dom";
import { AdminLayout, AdminNotFound, ComingSoon, GuestOnly, PLACEHOLDER_PAGES, RequireAdmin } from "@/features/admin";
import LoginPage from "./LoginPage";
import DashboardPage from "./DashboardPage";
import ChangePasswordPage from "./ChangePasswordPage";
import SitePage from "./SitePage";
import TechStackPage from "./TechStackPage";
import TechStackFormPage from "./TechStackFormPage";
import JourneyPage from "./JourneyPage";
import JourneyFormPage from "./JourneyFormPage";
import PrinciplesPage from "./PrinciplesPage";
import BlogCategoriesPage from "./BlogCategoriesPage";
import BlogPage from "./BlogPage";
import BlogPostFormPage from "./BlogPostFormPage";
import CvPage from "./CvPage";
import MediaPage from "./MediaPage";
import ProjectsPage from "./ProjectsPage";
import ProjectFormPage from "./ProjectFormPage";

/**
 * Seluruh /admin/* (di-lazy-load dari router). Hanya menyusun rute: login di luar layout admin, sisanya di
 * belakang guard + AdminLayout. Tidak ada halaman Users.
 */
export default function AdminApp() {
  return (
    <>
      <meta name="robots" content="noindex, nofollow" />
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="login" element={<LoginPage />} />
        </Route>
        <Route element={<RequireAdmin />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="account/password" element={<ChangePasswordPage />} />
            <Route path="site" element={<SitePage />} />
            <Route path="tech-stack" element={<TechStackPage />} />
            <Route path="tech-stack/new" element={<TechStackFormPage />} />
            <Route path="tech-stack/:id" element={<TechStackFormPage />} />
            <Route path="journey" element={<JourneyPage />} />
            <Route path="journey/new" element={<JourneyFormPage />} />
            <Route path="journey/:id" element={<JourneyFormPage />} />
            <Route path="principles" element={<PrinciplesPage />} />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog/new" element={<BlogPostFormPage />} />
            <Route path="blog/categories" element={<BlogCategoriesPage />} />
            <Route path="blog/:id" element={<BlogPostFormPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/new" element={<ProjectFormPage />} />
            <Route path="projects/:id" element={<ProjectFormPage />} />
            <Route path="cv" element={<CvPage />} />
            {PLACEHOLDER_PAGES.map((p) => (
              <Route key={p.path} path={p.path} element={<ComingSoon title={p.title} />} />
            ))}
            <Route path="*" element={<AdminNotFound />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
