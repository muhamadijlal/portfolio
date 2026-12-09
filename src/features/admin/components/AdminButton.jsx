import { Button } from "@/components/common/Button";

/** Button dengan ukuran admin (`adm`) sebagai default; variant "light" (bawaan) tampil sebagai tombol aksen admin. */
export function AdminButton({ size = "adm", variant = "primary", ...props }) {
  return <Button size={size} variant={variant === "light" ? "primary" : variant} {...props} />;
}
