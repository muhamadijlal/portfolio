import { useState } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  crimson: "from-[#e9d6c8] via-[#c8452f] to-[#3a1410]",
  cobalt: "from-[#d6e0f5] via-[#2f55c8] to-[#0f1c46]",
  sage: "from-[#e6ede0] via-[#6f8f5f] to-[#1f2e1b]",
  coral: "from-[#f6e3d6] via-[#e2724c] to-[#5a2416]",
  sand: "from-[#f1ebe1] via-[#bfa98a] to-[#3d3226]",
  slate: "from-[#e4e6ea] via-[#8a929e] to-[#1d2229]",
  mono: "from-[#3a3a3a] via-[#1d1d1d] to-[#0b0b0b]",
};

/**
 * Menampilkan gambar dari `src`. Bila file belum ada (atau gagal dimuat),
 * tampil placeholder gradient berlabel — jadi cukup taruh file di /public/images.
 */
export function ImageFrame({ src, alt = "", tone = "slate", label, className, imgClassName, zoomOnHover = true }) {
  const [hasError, setHasError] = useState(false);
  const showImage = src && !hasError;
  const zoom = zoomOnHover && "transition-transform duration-[1200ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04]";

  return (
    <div className={cn("relative overflow-hidden bg-card", className)}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          className={cn("absolute inset-0 size-full object-cover", zoom, imgClassName)}
        />
      ) : (
        <div className={cn("absolute inset-0 grid place-items-center bg-linear-150", TONES[tone], zoom)}>
          {label && (
            <span className="rounded-full bg-bg/70 px-3 py-1.5 font-mono text-[10px] tracking-wide text-ink backdrop-blur">
              [ {label} ]
            </span>
          )}
        </div>
      )}
    </div>
  );
}
