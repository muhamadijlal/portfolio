import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const VARIANTS = {
  light: "bg-ink text-bg hover:bg-soft",
  outline: "border border-line-strong text-ink hover:border-ink",
  ghost: "text-ink hover:text-soft",
};

/** Tombol pil: <Link> untuk rute internal, <a> untuk URL/mailto/#, <button> bila tanpa tujuan. */
export function Button({ to, href, variant = "light", className, children, ...rest }) {
  const classes = cn(
    "group inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-300",
    VARIANTS[variant],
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
