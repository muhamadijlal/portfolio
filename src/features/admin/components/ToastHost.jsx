import { useEffect, useState, useSyncExternalStore } from "react";
import { AlertIcon, CheckCircleIcon, CloseIcon, InfoIcon, XCircleIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";
import { notifier } from "../services/notifier.js";

const DURATION = { success: 5000, info: 5000, warning: 7000, error: 9000 };
const EXIT_MS = 200;

const TONES = {
  success: { Icon: CheckCircleIcon, accent: "border-l-success", text: "text-success", bar: "bg-success" },
  info: { Icon: InfoIcon, accent: "border-l-info", text: "text-info", bar: "bg-info" },
  warning: { Icon: AlertIcon, accent: "border-l-warning", text: "text-warning", bar: "bg-warning" },
  error: { Icon: XCircleIcon, accent: "border-l-danger", text: "text-danger", bar: "bg-danger" },
};

function ToastItem({ toast }) {
  const tone = TONES[toast.type] ?? TONES.success;
  const duration = DURATION[toast.type] ?? DURATION.success;
  const [closing, setClosing] = useState(false);

  // Timer tutup otomatis, lalu jeda singkat untuk animasi keluar (timeout, bukan animationend: gerak bisa dimatikan).
  useEffect(() => {
    const timer = setTimeout(() => setClosing(true), duration);
    return () => clearTimeout(timer);
  }, [duration]);
  useEffect(() => {
    if (!closing) return undefined;
    const timer = setTimeout(() => notifier.dismiss(toast.id), EXIT_MS);
    return () => clearTimeout(timer);
  }, [closing, toast.id]);

  return (
    <div
      role={toast.type === "error" ? "alert" : undefined}
      className={cn(
        "bg-card border-line-strong relative flex items-center gap-3 overflow-hidden rounded-md border border-l-4 py-2.5 pr-2 pl-3.5 text-[14px] text-ink shadow-lg",
        tone.accent,
        closing ? "animate-toast-out" : "animate-toast-in",
      )}
    >
      <span className={cn("shrink-0", tone.text)}><tone.Icon size={18} /></span>
      <span className="min-w-0">{toast.message}</span>
      {toast.link && (
        <a href={toast.link.href} target="_blank" rel="noreferrer" className="shrink-0 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
          {toast.link.label}
        </a>
      )}
      <button
        type="button"
        aria-label="Tutup pemberitahuan"
        onClick={() => setClosing(true)}
        className="grid size-9 shrink-0 place-items-center rounded-md text-muted hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <CloseIcon size={14} />
      </button>
      <span
        aria-hidden="true"
        style={{ animationDuration: `${duration}ms` }}
        className={cn("animate-shrink absolute inset-x-0 bottom-0 h-0.5 origin-left opacity-60", tone.bar)}
      />
    </div>
  );
}

/**
 * Toast + live region sopan (satu untuk seluruh admin). Region selalu terpasang agar pengumuman terbaca;
 * pengumuman tanpa tampilan (`notifier.announce`) ada di elemen sr-only.
 */
export function ToastHost() {
  const { toasts, announcement } = useSyncExternalStore(notifier.subscribe, notifier.getSnapshot);
  return (
    <>
      <div role="status" aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 left-4 z-[60] flex flex-col items-end gap-2 sm:left-auto sm:w-[26rem]">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto w-full">
            <ToastItem toast={t} />
          </div>
        ))}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        <span key={announcement.id}>{announcement.text}</span>
      </div>
    </>
  );
}
