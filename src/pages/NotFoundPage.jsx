import { ROUTES } from "@/constants/routes";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/common/Button";

export default function NotFoundPage() {
  return (
    <Container as="main" className="flex min-h-[80vh] flex-col items-start justify-center gap-6 pt-24">
      <span className="font-mono text-xs text-muted">404</span>
      <h1 className="text-[clamp(56px,10vw,160px)] leading-[0.9] font-medium tracking-[-0.06em]">Halaman tidak ditemukan.</h1>
      <Button to={ROUTES.HOME}>Kembali ke beranda</Button>
    </Container>
  );
}
