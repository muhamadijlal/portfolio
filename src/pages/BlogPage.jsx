import { useState } from "react";
import { Container } from "@/components/layout/Container";
import { FilterChips } from "@/components/common/FilterChips";
import { PageHeader } from "@/components/common/PageHeader";
import { PostCard, usePosts } from "@/features/blog";

export default function BlogPage() {
  const { posts } = usePosts();
  const [category, setCategory] = useState("all");

  const categories = ["all", ...new Set(posts.map((post) => post.category))].map((id) => ({
    id,
    label: id === "all" ? "All" : id,
    count: id === "all" ? posts.length : posts.filter((p) => p.category === id).length,
  }));
  const visible = category === "all" ? posts : posts.filter((p) => p.category === category);

  return (
    <main>
      <PageHeader
        label="Blog"
        title="Notes"
        description="Things I learn while building for the web — backend, frontend, and servers."
      />
      <Container className="flex flex-col gap-12 pb-28 md:pb-40">
        <div className="animate-fade-up [animation-delay:.7s]">
          <FilterChips label="Category" items={categories} activeId={category} onSelect={setCategory} />
        </div>
        <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <div key={post.id} className="reveal">
              <PostCard post={post} />
            </div>
          ))}
        </div>
      </Container>
    </main>
  );
}
