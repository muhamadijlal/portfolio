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
    <p className="text-[17px] leading-[1.85] text-soft">
      <InlineText text={text} />
    </p>
  ),
  h2: ({ text }) => <h2 className="mt-8 text-[clamp(24px,2.4vw,32px)] leading-tight font-medium tracking-[-0.03em] text-ink">{text}</h2>,
  list: ({ items }) => (
    <ul className="flex flex-col gap-3 text-[17px] leading-[1.7] text-soft">
      {items.map((item) => (
        <li key={item} className="flex gap-4">
          <span className="mt-[0.8em] h-px w-4 shrink-0 bg-dim" aria-hidden="true" />
          <span><InlineText text={item} /></span>
        </li>
      ))}
    </ul>
  ),
  code: ({ lang, code }) => (
    <figure className="overflow-hidden rounded-xl border border-line bg-card">
      {lang && <figcaption className="border-b border-line px-5 py-2.5 font-mono text-[11px] text-dim">{lang}</figcaption>}
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6 text-soft"><code>{code}</code></pre>
    </figure>
  ),
  quote: ({ text }) => (
    <blockquote className="my-4 border-l border-ink pl-6 text-[clamp(22px,2.4vw,30px)] leading-[1.35] font-light tracking-[-0.02em] text-ink">
      {text}
    </blockquote>
  ),
};

/** Render isi artikel dari daftar blok (lihat src/data/blogContent.js). */
export function PostContent({ blocks }) {
  return (
    <article className="mx-auto flex w-full max-w-[680px] flex-col gap-6">
      {blocks.map((block, i) => {
        const Block = BLOCKS[block.type];
        return Block ? <Block key={i} {...block} /> : null;
      })}
    </article>
  );
}
