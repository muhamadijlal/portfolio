import { Button } from "@/components/common/Button";
import { cn } from "@/lib/utils";

/** Pesan gagal-muat dengan tombol Retry. Tanpa data cadangan: API mati = pesan ini, bukan layar kosong. */
export function ErrorState({ onRetry, message = "Gagal memuat bagian ini. Coba lagi.", className }) {
  return (
    <div role="alert" className={cn("flex flex-col items-start gap-4 border border-dashed border-line-strong p-6 text-sm text-muted", className)}>
      <p>{message}</p>
      {onRetry && (
        <Button size="sm" variant="outline" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  );
}

/** Data memang kosong (bukan error). */
export function EmptyState({ children = "Belum ada isi.", className }) {
  return <p className={cn("border border-dashed border-line p-6 text-sm text-muted", className)}>{children}</p>;
}

/**
 * Memilih tampilan untuk satu sumber data: error -> ErrorState, memuat -> null (hindari kedip),
 * kosong -> EmptyState, selain itu children.
 * @param {{ isLoading: boolean, error: unknown, isEmpty: boolean, onRetry: () => void, emptyText?: string, className?: string, children: import("react").ReactNode }} props
 */
export function DataState({ isLoading, error, isEmpty, onRetry, emptyText, className, children }) {
  if (error) return <ErrorState onRetry={onRetry} className={className} />;
  if (isLoading) return null;
  if (isEmpty) return <EmptyState className={className}>{emptyText}</EmptyState>;
  return children;
}
