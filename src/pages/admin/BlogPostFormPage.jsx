import { useParams } from "react-router-dom";
import { BlogPostForm } from "@/features/admin";

/** Dipakai untuk `blog/new` (tanpa :id) dan `blog/:id`. */
export default function BlogPostFormPage() {
  const { id } = useParams();
  return <BlogPostForm id={id} />;
}
