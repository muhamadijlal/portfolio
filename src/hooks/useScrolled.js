import { useEffect, useState } from "react";

/** true bila halaman sudah di-scroll lebih dari `offset` piksel. */
export function useScrolled(offset = 24) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > offset);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [offset]);

  return isScrolled;
}
