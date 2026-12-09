import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MAIN_NAV, SPY_SECTIONS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useScrolled } from "@/hooks/useScrolled";
import { useActiveSection } from "@/hooks/useActiveSection";
import { Button } from "@/components/common/Button";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { CloseIcon, MenuIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { settings } = useSiteSettings();
  const isScrolled = useScrolled();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isHome = location.pathname === ROUTES.HOME;
  const activeSection = useActiveSection(SPY_SECTIONS, isHome);

  useEffect(() => setIsOpen(false), [location.pathname, location.hash]);

  /** Di Home: ikuti section yang terlihat (Home aktif saat di hero). Di halaman lain: ikuti URL. */
  const isActive = (item) => {
    if (isHome) return item.section ? item.section === activeSection : activeSection === null;
    return Boolean(item.match) && location.pathname.startsWith(item.match);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-500",
        isScrolled || isOpen ? "border-b border-line bg-bg/80 backdrop-blur-lg" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] animate-fade items-center justify-between px-5 md:px-10">
        <Link to={ROUTES.HOME} className="text-lg font-semibold tracking-[-0.03em]">
          {settings?.BRAND}
          {settings && <sup className="text-[10px]">®</sup>}
        </Link>

        <nav aria-label="Menu utama" className="hidden items-center gap-7 text-[13px] md:flex">
          {MAIN_NAV.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.label}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn("py-1 transition-colors duration-300 hover:text-ink", active ? "text-ink" : "text-muted")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden md:flex" />
          {settings?.EMAIL && (
            <Button href={`mailto:${settings.EMAIL}`} className="px-4 py-2 text-[13px]">
              Kontak
              <span className="size-1.5 animate-pulse-dot rounded-full bg-live" />
            </Button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="grid size-10 place-items-center rounded-full border border-line-strong md:hidden"
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {isOpen && (
        <nav aria-label="Menu seluler" className="flex animate-fade-up flex-col gap-1 border-t border-line px-5 pt-4 pb-8 md:hidden">
          {MAIN_NAV.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              aria-current={isActive(item) ? "page" : undefined}
              className={cn("py-2 text-3xl font-medium tracking-[-0.04em]", isActive(item) ? "text-ink" : "text-dim")}
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle className="mt-4 self-start" />
        </nav>
      )}
    </header>
  );
}
