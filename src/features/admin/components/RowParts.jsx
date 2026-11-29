import { Link } from "react-router-dom";
import { InlineNotice } from "./InlineNotice";

/** Judul baris = tautan ke form ubah (seluruh baris tidak klik-penuh supaya toggle tidak bertabrakan). */
export function RowTitleLink({ to, children }) {
  return (
    <Link to={to} className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
      {children}
    </Link>
  );
}

/** Tautan "Ubah" tambahan untuk target sentuh; duplikat visual dari judul, jadi tidak ikut urutan Tab/pembaca layar. */
export function RowEditLink({ to }) {
  return (
    <Link to={to} aria-hidden="true" tabIndex={-1} className="border-line-strong hover:border-ink inline-flex min-h-11 sm:min-h-8 items-center rounded-full border px-4 sm:px-3 text-[13px] text-ink">
      Ubah
    </Link>
  );
}

/** Pesan gagal toggle di baris + tautan ke form untuk melengkapi field yang kurang. */
export function RowError({ message, fixTo }) {
  if (!message) return null;
  return (
    <InlineNotice role="alert" tone="error" className="mt-3">
      {message}
      {fixTo && (
        <>
          {" "}
          <Link to={fixTo} className="underline underline-offset-2">Lengkapi di form</Link>
        </>
      )}
    </InlineNotice>
  );
}
