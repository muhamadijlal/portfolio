import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Button } from "@/components/common/Button";
import { CloseIcon, MenuIcon } from "@/components/common/Icons";
import { ADMIN_ROUTES } from "../constants.js";
import { Dialog } from "./Dialog";
import { SessionDialog } from "./SessionDialog";
import { SidebarNav } from "./SidebarNav";
import { ToastHost } from "./ToastHost";

/**
 * Kerangka admin (UX-2 3): sidebar tetap di >= lg, drawer di layar kecil. Terpisah dari AppShell publik
 * (tanpa Navbar/Footer situs). Setelah pindah rute fokus dipindah ke h1 halaman (UX-1 9).
 */
export function AdminLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const firstRender = useRef(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mainRef.current?.querySelector("[data-admin-h1]")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const close = () => mq.matches && setDrawerOpen(false);
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  return (
    <div className="min-h-dvh bg-bg text-ink lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-bg"
      >
        Lewati ke konten
      </a>

      <aside className="bg-card border-line sticky top-0 hidden h-dvh border-r lg:block">
        <SidebarNav />
      </aside>

      <div className="min-w-0">
        <div className="bg-bg border-line sticky top-0 z-30 flex items-center justify-between border-b px-4 py-2 lg:hidden">
          <button
            type="button"
            aria-label="Buka menu"
            aria-expanded={drawerOpen}
            aria-controls="admin-drawer"
            onClick={() => setDrawerOpen(true)}
            className="grid size-11 place-items-center rounded-full border border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <MenuIcon />
          </button>
          <Link to={ADMIN_ROUTES.ROOT} className="text-[15px] font-medium">Admin</Link>
          <Button href="/" target="_blank" rel="noreferrer" variant="outline" size="sm" className="min-h-11">Lihat situs</Button>
        </div>

        <main id="admin-main" ref={mainRef} tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-8 focus:outline-none lg:px-8 lg:py-10">
          <Outlet />
        </main>
      </div>

      <Dialog open={drawerOpen} onClose={() => setDrawerOpen(false)} variant="drawer" labelledBy="admin-drawer-title">
        <div id="admin-drawer" className="relative h-full">
          <h2 id="admin-drawer-title" className="sr-only">Menu admin</h2>
          <button
            type="button"
            aria-label="Tutup menu"
            data-autofocus
            onClick={() => setDrawerOpen(false)}
            className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <CloseIcon />
          </button>
          <SidebarNav />
        </div>
      </Dialog>

      <SessionDialog />
      <ToastHost />
    </div>
  );
}
