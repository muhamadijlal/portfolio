import { ROUTES } from "@/constants/routes";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/common/Button";
import { SectionLabel } from "@/components/common/SectionLabel";
import { DataState } from "@/components/common/DataState";
import { ArrowRightIcon } from "@/components/common/Icons";
import { PostCard } from "@/features/blog/components/PostCard";
import { useLatestPosts } from "@/features/blog/hooks/usePosts";

export function BlogPreview() {
  const { posts, isLoading, error, reload } = useLatestPosts(3);

  return (
    <Container as="section" id="blog" className="flex scroll-mt-20 flex-col gap-12 pb-28 md:pb-40">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-4">
          <SectionLabel className="reveal">Blog</SectionLabel>
          <h2 className="reveal text-[clamp(36px,4vw,60px)] leading-none font-medium tracking-[-0.05em]">Tulisan terbaru</h2>
        </div>
        <Button to={ROUTES.BLOG} variant="outline" className="reveal">
          Semua tulisan <ArrowRightIcon size={14} />
        </Button>
      </div>
      <DataState isLoading={isLoading} error={error} isEmpty={posts.length === 0} onRetry={reload} emptyText="Belum ada tulisan. Cek lagi nanti.">
        <div className="grid gap-10 md:grid-cols-3 md:gap-6">
          {posts.map((post) => (
            <div key={post.id} className="reveal">
              <PostCard post={post} />
            </div>
          ))}
        </div>
      </DataState>
    </Container>
  );
}
