import { useParams } from "react-router-dom";
import { ProjectForm } from "@/features/admin";

/** Dipakai untuk `projects/new` (tanpa :id) dan `projects/:id`. */
export default function ProjectFormPage() {
  const { id } = useParams();
  return <ProjectForm id={id} />;
}
