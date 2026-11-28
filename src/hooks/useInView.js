import { useEffect, useRef, useState } from "react";

/**
 * Pantau apakah elemen terlihat di layar (dengan margin).
 * @returns [ref, isInView, hasEntered] — hasEntered tetap true setelah pertama kali terlihat.
 */
export function useInView(rootMargin = "200px") {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    if (isInView) setHasEntered(true);
  }, [isInView]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setIsInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { rootMargin });
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return [ref, isInView, hasEntered];
}
