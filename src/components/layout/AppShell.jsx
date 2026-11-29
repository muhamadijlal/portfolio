import { Outlet } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SiteSettingsProvider } from "@/hooks/useSiteSettings";
import { useScrollToHash } from "@/hooks/useScrollToHash";

export function AppShell() {
  useScrollToHash();

  return (
    <SiteSettingsProvider>
      <div id="top" className="min-h-screen overflow-x-clip">
        <Navbar />
        <Outlet />
        <Footer />
      </div>
    </SiteSettingsProvider>
  );
}
