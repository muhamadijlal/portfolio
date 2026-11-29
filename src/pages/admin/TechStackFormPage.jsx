import { useParams } from "react-router-dom";
import { TechStackForm } from "@/features/admin";

/** Dipakai untuk `tech-stack/new` (tanpa :id) dan `tech-stack/:id`. */
export default function TechStackFormPage() {
  const { id } = useParams();
  return <TechStackForm id={id} />;
}
