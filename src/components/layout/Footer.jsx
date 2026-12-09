import { Link } from "react-router-dom";
import { FOOTER_NAV } from "@/constants/navigation";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Orb } from "@/components/common/Orb";

export function Footer() {
  const { settings } = useSiteSettings();

  return (
    <footer className="relative overflow-hidden border-t border-line px-5 pt-20 pb-8 md:px-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <span className="block text-[clamp(56px,9vw,140px)] leading-[0.9] font-semibold tracking-[-0.06em]">
            {settings?.BRAND}
            {settings && <sup className="text-[0.3em]">®</sup>}
          </span>
          {FOOTER_NAV.map((group) => (
            <div key={group.title} className="flex flex-col gap-3 text-sm">
              <span className="text-[11px] tracking-[0.14em] text-muted uppercase">{group.title}</span>
              {group.links.map((link) => (
                <Link key={link.label} to={link.to} className="text-soft transition-colors hover:text-ink">
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="flex flex-col gap-3 text-sm">
            <span className="text-[11px] tracking-[0.14em] text-muted uppercase">Sosial</span>
            {settings?.SOCIALS.map((social) => (
              <a key={social.id} href={social.href} className="text-soft transition-colors hover:text-ink" {...(social.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                {social.label}
              </a>
            ))}
          </div>
        </div>
        {/* Ilustrasi terrain dari titik-titik, melebar penuh dan memudar di tepi kiri/kanan. */}
        <Orb
          variant="dots-terrain"
          className="-mx-5 -my-6 h-56 [mask-image:linear-gradient(to_right,transparent,#000_15%,#000_85%,transparent)] md:-mx-10 md:-my-10 md:h-80"
        />
        <div className="flex flex-wrap justify-between gap-4 border-t border-line pt-6 text-xs text-muted">
          <span>© {new Date().getFullYear()} {settings?.FULL_NAME}</span>
          <span>{settings?.LOCATION}</span>
          <a href="#top" className="hover:text-ink">Kembali ke atas ↑</a>
        </div>
      </div>
    </footer>
  );
}
