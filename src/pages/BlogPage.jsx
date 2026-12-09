import { useState } from "react";
import { Container } from "@/components/layout/Container";
import { FilterChips } from "@/components/common/FilterChips";
import { PageHeader } from "@/components/common/PageHeader";
import { DataState } from "@/components/common/DataState";
import { PostCard, usePosts } from "@/features/blog";

export default function BlogPage() {
  const { posts, isLoading, error, reload } = usePosts();
  const [category, setCategory] = useState("all");

  const categories = ["all", ...new Set(posts.map((post) => post.category))].map((id) => ({
    id,
    label: id === "all" ? "Semua" : id,
    count: id === "all" ? posts.length : posts.filter((p) => p.category === id).length,
  }));
  const visible = category === "all" ? posts : posts.filter((p) => p.category === category);

  return (
    <main>
      <PageHeader
        label="Blog"
        title="Catatan"
        description="Hal-hal yang saya pelajari saat membangun web — backend, frontend, dan server."
      />
      <Container className="flex flex-col gap-12 pb-28 md:pb-40">
        <DataState isLoading={isLoading} error={error} isEmpty={posts.length === 0} onRetry={reload} emptyText="Belum ada tulisan. Cek lagi nanti.">
          <div className="animate-fade-up [animation-delay:.7s]">
            <FilterChips label="Kategori" items={categories} activeId={category} onSelect={setCategory} />
          </div>
          <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((post) => (
              <div key={post.id} className="reveal">
                <PostCard post={post} />
              </div>
            ))}
          </div>
        </DataState>
      </Container>
    </main>
  );
}
