import { TECH_LOGOS } from "@/constants/techLogos";
import { cn } from "@/lib/utils";

/**
 * Logo teknologi: abu-abu saat diam, berubah ke warna brand asli saat parent `.group` di-hover.
 * Semua logo memakai viewBox 24×24 sehingga ukurannya sama rata.
 */
export function TechLogo({ name, className }) {
  const logo = TECH_LOGOS[name];
  if (!logo) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={logo.title}
      style={{ "--brand": logo.color }}
      className={cn(
        "fill-soft transition-[fill,transform] duration-500 ease-out group-hover:scale-110 group-hover:fill-(--brand)",
        className,
      )}
    >
      <path d={logo.path} />
    </svg>
  );
}
