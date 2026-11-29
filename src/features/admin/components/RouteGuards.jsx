import { Navigate, Outlet, useLocation, useSearchParams } from "react-router-dom";
import { ADMIN_ROUTES, safeNext } from "../constants.js";
import { useSession } from "../hooks/useSession";

/** Kerangka kosong selama sesi dicek, agar halaman login tidak berkedip (UX-1 5.1). */
function AdminSkeleton() {
  return (
    <div className="min-h-dvh bg-bg lg:grid lg:grid-cols-[248px_minmax(0,1fr)]" aria-busy="true">
      <div className="bg-card border-line hidden border-r lg:block" />
      <p role="status" className="p-8 text-[14px] text-muted">Memeriksa sesi...</p>
    </div>
  );
}

/** Melindungi semua rute admin kecuali login. Tanpa sesi: ke login dengan ?next= (kecuali setelah keluar sengaja). */
export function RequireAdmin() {
  const { status, reason } = useSession();
  const location = useLocation();

  if (status === "loading") return <AdminSkeleton />;
  if (status === "anonymous") {
    const withNext = reason !== "logout" && reason !== "password-changed";
    const search = withNext ? `?next=${encodeURIComponent(location.pathname + location.search)}` : "";
    return <Navigate to={`${ADMIN_ROUTES.LOGIN}${search}`} replace />;
  }
  return <Outlet />;
}

/** Halaman login: sesi valid langsung ke tujuan (`next` yang aman, atau Dashboard). */
export function GuestOnly() {
  const { status } = useSession();
  const [params] = useSearchParams();

  if (status === "loading") return <AdminSkeleton />;
  if (status === "authenticated") return <Navigate to={safeNext(params.get("next"))} replace />;
  return <Outlet />;
}
