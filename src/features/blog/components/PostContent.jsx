import { lazy, Suspense } from "react";
import { ImageFrame } from "@/components/common/ImageFrame";
import { resolveAssetUrl } from "@/lib/assetUrl";

// Highlighter dimuat lazy: hanya diunduh bila artikel punya blok code berbahasa yang didukung.
const CodeHighlight = lazy(() => import("./CodeHighlight"));
const HIGHLIGHT_LANGS = new Set(["bash", "js", "jsx", "json", "http", "nginx", "sql", "yaml", "html", "css"]);
const LANG_ALIAS = { js: "javascript", html: "markup" };

/** Ubah `kode` di dalam teks menjadi elemen <code>. */
function InlineText({ text }) {
  return text.split(/(`[^`]+`)/).map((part, i) =>
    part.startsWith("`") ? (
      <code key={i} className="rounded-md border border-line bg-card px-1.5 py-0.5 font-mono text-[0.86em] text-ink">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

const BLOCKS = {
  p: ({ text }) => (
    <p className="text-[17px] leading-[1.85] whitespace-pre-line text-soft">
      <InlineText text={text} />
    </p>
  ),
  h2: ({ text }) => <h2 className="mt-8 text-[clamp(24px,2.4vw,32px)] leading-tight font-medium tracking-[-0.03em] text-ink">{text}</h2>,
  h3: ({ text }) => <h3 className="mt-4 text-[clamp(19px,1.8vw,24px)] leading-snug font-medium tracking-[-0.02em] text-ink">{text}</h3>,
  list: ({ items }) => (
    <ul className="flex flex-col gap-3 text-[17px] leading-[1.7] text-soft">
      {items.map((item, i) => (
        <li key={i} className="flex gap-4">
          <span className="mt-[0.8em] h-px w-4 shrink-0 bg-dim" aria-hidden="true" />
          <span><InlineText text={item} /></span>
        </li>
      ))}
    </ul>
  ),
  code: ({ lang, code }) => (
    <figure className="overflow-hidden rounded-xl border border-line bg-card">
      {lang && <figcaption className="border-b border-line px-5 py-2.5 font-mono text-[11px] text-dim">{lang}</figcaption>}
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6 text-soft">
        {HIGHLIGHT_LANGS.has(lang) ? (
          <Suspense fallback={<code>{code}</code>}>
            <CodeHighlight lang={LANG_ALIAS[lang] ?? lang} code={code} />
          </Suspense>
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </figure>
  ),
  quote: ({ text }) => (
    <blockquote className="my-4 whitespace-pre-line border-l border-ink pl-6 text-[clamp(22px,2.4vw,30px)] leading-[1.35] font-light tracking-[-0.02em] text-ink">
      {text}
    </blockquote>
  ),
  image: ({ src, alt, caption }) => (
    <figure className="flex flex-col gap-3">
      <ImageFrame src={resolveAssetUrl(src)} alt={alt} label={alt} zoomOnHover={false} imgClassName="object-contain" className="aspect-[16/9] w-full rounded-xl border border-line" />
      {caption && <figcaption className="text-[13px] leading-6 text-muted">{caption}</figcaption>}
    </figure>
  ),
};

/**
 * Render isi artikel dari daftar blok. Tujuh tipe: p, h2, h3, list, code, quote, image (kontrak: docs/api.md 4.2 di portfolio-api).
 * Isi blok selalu dirender sebagai teks React (tanpa dangerouslySetInnerHTML). Tipe tak dikenal dilewati secara
 * konsisten (server menolak tipe di luar daftar ini); di mode dev diberi peringatan agar tidak hilang diam-diam.
 */
export function PostContent({ blocks }) {
  return (
    <article className="mx-auto flex w-full max-w-[680px] flex-col gap-6">
      {blocks.map((block, i) => {
        const Block = BLOCKS[block.type];
        if (!Block) {
          if (import.meta.env.DEV) console.warn(`PostContent: tipe blok tidak dikenal "${block.type}" (blok ${i + 1}) dilewati`);
          return null;
        }
        return <Block key={i} {...block} />;
      })}
    </article>
  );
}
