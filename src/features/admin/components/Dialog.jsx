import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Dialog modal memakai <dialog> bawaan (fokus terjebak, aria-modal, fokus kembali ke pemicu saat tutup).
 * Elemen dengan `data-autofocus` menerima fokus awal. `dismissible=false`: Esc dan klik latar tidak menutup
 * (dialog "Sesi berakhir"). Konten hanya dirender saat `open`.
 */
export function Dialog({ open, onClose, dismissible = true, labelledBy, describedBy, role = "dialog", variant = "center", className, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!open || !el) return undefined;
    if (!el.open) el.showModal();
    el.querySelector("[data-autofocus]")?.focus();
    return () => {
      if (el.open) el.close();
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      role={role}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose?.();
      }}
      onMouseDown={(e) => {
        if (dismissible && e.target === ref.current) onClose?.();
      }}
      className={cn(
        "bg-card text-ink border-line-strong backdrop:bg-black/60 backdrop:backdrop-blur-[2px] backdrop:animate-fade-quick border p-0",
        variant === "center" && "animate-pop m-auto w-[min(92vw,28rem)] rounded-md shadow-2xl",
        variant === "drawer" && "animate-slide-in-left m-0 h-dvh max-h-dvh w-[min(86vw,20rem)] max-w-none rounded-none border-y-0 border-l-0",
        className,
      )}
    >
      {children}
    </dialog>
  );
}
