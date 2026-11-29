import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { ArrowUpRightIcon } from "@/components/common/Icons";
import { Button } from "@/components/common/Button";
import { cn } from "@/lib/utils";
import { ADMIN_ROUTES, NAV_GROUPS } from "../constants.js";
import { ConfirmDialog } from "./ConfirmDialog";
import { useLogout } from "../hooks/useLogout";

const PASSWORD_ITEM = { to: ADMIN_ROUTES.PASSWORD, label: "Ganti password", match: (p) => p === ADMIN_ROUTES.PASSWORD };

function NavLinkItem({ item, pathname, nested = false }) {
  const active = item.match(pathname);
  return (
    <Link
      to={item.to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center rounded-xl px-3 text-[14px] transition-colors lg:min-h-9",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        nested && "ml-3",
        active ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink",
      )}
    >
      {item.label}
    </Link>
  );
}

/** Isi sidebar: dipakai di sidebar desktop dan drawer mobile. Target sentuh minimal 44px di layar kecil. */
export function SidebarNav() {
  const { pathname } = useLocation();
  const { start, confirming, confirm, cancel, busy, error } = useLogout();

  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-4">
      <p className="px-3 pt-1 text-[15px] font-medium tracking-[-0.02em]">Admin</p>

      <nav aria-label="Admin" className="flex flex-col gap-5">
        {NAV_GROUPS.map((group, i) => (
          <div key={group.label ?? i} className="flex flex-col gap-0.5">
            {group.label && <p className="px-3 pb-1 text-[11px] tracking-[0.08em] text-muted uppercase">{group.label}</p>}
            {group.items.map((item) => (
              <div key={item.to} className="flex flex-col gap-0.5">
                {item.children ? (
                  <>
                    <p className="px-3 py-1 text-[14px] text-soft">{item.label}</p>
                    {item.children.map((child) => (
                      <NavLinkItem key={child.to} item={child} pathname={pathname} nested />
                    ))}
                  </>
                ) : (
                  <NavLinkItem item={item} pathname={pathname} />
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
          className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-[14px] text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:min-h-9"
        >
          Lihat situs <ArrowUpRightIcon size={14} />
          <span className="sr-only">(tab baru)</span>
        </a>
        <div className="px-3 py-2"><ThemeToggle /></div>
        <NavLinkItem item={PASSWORD_ITEM} pathname={pathname} />
        <Button
          variant="outline"
          size="sm"
          className="mx-3 mt-2 min-h-11 lg:min-h-0"
          aria-busy={busy || undefined}
          disabled={busy}
          onClick={start}
        >
          {busy ? "Keluar..." : "Keluar"}
        </Button>
        {error && <p role="alert" className="px-3 pt-1 text-[13px] text-ink">Error: {error}</p>}
      </div>

      <ConfirmDialog
        open={confirming}
        title="Buang perubahan dan keluar?"
        confirmLabel="Buang dan keluar"
        cancelLabel="Tetap di halaman"
        onCancel={cancel}
        onConfirm={confirm}
      >
        Ada perubahan yang belum disimpan. Bila keluar sekarang, perubahan itu hilang.
      </ConfirmDialog>
    </div>
  );
}
