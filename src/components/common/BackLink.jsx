import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

/** Tautan kembali kecil di atas halaman detail. */
export function BackLink({ to, children, className }) {
  return (
    <Link to={to} className={cn("group inline-flex items-center gap-2 self-start text-sm text-muted transition-colors hover:text-ink", className)}>
      <span className="rotate-180 transition-transform duration-300 group-hover:-translate-x-1">
        <ArrowRightIcon size={14} />
      </span>
      {children}
    </Link>
  );
}
