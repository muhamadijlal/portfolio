import { Button } from "@/components/common/Button";

/** Button dengan ukuran admin (`adm`) sebagai default; semua props/variant diteruskan. */
export function AdminButton({ size = "adm", ...props }) {
  return <Button size={size} {...props} />;
}
