import { useId, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { ChevronRightIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { LogoutControl } from "./LogoutControl";
import { ADMIN_ROUTES, NAV_GROUPS } from "../constants.js";
import {
  BlogIcon,
  CvIcon,
  DashboardIcon,
  ExternalIcon,
  JourneyIcon,
  KeyIcon,
  MediaIcon,
  PrinciplesIcon,
  ProjectsIcon,
  SidebarToggleIcon,
  SiteSettingsIcon,
  TechStackIcon,
} from "./NavIcons";

const ICONS = {
  dashboard: DashboardIcon,
  projects: ProjectsIcon,
  blog: BlogIcon,
  techStack: TechStackIcon,
  journey: JourneyIcon,
  principles: PrinciplesIcon,
  site: SiteSettingsIcon,
  media: MediaIcon,
  cv: CvIcon,
  password: KeyIcon,
};

const PASSWORD_ITEM = { to: ADMIN_ROUTES.PASSWORD, label: "Ganti password", icon: "password", match: (p) => p === ADMIN_ROUTES.PASSWORD };

const ROW =
  "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-[14px] whitespace-nowrap transition-colors lg:min-h-9 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** Item utama: ikon + label. Saat sidebar dilipat hanya ikon (label tetap ada untuk pembaca layar dan tooltip). */
function NavLinkItem({ item, pathname, collapsed }) {
  const active = item.match(pathname);
  const Icon = ICONS[item.icon];
  return (
    <Link
      to={item.to}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(ROW, collapsed && "justify-center px-0", active ? "bg-accent/15 font-medium text-ink" : "text-muted hover:bg-raised hover:text-ink")}
    >
      {Icon && <span className={cn("shrink-0", active && "text-accent")}><Icon /></span>}
      <span className={cn(collapsed && "sr-only")}>{item.label}</span>
    </Link>
  );
}

/** Anak menu yang bisa dilipat: hanya teks, tanpa ikon. */
function NavChildLink({ item, pathname }) {
  const active = item.match(pathname);
  return (
    <Link
      to={item.to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center rounded-md px-3 text-[13.5px] transition-colors lg:min-h-8",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        active ? "bg-accent/10 font-medium text-accent" : "text-muted hover:bg-raised hover:text-ink",
      )}
    >
      {item.label}
    </Link>
  );
}

/**
 * Item dengan anak: tombol buka/tutup (aria-expanded). Saat sidebar dilipat, klik membentangkan sidebar
 * lebih dulu lalu membuka submenu. Terbuka otomatis bila salah satu anak sedang aktif.
 */
function NavGroupItem({ item, pathname, collapsed, onExpand }) {
  const panelId = useId();
  const active = item.match(pathname);
  const Icon = ICONS[item.icon];
  const [userOpen, setUserOpen] = useState(null);
  const open = !collapsed && (userOpen ?? active);

  function toggle() {
    if (collapsed) {
      onExpand?.();
      setUserOpen(true);
    } else {
      setUserOpen(!open);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        title={collapsed ? item.label : undefined}
        onClick={toggle}
        className={cn(ROW, collapsed && "justify-center px-0", active && collapsed ? "bg-accent/15 text-ink" : active ? "text-ink" : "text-muted hover:bg-raised hover:text-ink")}
      >
        {Icon && <span className={cn("shrink-0", active && "text-accent")}><Icon /></span>}
        <span className={cn("flex-1 text-left", collapsed && "sr-only")}>{item.label}</span>
        {!collapsed && (
          <span className={cn("shrink-0 text-dim transition-transform duration-200", open && "rotate-90")}><ChevronRightIcon size={15} /></span>
        )}
      </button>
      <div
        id={panelId}
        inert={!open}
        className={cn("grid transition-[grid-template-rows] duration-200", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
      >
        <ul className="border-line ml-[21px] flex min-h-0 flex-col gap-0.5 overflow-hidden border-l pl-2">
          {item.children.map((child) => (
            <li key={child.to}><NavChildLink item={child} pathname={pathname} /></li>
          ))}
        </ul>
      </div>
    </>
  );
}

/**
 * Isi sidebar: dipakai di sidebar desktop (bisa dilipat: `collapsed` + `onToggleCollapse`) dan drawer mobile
 * (selalu terbentang). Target sentuh minimal 44px di layar kecil.
 */
export function SidebarNav({ collapsed = false, onToggleCollapse, onExpand }) {
  const { pathname } = useLocation();

  return (
    <div className={cn("flex h-full flex-col gap-5 overflow-x-hidden overflow-y-auto", collapsed ? "p-2.5" : "p-4")}>
      <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-between pl-1")}>
        {!collapsed && (
          <p className="flex items-center gap-2.5 text-[15px] font-medium tracking-[-0.02em]">
            <span aria-hidden="true" className="bg-accent text-on-accent grid size-7 place-items-center rounded-md text-[13px] font-semibold">H</span>
            Admin
          </p>
        )}
        {onToggleCollapse && (
          <button
            type="button"
            aria-label={collapsed ? "Bentangkan sidebar" : "Ciutkan sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Bentangkan sidebar" : "Ciutkan sidebar"}
            onClick={onToggleCollapse}
            className="text-muted hover:bg-raised hover:text-ink grid size-9 shrink-0 place-items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <SidebarToggleIcon />
          </button>
        )}
      </div>

      <nav aria-label="Admin" className={cn("flex flex-col", collapsed ? "gap-3" : "gap-5")}>
        {NAV_GROUPS.map((group, i) => (
          <div key={group.label ?? i} className="flex flex-col gap-0.5">
            {group.label && !collapsed && <p className="px-3 pb-1 text-[11px] tracking-[0.08em] text-muted uppercase">{group.label}</p>}
            {group.label && collapsed && <div aria-hidden="true" className="border-line mx-2 mb-1.5 border-t" />}
            {group.items.map((item) => (
              <div key={item.to} className="flex flex-col gap-0.5">
                {item.children ? (
                  <NavGroupItem item={item} pathname={pathname} collapsed={collapsed} onExpand={onExpand} />
                ) : (
                  <NavLinkItem item={item} pathname={pathname} collapsed={collapsed} />
                )}
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="border-line mt-auto flex flex-col gap-1 border-t pt-4">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          title={collapsed ? "Lihat situs" : undefined}
          className={cn(ROW, "text-muted hover:bg-raised hover:text-ink", collapsed && "justify-center px-0")}
        >
          <span className="shrink-0"><ExternalIcon /></span>
          <span className={cn(collapsed && "sr-only")}>Lihat situs</span>
          <span className="sr-only">(tab baru)</span>
        </a>
        <div className={cn(collapsed ? "flex justify-center py-2" : "px-3 py-2")}>
          <ThemeToggle className={cn(collapsed && "flex-col")} />
        </div>
        <NavLinkItem item={PASSWORD_ITEM} pathname={pathname} collapsed={collapsed} />
        {/* Light mode: Keluar pindah ke navbar (AdminNavbar). */}
        <div className="light:hidden"><LogoutControl collapsed={collapsed} /></div>
      </div>
    </div>
  );
}
