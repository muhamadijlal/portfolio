import { Component, lazy, Suspense, useMemo, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

// Dimuat terpisah (lazy) supaya library 3D tidak memperberat halaman saat pertama dibuka.
const GlassBubble = lazy(() => import("@/components/three/GlassBubble"));
const DotForm = lazy(() => import("@/components/three/DotForm"));

/** Versi CSS sebagai cadangan: saat memuat, saat WebGL tidak tersedia, atau saat pengguna memilih kurangi animasi. */
function OrbFallback({ variant }) {
  if (variant.startsWith("dots-")) {
    return (
      <div className="size-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-ink)_35%,transparent)_1px,transparent_1.5px)] [background-size:10px_10px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_65%)]" />
    );
  }
  return (
    <div className="relative size-full">
      <div className="absolute inset-0 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,#ffffff40,#ffffff05,#9fb8ff50,#ffffff05,#ffb38a50,#ffffff40)]" />
      <div className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#2a2a2a_0%,#0f0f0f_60%,#050505_100%)]" />
    </div>
  );
}

/** Kalau render 3D gagal (mis. WebGL dimatikan), tampilkan cadangan CSS, bukan layar error. */
class OrbErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Ilustrasi 3D dekoratif.
 * - "glass"     : gelembung sabun
 * - "dots-blob" : gumpalan organik dari barisan titik terang
 * - "dots-wave" : pita bergelombang dari barisan titik terang
 * - "dots-terrain" : bidang bergelombang seperti permukaan air / peta kontur (dipakai di footer)
 * @param {{ variant?: "glass" | "dots-blob" | "dots-wave" | "dots-terrain", className?: string }} props
 */
export function Orb({ variant = "glass", className }) {
  // Margin besar: canvas disiapkan sebelum terlihat. Setelah dibuat, canvas TIDAK dibongkar lagi
  // (dulu dibongkar-pasang tiap keluar/masuk layar → berkedip); di luar layar animasinya cukup dijeda.
  const [ref, isInView, hasEntered] = useInView("600px");
  const [isReady, setIsReady] = useState(false);
  const canRender3D = useMemo(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return !reduced && canUseWebGL();
  }, []);

  const fallback = <OrbFallback variant={variant} />;
  const sceneProps = { active: isInView, onReady: () => setIsReady(true) };
  const scene =
    variant === "glass" ? <GlassBubble {...sceneProps} /> : <DotForm shape={variant.replace("dots-", "")} {...sceneProps} />;

  if (!canRender3D) {
    return (
      <div ref={ref} aria-hidden="true" className={cn("relative", className)}>
        {fallback}
      </div>
    );
  }

  return (
    <div ref={ref} aria-hidden="true" className={cn("relative", className)}>
      {hasEntered && (
        <OrbErrorBoundary fallback={fallback}>
          {/* Selama memuat tidak menampilkan apa-apa, lalu canvas muncul pelan (fade-in) — tidak ada pergantian mendadak. */}
          <Suspense fallback={null}>
            <div className={cn("size-full transition-opacity duration-1000", isReady ? "opacity-100" : "opacity-0")}>
              {scene}
            </div>
          </Suspense>
        </OrbErrorBoundary>
      )}
    </div>
  );
}
