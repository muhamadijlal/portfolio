import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const VARIANTS = {
  light: "bg-ink text-bg hover:bg-soft",
  /** Tombol utama admin (aksen). */
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  outline: "border border-line-strong text-ink hover:border-ink",
  ghost: "text-ink hover:text-soft",
};

const SIZES = {
  md: "px-5 py-2.5 text-sm",
  sm: "px-4 py-2 text-[13px]",
  /** Khusus admin: target sentuh 44px di bawah `sm`, ringkas (±34px) mulai `sm`. */
  adm: "min-h-11 px-5 py-2.5 text-sm sm:min-h-[34px] sm:px-4 sm:py-1.5 sm:text-[13px]",
};

/** Dinonaktifkan atau sibuk: kontras turun, tanpa hover. Tombol publik tidak pernah memakai ini. */
const INACTIVE =
  "disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-dim " +
  "aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:bg-transparent aria-disabled:text-dim " +
  "aria-busy:cursor-progress";

/** Tombol pil (size "md" | "sm" | "adm"; `disabled`, `aria-disabled`, `aria-busy` diberi gaya): <Link> untuk rute internal, <a> untuk URL/mailto/#, <button> bila tanpa tujuan. */
export function Button({ to, href, variant = "light", size = "md", className, children, ...rest }) {
  const classes = cn(
    "group inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-300",
    SIZES[size],
    VARIANTS[variant],
    INACTIVE,
    className,
  );
  if (to) return <Link to={to} className={classes} {...rest}>{children}</Link>;
  if (href) {
    const external = href.startsWith("http");
    return (
      <a href={href} className={classes} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return <button type="button" className={classes} {...rest}>{children}</button>;
}
