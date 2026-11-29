import test from "node:test";
import assert from "node:assert/strict";
import { blocksToDoc, docToBlocks, docToBlocksDetailed, legacyToMarks, normalizeBlocks, normalizeMarks, trimMarked } from "./blockDoc.js";
import { blogContent } from "./fixtures/blogContent.js";

const BT = "`";
/** Padanan semantik: blok lama (backtick) -> bentuk baru (marks code, teks tanpa backtick). */
function expected(block) {
  if (block.type === "p") return { type: "p", ...legacyToMarks(block.text) };
  if (block.type === "list") return { type: "list", items: block.items.map((s) => legacyToMarks(s)) };
  if (block.type === "quote") return { type: "quote", text: block.text, marks: [] };
  return block;
}

test("artikel mock: blocksToDoc -> docToBlocks setara (backtick menjadi marks code)", () => {
  for (const [slug, blocks] of Object.entries(blogContent)) {
    const out = docToBlocks(blocksToDoc(blocks));
    assert.deepEqual(out, blocks.map(expected), slug);
  }
});

test("mock: sedikitnya satu backtick menjadi mark code dan teksnya tanpa backtick", () => {
  const all = Object.values(blogContent).flat();
  const withTicks = all.filter((b) => b.type === "p" && b.text.includes(BT));
  assert.ok(withTicks.length > 0 || all.some((b) => b.type === "list" && b.items.some((s) => s.includes(BT))));
  for (const b of docToBlocks(blocksToDoc(all))) {
    if (b.type === "p" || b.type === "quote") assert.ok(Array.isArray(b.marks));
    if (b.type === "p" || b.type === "quote") assert.ok(!b.text.includes(BT) || b.type === "quote");
    if (b.type === "list") b.items.forEach((it) => assert.ok(Array.isArray(it.marks) && !it.text.includes(BT)));
  }
});

test("docToBlocks -> blocksToDoc -> docToBlocks idempoten", () => {
  for (const blocks of Object.values(blogContent)) {
    const once = docToBlocks(blocksToDoc(blocks));
    const twice = docToBlocks(blocksToDoc(once));
    assert.deepEqual(twice, once);
    assert.deepEqual(normalizeBlocks(once), once);
  }
});

test("marks dipertahankan: bold/italic/code/link pada p", () => {
  const blocks = [
    {
      type: "p",
      text: "Halo dunia tebal",
      marks: [
        { type: "bold", from: 11, to: 16 },
        { type: "link", from: 0, to: 4, href: "https://example.com" },
      ],
    },
  ];
  const [p] = docToBlocks(blocksToDoc(blocks));
  assert.equal(p.text, "Halo dunia tebal");
  assert.deepEqual(
    [...p.marks].sort((a, b) => a.from - b.from),
    [
      { type: "link", from: 0, to: 4, href: "https://example.com" },
      { type: "bold", from: 11, to: 16 },
    ],
  );
});

test("marks tumpang tindih bold+italic dan gabungan mark berdempetan sejenis", () => {
  const doc = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "ab", marks: [{ type: "bold" }] },
          { type: "text", text: "cd", marks: [{ type: "bold" }, { type: "italic" }] },
          { type: "text", text: "ef", marks: [{ type: "italic" }] },
        ],
      },
    ],
  };
  const [p] = docToBlocks(doc);
  assert.equal(p.text, "abcdef");
  assert.deepEqual(p.marks, [
    { type: "bold", from: 0, to: 4 },
    { type: "italic", from: 2, to: 6 },
  ]);
});

test("emoji: offset UTF-16 apa adanya", () => {
  const blocks = [{ type: "p", text: "a😀b😀", marks: [{ type: "bold", from: 1, to: 3 }, { type: "italic", from: 4, to: 6 }] }];
  const doc = blocksToDoc(blocks);
  assert.deepEqual(docToBlocks(doc), blocks);
  const [p] = docToBlocks(doc);
  assert.equal(p.text.slice(p.marks[0].from, p.marks[0].to), "😀");
});

test("trim: spasi/newline di tepi dibuang dan offset digeser/dipangkas", () => {
  const doc = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "  ab", marks: [{ type: "bold" }] },
          { type: "text", text: "cd  " },
          { type: "hardBreak" },
        ],
      },
    ],
  };
  const [p] = docToBlocks(doc);
  assert.equal(p.text, "abcd");
  assert.deepEqual(p.marks, [{ type: "bold", from: 0, to: 2 }]);
  assert.deepEqual(trimMarked("  x  ", [{ type: "bold", from: 0, to: 2 }]), { text: "x", marks: [] });
  assert.deepEqual(trimMarked(" abc ", [{ type: "bold", from: 0, to: 5 }]).marks, [{ type: "bold", from: 0, to: 3 }]);
});

