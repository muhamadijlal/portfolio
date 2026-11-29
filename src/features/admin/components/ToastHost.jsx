import { useEffect, useSyncExternalStore } from "react";
import { CheckIcon, CloseIcon } from "@/components/common/Icons";
import { notifier } from "../services/notifier.js";

const DURATION = 6000;

function ToastItem({ toast }) {
  useEffect(() => {
    const timer = setTimeout(() => notifier.dismiss(toast.id), DURATION);
    return () => clearTimeout(timer);
  }, [toast.id]);

  return (
    <div className="bg-card border-line-strong flex items-center gap-3 rounded-2xl border py-2.5 pr-2 pl-4 text-[14px] text-ink shadow-lg">
      <span className="shrink-0"><CheckIcon size={15} /></span>
      <span>{toast.message}</span>
      {toast.link && (
        <a href={toast.link.href} target="_blank" rel="noreferrer" className="shrink-0 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
          {toast.link.label}
        </a>
      )}
      <button
        type="button"
        aria-label="Tutup pemberitahuan"
        onClick={() => notifier.dismiss(toast.id)}
        className="grid size-9 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <CloseIcon size={14} />
      </button>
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
      <div role="status" aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 left-4 z-40 flex flex-col items-end gap-2 sm:left-auto">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto"><ToastItem toast={t} /></div>
        ))}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        <span key={announcement.id}>{announcement.text}</span>
      </div>
    </>
  );
}
