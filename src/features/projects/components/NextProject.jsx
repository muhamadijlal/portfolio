import { Link } from "react-router-dom";
import { toProject } from "@/constants/routes";
import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/common/SectionLabel";
import { ArrowRightIcon } from "@/components/common/Icons";

/** Tautan besar ke proyek berikutnya di akhir halaman detail. */
export function NextProject({ project }) {
  if (!project) return null;

  return (
    <Link to={toProject(project.slug)} className="group block border-t border-line">
      <Container className="flex flex-col gap-6 py-20 md:py-32">
        <SectionLabel>Proyek berikutnya</SectionLabel>
        <div className="flex items-end justify-between gap-6">
          <span className="flex flex-col gap-3">
            <span className="text-[clamp(44px,8vw,128px)] leading-[0.9] font-medium tracking-[-0.06em] text-dim transition-colors duration-500 group-hover:text-ink">
              {project.title}
            </span>
            <span className="text-sm text-muted">{project.category}</span>
          </span>
          <span className="grid size-14 shrink-0 place-items-center rounded-full border border-line-strong transition-all duration-500 group-hover:-rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-bg md:size-20">
            <ArrowRightIcon size={22} />
          </span>
        </div>
      </Container>
    </Link>
  );
}