test("paragraf kosong dan blok kosong dibuang", () => {
  const doc = {
    type: "doc",
    content: [
      { type: "paragraph" },
      { type: "paragraph", content: [{ type: "text", text: "  " }] },
      { type: "heading", attrs: { level: 2 } },
      { type: "blockquote", content: [{ type: "paragraph" }] },
      { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph" }] }] },
      { type: "codeBlock", attrs: { language: "js" } },
      { type: "paragraph", content: [{ type: "text", text: "isi" }] },
    ],
  };
  const { blocks, sources } = docToBlocksDetailed(doc);
  assert.deepEqual(blocks, [{ type: "p", text: "isi", marks: [] }]);
  assert.deepEqual(sources, [6]);
});

test("hardBreak <-> newline", () => {
  const blocks = [{ type: "p", text: "baris1\nbaris2", marks: [] }];
  const doc = blocksToDoc(blocks);
  assert.deepEqual(doc.content[0].content.map((n) => n.type), ["text", "hardBreak", "text"]);
  assert.deepEqual(docToBlocks(doc), blocks);
});

test("quote multi-paragraf digabung dengan \\n\\n dan marks digeser; round-trip", () => {
  const doc = {
    type: "doc",
    content: [
      {
        type: "blockquote",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "satu " }, { type: "text", text: "dua", marks: [{ type: "bold" }] }] },
          { type: "paragraph" },
          { type: "paragraph", content: [{ type: "text", text: "tiga", marks: [{ type: "italic" }] }] },
        ],
      },
    ],
  };
  const [q] = docToBlocks(doc);
  assert.equal(q.type, "quote");
  assert.equal(q.text, "satu dua\n\ntiga");
  assert.deepEqual(q.marks, [
    { type: "bold", from: 5, to: 8 },
    { type: "italic", from: 10, to: 14 },
  ]);
  assert.equal(q.text.slice(10, 14), "tiga");
  // balik: dua paragraf, marks dipotong per paragraf, hasil sama
  const back = blocksToDoc([q]);
  assert.equal(back.content[0].content.length, 2);
  assert.deepEqual(docToBlocks(back), [q]);
});

test("quote lama tanpa marks: teks polos (backtick tidak di-parse)", () => {
  const [q] = docToBlocks(blocksToDoc([{ type: "quote", text: "pakai `x` ya" }]));
  assert.equal(q.text, "pakai `x` ya");
  assert.deepEqual(q.marks, []);
});

test("list campuran string lama dan objek; selalu objek dengan marks array", () => {
  const blocks = [
    {
      type: "list",
      items: ["item lama `kode`", { text: "item baru", marks: [{ type: "italic", from: 0, to: 4 }] }, { text: "tanpa marks `x`" }],
    },
  ];
  const [l] = docToBlocks(blocksToDoc(blocks));
  assert.deepEqual(l.items, [
    { text: "item lama kode", marks: [{ type: "code", from: 10, to: 14 }] },
    { text: "item baru", marks: [{ type: "italic", from: 0, to: 4 }] },
    { text: "tanpa marks x", marks: [{ type: "code", from: 12, to: 13 }] },
  ]);
  assert.deepEqual(docToBlocks(blocksToDoc([l])), [l]);
});

test("item list dengan hardBreak menjadi satu baris (newline -> spasi, offset tetap)", () => {
  const doc = {
    type: "doc",
    content: [
      {
        type: "bulletList",
        content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "a" }, { type: "hardBreak" }, { type: "text", text: "b", marks: [{ type: "bold" }] }] }] }],
      },
    ],
  };
  const [l] = docToBlocks(doc);
  assert.deepEqual(l.items, [{ text: "a b", marks: [{ type: "bold", from: 2, to: 3 }] }]);
});

test("heading h2/h3 tanpa marks; code dengan lang; image dengan alt/caption", () => {
  const blocks = [
    { type: "h2", text: "Judul" },
    { type: "h3", text: "Sub" },
    { type: "code", lang: "bash", code: "  npm test\n\n" },
    { type: "image", src: "/uploads/3f2b8c9e-1a4d-4e7f-9b6a-2c5d8e1f0a37.webp", alt: "Diagram", caption: "Keterangan" },
    { type: "image", src: "/uploads/3f2b8c9e-1a4d-4e7f-9b6a-2c5d8e1f0a37.webp", alt: "Tanpa caption" },
  ];
  assert.deepEqual(docToBlocks(blocksToDoc(blocks)), blocks);
  const heading = docToBlocks({
    type: "doc",
    content: [{ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Judul", marks: [{ type: "bold" }] }] }],
  });
  assert.deepEqual(heading, [{ type: "h2", text: "Judul" }]);
});

test("code: teks apa adanya (tidak di-trim)", () => {
  const [c] = docToBlocks(blocksToDoc([{ type: "code", lang: "text", code: "  a\n  b  " }]));
  assert.equal(c.code, "  a\n  b  ");
});

test("link non-https di dokumen dibuang saat docToBlocks", () => {
  const doc = {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] }],
  };
  assert.deepEqual(docToBlocks(doc), [{ type: "p", text: "x", marks: [] }]);
});

test("normalizeMarks: link tumpang tindih dicegah, mark sejenis digabung", () => {
  const out = normalizeMarks([
    { type: "link", from: 0, to: 5, href: "https://a.dev" },
    { type: "link", from: 3, to: 8, href: "https://b.dev" },
    { type: "bold", from: 0, to: 2 },
    { type: "bold", from: 2, to: 4 },
  ]);
  assert.deepEqual(out.filter((m) => m.type === "bold"), [{ type: "bold", from: 0, to: 4 }]);
  assert.deepEqual(out.filter((m) => m.type === "link"), [
    { type: "link", from: 0, to: 5, href: "https://a.dev" },
    { type: "link", from: 5, to: 8, href: "https://b.dev" },
  ]);
  const links = out.filter((m) => m.type === "link");
  assert.ok(links[0].to <= links[1].from);
});

test("legacyToMarks: backtick menjadi mark code", () => {
  assert.deepEqual(legacyToMarks("a `b` c `de`"), { text: "a b c de", marks: [{ type: "code", from: 2, to: 3 }, { type: "code", from: 6, to: 8 }] });
  assert.deepEqual(legacyToMarks("tanpa"), { text: "tanpa", marks: [] });
});

test("setiap p/quote/item keluaran memuat marks array", () => {
  for (const b of docToBlocks(blocksToDoc(Object.values(blogContent).flat()))) {
    if (b.type === "p" || b.type === "quote") assert.ok(Array.isArray(b.marks));
    if (b.type === "list") for (const it of b.items) assert.ok(typeof it === "object" && Array.isArray(it.marks));
  }
});
