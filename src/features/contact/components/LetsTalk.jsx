import { useSiteSettings } from "@/hooks/useSiteSettings";
import { ErrorState } from "@/components/common/DataState";
import { Container } from "@/components/layout/Container";
import { ImageFrame } from "@/components/common/ImageFrame";
import { ArrowRightIcon } from "@/components/common/Icons";

/*
 * Tumpukan gambar kecil yang melayang di samping tautan "Let's talk".
 * Tiap item:
 * - src    : file gambar di /public (kalau belum ada → tampil gradient sesuai `tone`)
 * - pos    : posisi di dalam kotak (Tailwind left-[..] top-[..], persen dari kotak 420×360)
 * - rotate : kemiringan kartu
 * - delay  : supaya gerakan melayangnya tidak serempak (nilai negatif = mulai di tengah animasi)
 * Urutan array = urutan tumpukan: item terakhir tampil paling atas.
 */
const STACK = [
  { src: "/images/contact/1.jpg", tone: "crimson", rotate: "-8deg", pos: "left-[8%] top-[4%]", delay: "0s" },
  { src: "/images/contact/2.jpg", tone: "cobalt", rotate: "6deg", pos: "left-[42%] top-[0%]", delay: "-1.5s" },
  { src: "/images/contact/3.jpg", tone: "sage", rotate: "-4deg", pos: "left-[24%] top-[38%]", delay: "-3s" },
  { src: "/images/contact/4.jpg", tone: "sand", rotate: "9deg", pos: "left-[56%] top-[44%]", delay: "-4.5s" },
  { src: "/images/contact/5.jpg", tone: "coral", rotate: "-6deg", pos: "left-[12%] top-[70%]", delay: "-2.2s" },
];

export function LetsTalk() {
  const { settings, error, reload } = useSiteSettings();
  const email = settings?.EMAIL;

  return (
    <Container as="section" id="contact" className="grid scroll-mt-20 items-center gap-10 pb-28 md:grid-cols-2 md:pb-40">
      <div className="flex flex-col gap-6 md:justify-self-end">
        <a href={email ? `mailto:${email}` : undefined} className="group reveal flex flex-col gap-4">
          <span className="text-[11px] tracking-[0.14em] text-muted uppercase">Have a project?</span>
          <span className="flex items-center gap-4 text-[clamp(48px,6vw,96px)] leading-none font-medium tracking-[-0.05em]">
            Let's talk
            <span className="transition-transform duration-500 group-hover:translate-x-3">
              <ArrowRightIcon size={56} />
            </span>
          </span>
          <span className="text-sm text-muted transition-colors group-hover:text-ink">{email}</span>
        </a>
        {error && <ErrorState onRetry={reload} message="Couldn't load contact details. Try again." />}
      </div>

      <div aria-hidden="true" className="relative mx-auto h-[360px] w-full max-w-[420px]">
        {STACK.map((item) => (
          <div
            key={item.tone}
            className={`absolute ${item.pos} w-[38%] animate-float`}
            style={{ "--r": item.rotate, animationDelay: item.delay }}
          >
            <ImageFrame src={item.src} tone={item.tone} className="aspect-square rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)]" zoomOnHover={false} />
          </div>
        ))}
      </div>
    </Container>
  );
}
