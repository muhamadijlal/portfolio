import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CloseIcon } from "@/components/common/Icons";
import { AdminNavbar } from "./AdminNavbar";
import { Dialog } from "./Dialog";
import { SessionDialog } from "./SessionDialog";
import { SidebarNav } from "./SidebarNav";
import { ToastHost } from "./ToastHost";

const COLLAPSE_KEY = "admin.sidebar.collapsed";

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Kerangka admin (UX-2 3): sidebar tetap di >= lg (bisa dilipat jadi mode ikon, preferensi disimpan di browser), drawer di layar kecil. Terpisah dari AppShell publik
 * (tanpa Navbar/Footer situs). Setelah pindah rute fokus dipindah ke h1 halaman (UX-1 9).
 */
export function AdminLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const firstRender = useRef(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  function setCollapsedPersist(next) {
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
    } catch {
      /* penyimpanan diblokir: preferensi hanya berlaku di sesi ini */
    }
  }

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
    <div
      data-admin
      style={{ "--sidebar-w": collapsed ? "68px" : "248px" }}
      className="min-h-dvh bg-bg text-ink lg:grid lg:grid-cols-[var(--sidebar-w)_minmax(0,1fr)] lg:transition-[grid-template-columns] lg:duration-200"
    >
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-bg"
      >
        Lewati ke konten
      </a>

      <aside id="admin-sidebar" className="bg-card border-line sticky top-0 hidden h-dvh min-w-0 overflow-hidden border-r lg:block">
        <SidebarNav collapsed={collapsed} onToggleCollapse={() => setCollapsedPersist(!collapsed)} onExpand={() => setCollapsedPersist(false)} />
      </aside>

      <div className="min-w-0">
        <AdminNavbar drawerOpen={drawerOpen} onOpenMenu={() => setDrawerOpen(true)} />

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
