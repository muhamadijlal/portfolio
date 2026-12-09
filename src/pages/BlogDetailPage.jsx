import { useParams } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/common/Button";
import { ImageFrame } from "@/components/common/ImageFrame";
import { BackLink } from "@/components/common/BackLink";
import { ErrorState } from "@/components/common/DataState";
import { SectionLabel } from "@/components/common/SectionLabel";
import { ArrowRightIcon } from "@/components/common/Icons";
import { PostCard, PostContent, PostHeader, ReadingProgress, usePost } from "@/features/blog";
import NotFoundPage from "@/pages/NotFoundPage";

export default function BlogDetailPage() {
  const { slug } = useParams();
  const { post, related, isLoading, error, reload } = usePost(slug);

  if (error) {
    return (
      <Container as="main" className="flex min-h-screen flex-col items-start gap-8 pt-32">
        <BackLink to={ROUTES.BLOG}>Semua tulisan</BackLink>
        <ErrorState onRetry={reload} message="Gagal memuat tulisan ini. Coba lagi." />
      </Container>
    );
  }
  if (isLoading) return <main className="min-h-screen" />;
  if (!post) return <NotFoundPage />;

  return (
    <main key={post.slug}>
      <ReadingProgress />
      <PostHeader post={post} />

      <Container>
        <div className="mx-auto max-w-[1100px] animate-fade-up [animation-delay:.55s]">
          <ImageFrame src={post.coverImage} alt={post.title} tone={post.tone} label={`${post.slug}.jpg`} zoomOnHover={false} className="aspect-[16/9] w-full rounded-sm" />
        </div>
      </Container>

      <Container className="py-16 md:py-24">
        <PostContent blocks={post.content} />
      </Container>

      {related.length > 0 && (
        <Container as="section" className="flex flex-col gap-12 border-t border-line pt-20 pb-28 md:pb-40">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-4">
              <SectionLabel>Lanjut membaca</SectionLabel>
              <h2 className="text-[clamp(32px,3.6vw,52px)] leading-none font-medium tracking-[-0.05em]">Tulisan lainnya</h2>
            </div>
            <Button to={ROUTES.BLOG} variant="outline">
              Semua tulisan <ArrowRightIcon size={14} />
            </Button>
          </div>
          <div className="grid gap-10 md:grid-cols-3 md:gap-6">
            {related.map((item) => (
              <div key={item.id} className="reveal">
                <PostCard post={item} />
              </div>
            ))}
          </div>
        </Container>
      )}
    </main>
  );
}
