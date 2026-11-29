import { Link } from "react-router-dom";
import { Button } from "@/components/common/Button";
import { LockIcon } from "@/components/common/Icons";
import { SectionLabel } from "@/components/common/SectionLabel";
import { useCvDownload } from "@/hooks/useCvDownload";
import { InlineNotice } from "./InlineNotice";
import { downloadCv } from "../services/cvService.js";
import { CV_FIELD_INFO, cvErrorMessage, missingFields } from "../lib/cvDownload.js";

export const fetchPublicCv = () => downloadCv("public");
const fetchFullCv = () => downloadCv("full");

/** Baris status unduhan (`role="status"` selalu ada di DOM agar pembaca layar mengumumkan perubahannya). */
export function CvDownloadStatus({ state, id }) {
  const { status, error, pages } = state;
  const fields = status === "error" && error?.status === 409 ? missingFields(error) : [];
  return (
    <div id={id} className="flex flex-col gap-3">
      <p role="status" className="min-h-5 text-[13px] text-muted">
        {status === "loading" && "Membuat CV… bisa beberapa detik."}
        {status === "done" && "CV diunduh. Periksa berkas PDF-nya."}
      </p>
      {status === "done" && pages > 2 && (
        <InlineNotice role="alert">CV lebih dari 2 halaman ({pages} halaman). Kurangi butir di daftar proyek atau perjalanan yang tampil di CV.</InlineNotice>
      )}
      {status === "error" && (
        <InlineNotice role="alert" tone="error">
          <p>{cvErrorMessage(error)}</p>
          {fields.length > 0 && (
            <>
              <p className="mt-1">{fields.length} bagian wajib belum diisi:</p>
              <ul className="mt-1 flex list-disc flex-col gap-1 pl-5">
                {fields.map((f) => (
                  <li key={f}>
                    <strong className="font-medium text-ink">{CV_FIELD_INFO[f].label}</strong>: Belum diisi. {CV_FIELD_INFO[f].hint}{" "}
                    {CV_FIELD_INFO[f].to && <Link to={CV_FIELD_INFO[f].to} className="underline underline-offset-2 hover:text-ink">Buka</Link>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </InlineNotice>
      )}
    </div>
  );
}

/** Seksi "Hasilkan CV" (UX-2 10.3): dua kartu terpisah, publik lebih dulu; lengkap dinonaktifkan bila telepon kosong. */
export function CvDownloadCards({ hasPhone }) {
  const pub = useCvDownload(fetchPublicCv);
  const full = useCvDownload(fetchFullCv);
  const fullBlocked = !hasPhone;

  return (
    <section aria-labelledby="cv-download-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <SectionLabel>Hasilkan CV</SectionLabel>
        <h2 id="cv-download-title" className="text-xl font-medium tracking-[-0.03em] sm:text-2xl">Unduh CV</h2>
        <p className="text-[14px] leading-6 text-muted">CV dibuat ulang dari database setiap kali diunduh. Simpan perubahan dulu agar ikut masuk.</p>
      </div>

      <div className="bg-card border-line flex flex-col gap-3 rounded-2xl border p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 basis-60 flex-1">
            <h3 className="text-[16px] font-medium">Unduh CV publik</h3>
            <p className="mt-1 text-[14px] leading-6 text-muted">Sama seperti yang diunduh pengunjung. Tanpa nomor telepon.</p>
          </div>
          <Button className="min-h-11" aria-busy={pub.status === "loading" || undefined} aria-describedby="cv-public-status" onClick={pub.start}>
            {pub.status === "loading" ? "Membuat CV…" : "Unduh CV publik"}
          </Button>
        </div>
        <CvDownloadStatus id="cv-public-status" state={pub} />
      </div>

      <div className="bg-card border-line flex flex-col gap-3 rounded-2xl border p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 basis-60 flex-1">
            <h3 className="flex items-center gap-2 text-[16px] font-medium">
              <LockIcon size={15} /> Unduh CV lengkap (dengan telepon)
            </h3>
            <p className="mt-1 text-[14px] leading-6 text-muted">Berisi nomor telepon. Jangan dibagikan atau diunggah ke tempat publik.</p>
          </div>
          <Button
            variant="outline"
            className="min-h-11"
            aria-busy={full.status === "loading" || undefined}
            aria-disabled={fullBlocked || undefined}
            aria-describedby={fullBlocked ? "cv-full-hint" : "cv-full-status"}
            onClick={() => !fullBlocked && full.start()}
          >
            <LockIcon size={14} /> {full.status === "loading" ? "Membuat CV…" : "Unduh CV lengkap"}
          </Button>
        </div>
        {fullBlocked && <p id="cv-full-hint" className="text-[13px] text-muted">Isi nomor telepon dulu; tanpa nomor, CV lengkap sama dengan CV publik.</p>}
        <CvDownloadStatus id="cv-full-status" state={full} />
      </div>
    </section>
  );
}
