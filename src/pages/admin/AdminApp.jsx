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
import MediaPage from "./MediaPage";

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
            <Route path="media" element={<MediaPage />} />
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
