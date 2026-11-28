import { SITE } from "@/constants/site";
import { ImageFrame } from "@/components/common/ImageFrame";
import { SOCIAL_ICONS } from "@/components/common/Icons";

export function HeroSection() {
  const year = new Date().getFullYear();

  return (
    <section className="relative mx-auto flex min-h-[100svh] max-w-[1440px] flex-col px-5 pt-24 pb-10 md:px-10 md:pt-28">
      {/*
        Foto utama di tengah. Ada dua versi yang ditumpuk: latar terang (light mode) & latar gelap (dark mode);
        saat tema berganti, keduanya bertukar dengan fade halus. Keempat tepi memudar lurus (mask) ke warna latar.
      */}
      <div className="pointer-events-none absolute inset-x-0 top-16 bottom-24 mx-auto w-full max-w-[520px] px-5 md:top-12 md:bottom-16 md:w-[38vw] md:px-0">
        <div className="relative h-full w-full animate-hero-photo fade-edges">
          {[
            { src: SITE.PORTRAIT_LIGHT, label: "portrait-light.jpg", visibility: "opacity-100 dark:opacity-0" },
            { src: SITE.PORTRAIT, label: "portrait.jpg", visibility: "opacity-0 dark:opacity-100" },
          ].map((photo) => (
            <ImageFrame
              key={photo.src}
              src={photo.src}
              alt={`Portrait of ${SITE.FULL_NAME}`}
              tone="mono"
              label={photo.label}
              zoomOnHover={false}
              className={`absolute inset-0 h-full w-full bg-transparent transition-opacity duration-500 ${photo.visibility}`}
              imgClassName="object-top grayscale scale-[1.35] origin-[50%_75%]"
            />
          ))}
        </div>
      </div>

      {/* Baris atas: peran (kiri) & media sosial (kanan) */}
      <div className="relative z-10 flex items-start justify-between gap-6">
        <ul className="flex animate-fade-up flex-col gap-0.5 text-[13px] leading-5 text-soft [animation-delay:.6s]">
          {SITE.ROLES.map((role) => (
            <li key={role}>{role}</li>
          ))}
        </ul>
        <div className="flex animate-fade-up flex-col items-end gap-2 [animation-delay:.7s]">
          <span className="text-[13px] text-soft">Social media</span>
          <div className="flex gap-1.5">
            {SITE.SOCIALS.map((social) => {
              const Icon = SOCIAL_ICONS[social.id];
              return (
                <a
                  key={social.id}
                  href={social.href}
                  aria-label={social.label}
                  className="grid size-8 place-items-center rounded-full border border-line-strong text-soft transition-colors hover:border-ink hover:bg-ink hover:text-bg"
                  {...(social.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  <Icon />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <span className="relative z-10 mt-[22vh] hidden animate-fade [animation-delay:1s] self-end font-mono text-xs text-muted md:block">
        @{year}
      </span>

      {/* Baris bawah: nama besar & bio singkat */}
      <div className="relative z-10 mt-auto flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h1 className="overflow-hidden pb-[0.04em] text-[clamp(84px,17vw,260px)] leading-[0.82] font-semibold tracking-[-0.07em]">
          <span className="inline-block animate-rise pr-[0.12em] [animation-delay:.4s]">
            {SITE.BRAND}
            <sup className="align-[0.9em] text-[0.32em]">®</sup>
          </span>
          <span className="sr-only">— {SITE.FULL_NAME}, {SITE.ROLE}</span>
        </h1>
        <p className="max-w-[300px] animate-fade-up text-[13px] leading-5 text-soft [animation-delay:.9s] md:pb-6 md:text-right">
          I'm Haidar, a fullstack web developer helping teams build web apps that are fast, clean, and easy to
          maintain.
        </p>
      </div>
    </section>
  );
}
