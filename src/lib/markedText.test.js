import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { isSafeHref, renderMarkedText, splitMarkedText } from "./markedText.js";

const html = (text, marks) => renderToStaticMarkup(createElement("p", null, renderMarkedText(text, marks)));
const inner = (text, marks) => html(text, marks).slice(3, -4);

test("tanpa marks: backtick di-parse (bentuk lama)", () => {
  assert.match(inner("a `b` c"), /^a <code class="[^"]+">b<\/code> c$/);
});

test("marks [] = teks polos, backtick tidak di-parse", () => {
  assert.equal(inner("a `b` c", []), "a `b` c");
});

test("mark di tengah teks", () => {
  assert.equal(inner("Halo dunia tebal", [{ type: "bold", from: 11, to: 16 }]), 'Halo dunia <strong class="font-semibold text-ink">tebal</strong>');
  assert.equal(inner("abcdef", [{ type: "italic", from: 2, to: 4 }]), "ab<em>cd</em>ef");
});

test("mark di tepi (awal dan akhir)", () => {
  assert.equal(inner("abc", [{ type: "italic", from: 0, to: 3 }]), "<em>abc</em>");
  assert.equal(inner("abc", [{ type: "italic", from: 0, to: 1 }]), "<em>a</em>bc");
  assert.equal(inner("abc", [{ type: "italic", from: 2, to: 3 }]), "ab<em>c</em>");
});

test("tumpang tindih bold+italic+link: urutan link > bold > italic > code", () => {
  const marks = [
    { type: "italic", from: 2, to: 8 },
    { type: "bold", from: 0, to: 5 },
    { type: "link", from: 1, to: 6, href: "https://example.com" },
  ];
  const out = inner("0123456789", marks);
  assert.equal(
    out,
    '<strong class="font-semibold text-ink">0</strong><a href="https://example.com" target="_blank" rel="noopener noreferrer nofollow" class="text-ink underline decoration-dim underline-offset-4 hover:decoration-ink">' +
      '<strong class="font-semibold text-ink">1</strong>' +
      '<strong class="font-semibold text-ink"><em>234</em></strong>' +
      '<em>5</em></a><em>67</em>89',
  );
});

test("satu link melintasi beberapa segmen tetap satu <a>", () => {
  const out = inner("abcdef", [
    { type: "link", from: 0, to: 6, href: "https://a.dev" },
    { type: "bold", from: 2, to: 4 },
  ]);
  assert.equal(out.match(/<a /g).length, 1);
  assert.match(out, /<\/strong>ef<\/a>$/);
});

test("code di dalam bold: code paling dalam", () => {
  const out = inner("xyz", [
    { type: "code", from: 0, to: 3 },
    { type: "bold", from: 0, to: 3 },
  ]);
  assert.match(out, /^<strong[^>]*><code[^>]*>xyz<\/code><\/strong>$/);
});

test("emoji / surrogate: offset UTF-16 dihormati, offset yang memotong pasangan diabaikan", () => {
  const text = "a😀b"; // 😀 = 2 unit
  assert.equal(text.length, 4);
  assert.equal(inner(text, [{ type: "bold", from: 1, to: 3 }]), 'a<strong class="font-semibold text-ink">😀</strong>b');
  assert.equal(inner(text, [{ type: "bold", from: 2, to: 4 }]), "a😀b"); // memotong pasangan
  assert.equal(inner(text, [{ type: "bold", from: 0, to: 2 }]), "a😀b");
  assert.equal(splitMarkedText(text, [{ type: "bold", from: 2, to: 4 }]).length, 1);
});

test("link https dirender; non-https defensif jadi teks", () => {
  assert.match(inner("go", [{ type: "link", from: 0, to: 2, href: "https://example.com/x?y=1" }]), /^<a href="https:\/\/example.com\/x\?y=1"/);
  for (const href of ["javascript:alert(1)", "http://example.com", "data:text/html,x", "//example.com", "mailto:a@b.c", "https://u:p@example.com", "https://a b.com", undefined]) {
    const out = inner("go", [{ type: "link", from: 0, to: 2, href }]);
    assert.equal(out, "go", String(href));
  }
  assert.equal(isSafeHref("https://example.com"), true);
  assert.equal(isSafeHref("HTTPS://example.com"), true);
});

test("mark tidak valid diabaikan (di luar jangkauan, to<=from, tipe asing)", () => {
  assert.equal(inner("abc", [{ type: "bold", from: 2, to: 9 }, { type: "bold", from: 2, to: 2 }, { type: "bold", from: -1, to: 1 }, { type: "x", from: 0, to: 1 }]), "abc");
});

test("XSS: <script> di text tampil sebagai teks (di-escape)", () => {
  const text = '<script>alert(1)</script> <img src=x onerror=alert(1)>';
  for (const marks of [undefined, [], [{ type: "bold", from: 0, to: 8 }]]) {
    const out = inner(text, marks);
    assert.ok(!out.includes("<script"), out);
    assert.ok(!out.includes("<img"), out);
    assert.ok(out.includes("&lt;script&gt;"));
  }
});

test("XSS: href berbahaya tidak pernah menjadi atribut", () => {
  const out = inner("klik", [{ type: "link", from: 0, to: 4, href: 'javascript:alert(1)' }]);
  assert.ok(!out.includes("href"));
  const quoted = inner("klik", [{ type: "link", from: 0, to: 4, href: 'https://a.com/" onmouseover="x' }]);
  assert.ok(!quoted.includes("<a"));
});
