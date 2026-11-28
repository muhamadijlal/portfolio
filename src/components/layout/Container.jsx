import { cn } from "@/lib/utils";

/** Pembungkus lebar konten + padding samping yang konsisten. */
export function Container({ as: Tag = "div", className, children, ...rest }) {
  return (
    <Tag className={cn("mx-auto w-full max-w-[1440px] px-5 md:px-10", className)} {...rest}>
      {children}
    </Tag>
  );
}
