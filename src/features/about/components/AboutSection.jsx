import { SITE } from "@/constants/site";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/common/Button";
import { SectionLabel } from "@/components/common/SectionLabel";
import { DataState } from "@/components/common/DataState";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getAbout } from "@/services/contentService";
import { cn } from "@/lib/utils";

/**
 * Pecah teks bertanda **tebal** menjadi daftar kata: [{ word, isBold }].
 * Contoh: "aku **suka kopi**" → aku (tipis), suka (tebal), kopi (tebal).
 */
function parseWords(text) {
  return text
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .flatMap((part) => {
      const isBold = part.startsWith("**");
      return part
        .replace(/\*\*/g, "")
        .split(" ")
        .filter(Boolean)
        .map((word) => ({ word, isBold }));
    })
    .reduce((words, item) => {
      // Tanda baca yang terpisah (mis. "." setelah **...**) ditempel ke kata sebelumnya.
      const previous = words[words.length - 1];
      if (previous && /^[.,!?;:]+$/.test(item.word)) previous.word += item.word;
      else words.push(item);
      return words;
    }, []);
}

/**
 * Tentang saya:
 * - kalimat penting tebal (600), sisanya sangat tipis (200),
 * - kata menyala satu per satu saat di-scroll,
 * - saat kata di-hover, hurufnya naik bergantian seperti ombak.
 */
export function AboutSection() {
  const { data: about, isLoading, error, reload } = useAsyncData(getAbout, null);
  const text = about?.text ?? "";
  const words = parseWords(text);
  const plainText = text.replace(/\*\*/g, "");

  return (
    <Container as="section" id="about" className="grid scroll-mt-20 gap-8 py-28 md:grid-cols-[1fr_1.4fr] md:py-40">
      <SectionLabel className="reveal">About me</SectionLabel>
      <div className="flex flex-col gap-10">
        <DataState isLoading={isLoading} error={error} isEmpty={!text} onRetry={reload} emptyText="Nothing here yet.">
          <p aria-label={plainText} className="text-[clamp(26px,3vw,44px)] leading-[1.2] tracking-[-0.03em]">
            {words.map(({ word, isBold }, i) => (
              <span key={`${word}-${i}`}>
                <span
                  aria-hidden="true"
                  className={cn("group/word word-reveal inline-block", isBold ? "font-semibold" : "font-extralight")}
                >
                  {[...word].map((letter, j) => (
                    <span key={j} className="wave-letter" style={{ "--i": j }}>
                      {letter}
                    </span>
                  ))}
                </span>{" "}
              </span>
            ))}
          </p>
        </DataState>
        <Button href={SITE.CV_URL} download="Muhamad-Haidar-Ijlal-CV.pdf" variant="outline" className="reveal self-start">
          Download CV ↓
        </Button>
      </div>
    </Container>
  );
}
