import { Link } from "react-router-dom";
import { toPost } from "@/constants/routes";
import { ImageFrame } from "@/components/common/ImageFrame";
import { ArrowUpRightIcon } from "@/components/common/Icons";
import { formatDate } from "@/lib/formatDate";

/** @param {{ post: import("@/data/blogPosts").BlogPost }} props */
export function PostCard({ post }) {
  return (
    <Link to={toPost(post.slug)} className="group flex flex-col gap-4">
      <ImageFrame src={`/images/blog/${post.slug}.jpg`} tone={post.tone} className="aspect-[4/3] w-full rounded-sm" />
      <span className="flex items-center justify-between text-xs text-muted">
        <span>{post.category} · {post.readingMinutes} min read</span>
        <span className="font-mono">{formatDate(post.publishedAt)}</span>
      </span>
      <span className="flex items-start justify-between gap-4">
        <span className="text-xl leading-snug font-medium tracking-[-0.02em]">{post.title}</span>
        <span className="mt-1 shrink-0 text-muted transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink">
          <ArrowUpRightIcon size={18} />
        </span>
      </span>
      <span className="text-sm leading-6 text-muted">{post.excerpt}</span>
    </Link>
  );
}
