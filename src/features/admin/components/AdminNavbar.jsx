import { Link } from "react-router-dom";
import { MenuIcon } from "@/components/common/Icons";
import { ADMIN_ROUTES } from "../constants.js";
import { AdminButton } from "./AdminButton";
import { LogoutControl } from "./LogoutControl";

/**
 * Navbar atas admin (semua ukuran layar): tombol menu (hanya di bawah lg), judul, "Lihat situs".
 * Di light mode tombol Keluar ada di sini (di sidebar disembunyikan); di dark mode Keluar tetap di sidebar.
 */
export function AdminNavbar({ drawerOpen, onOpenMenu }) {
  return (
    <header className="bg-bg/90 border-line sticky top-0 z-30 flex items-center gap-3 border-b px-4 py-2 backdrop-blur lg:px-8">
      <button
        type="button"
        aria-label="Buka menu"
        aria-expanded={drawerOpen}
        aria-controls="admin-drawer"
        onClick={onOpenMenu}
        className="grid size-11 place-items-center rounded-md border border-line-strong text-ink hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:hidden"
      >
        <MenuIcon />
      </button>
      <Link to={ADMIN_ROUTES.ROOT} className="text-[15px] font-medium tracking-[-0.02em]">Admin</Link>

      <div className="ml-auto flex items-center gap-2">
        <AdminButton href="/" target="_blank" rel="noreferrer" variant="outline" className="max-sm:hidden">
          Lihat situs<span className="sr-only"> (tab baru)</span>
        </AdminButton>
        <div className="hidden light:block">
          <LogoutControl variant="bar" />
        </div>
      </div>
    </header>
  );
}
