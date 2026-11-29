import { useParams } from "react-router-dom";
import { JourneyForm } from "@/features/admin";

/** Dipakai untuk `journey/new` (tanpa :id) dan `journey/:id`. */
export default function JourneyFormPage() {
  const { id } = useParams();
  return <JourneyForm id={id} />;
}
