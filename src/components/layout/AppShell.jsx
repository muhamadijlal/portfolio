import { Outlet } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useScrollToHash } from "@/hooks/useScrollToHash";

export function AppShell() {
  useScrollToHash();

  return (
    <div id="top" className="min-h-screen overflow-x-clip">
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
}
