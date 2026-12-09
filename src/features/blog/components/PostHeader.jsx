import { ROUTES } from "@/constants/routes";
import { Container } from "@/components/layout/Container";
import { BackLink } from "@/components/common/BackLink";
import { formatDate } from "@/lib/formatDate";

/** Judul artikel + info kategori, tanggal, dan lama baca. */
export function PostHeader({ post }) {
  return (
    <Container as="header" className="pt-32 pb-12 md:pt-40 md:pb-16">
      <div className="mx-auto flex max-w-[880px] flex-col gap-8">
        <BackLink to={ROUTES.BLOG} className="animate-fade-up">Semua tulisan</BackLink>
        <div className="flex flex-col gap-6">
          <p className="flex animate-fade-up flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted [animation-delay:.15s]">
            <span className="rounded-full border border-line-strong px-2.5 py-1 text-soft">{post.category}</span>
            <span>{formatDate(post.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readingMinutes} menit baca</span>
          </p>
          <h1 className="animate-fade-up text-[clamp(36px,5.6vw,80px)] leading-[1.02] font-medium tracking-[-0.05em] [animation-delay:.25s]">
            {post.title}
          </h1>
          <p className="max-w-[620px] animate-fade-up text-lg leading-8 font-light text-soft [animation-delay:.4s]">{post.excerpt}</p>
        </div>
      </div>
    </Container>
  );
}
