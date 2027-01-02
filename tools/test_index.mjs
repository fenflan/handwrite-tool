#!/usr/bin/env node
// Zero-dependency tests for the inline script in index.html.
// Mocks the DOM/canvas/FontFace surface the script touches and checks the
// font-loading path: a bundled font picked for the first time is still
// downloading at first paint, so the page must re-render once it arrives
// instead of staying in the fallback font. Run: node tools/test_index.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];

const ctx = {
  fillRectCalls: 0,
  fontsUsed: [],
  translates: [],
  set font(v) { this.fontsUsed.push(v); },
  get font() { return this.fontsUsed.at(-1); },
  fillRect() { this.fillRectCalls++; },
  beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
  measureText() { return { width: 20 }; },
  drawn: [],
  save() {}, restore() {}, rotate() {}, scale() {},
  fillText(text) { this.drawn.push(text); },
  translate(x, y) { this.translates.push([x, y]); },
};

function element(value = "") {
  return {
    value, textContent: "", hidden: false, files: [], listeners: {},
    addEventListener(type, fn) { this.listeners[type] = fn; },
    click() {},
  };
}

const els = {
  text: element("手写测试。\n第二行"),
  fontSel: element('"Ma Shan Zheng",cursive'),
  fontFile: element(),
  paper: element("lines"),
  ink: element("#23304d"),
  size: element("34"),
  jitter: element("1"),
  seed: element("42"),
  sizeVal: element(), jitterVal: element(),
  reroll: element(), dlPng: element(), dlPdf: element(),
  fontStatus: element(),
  pageStatus: element(),
  cv: { width: 1240, height: 1754, getContext: () => ctx },
};
els.fontStatus.hidden = true;
els.pageStatus.hidden = true;

// document.fonts.load returns promises the test resolves/rejects by hand.
const loadCalls = [];
const fontsAdded = [];
class FakeFontFace {
  static shouldFail = false;
  constructor(name) { this.name = name; }
  async load() { if (FakeFontFace.shouldFail) throw new Error("bad font"); }
}
const document = {
  getElementById: (id) => els[id],
  createElement: () => element(),
  fonts: {
    load(font, text) {
      return new Promise((resolve, reject) =>
        loadCalls.push({ font, text, resolve, reject }));
    },
    add(face) { fontsAdded.push(face); },
  },
};

vm.runInNewContext(script, {
  document, FontFace: FakeFontFace, console, setTimeout,
  URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
  Blob: class {}, atob: (s) => Buffer.from(s, "base64").toString("binary"),
});
const tick = async () => { for (let i = 0; i < 5; i++) await new Promise(setImmediate); };

// 1. Initial paint renders immediately, then re-renders when the bundled
//    font finishes loading.
assert.equal(loadCalls.length, 1);
assert.equal(loadCalls[0].font, '34px "Ma Shan Zheng"');
assert.ok(loadCalls[0].text.includes("手写"));
assert.equal(ctx.fillRectCalls, 1);
loadCalls[0].resolve([]);
await tick();
assert.equal(ctx.fillRectCalls, 2, "re-render after initial font load");

// 2. Switching to a not-yet-loaded bundled font loads it and re-renders.
els.fontSel.value = '"Long Cang",cursive';
els.fontSel.onchange();
assert.equal(loadCalls.length, 2);
assert.equal(loadCalls[1].font, '34px "Long Cang"');
const before = ctx.fillRectCalls;
loadCalls[1].resolve([]);
await tick();
assert.equal(ctx.fillRectCalls, before + 1, "re-render after font switch load");

// 3. A stale load finishing after a newer switch must not re-render.
els.fontSel.value = '"Zhi Mang Xing",cursive';
els.fontSel.onchange();
els.fontSel.value = '"ZCOOL KuaiLe",cursive';
els.fontSel.onchange();
loadCalls.at(-1).resolve([]); // newest (KuaiLe) finishes first
await tick();
const afterNewest = ctx.fillRectCalls;
loadCalls.at(-2).resolve([]); // stale (Zhi Mang Xing) finishes late
await tick();
assert.equal(ctx.fillRectCalls, afterNewest, "stale font load does not re-render");

// 4. A bundled font that fails to load (e.g. fonts/ moved away) tells the user.
els.fontSel.value = '"Liu Jian Mao Cao",cursive';
els.fontSel.onchange();
loadCalls.at(-1).reject(new Error("404"));
await tick();
assert.equal(els.fontStatus.hidden, false);
assert.ok(els.fontStatus.textContent.includes("fonts/"));

// 5. An invalid uploaded font keeps the previous font, reports the failure,
//    and clears the input so the same file can be retried.
FakeFontFace.shouldFail = true;
els.fontFile.value = "C:\\fakepath\\bad.ttf";
els.fontFile.files = [{ arrayBuffer: async () => new ArrayBuffer(4) }];
await els.fontFile.onchange({ target: els.fontFile });
assert.equal(els.fontStatus.hidden, false);
assert.ok(els.fontStatus.textContent.includes("加载失败"));
assert.equal(els.fontFile.value, "");
assert.equal(fontsAdded.length, 0);
els.text.listeners.input(); // force a render
assert.ok(ctx.font.includes("Liu Jian Mao Cao"), "previous font still in use");

// 6. A valid uploaded font is registered, applied, and clears the status.
FakeFontFace.shouldFail = false;
els.fontFile.files = [{ arrayBuffer: async () => new ArrayBuffer(4) }];
await els.fontFile.onchange({ target: els.fontFile });
assert.equal(fontsAdded.length, 1);
assert.equal(els.fontStatus.hidden, true);
assert.ok(ctx.font.includes("UserFont"), "uploaded font applied");

// 7. Same seed reproduces the same jitter (README claim).
ctx.translates = [];
els.text.listeners.input();
const firstRun = [...ctx.translates];
ctx.translates = [];
els.text.listeners.input();
assert.deepEqual(ctx.translates, firstRun, "seeded jitter is reproducible");

// 8. Text longer than one page must say so: the overflow used to be cut
// silently, so the exported PNG/PDF was missing the tail with no warning.
els.text.value = "字".repeat(3000);
els.text.listeners.input();
assert.equal(els.pageStatus.hidden, false, "overflow warning shown");
assert.ok(els.pageStatus.textContent.includes("超出"));
els.text.value = "短文本";
els.text.listeners.input();
assert.equal(els.pageStatus.hidden, true, "warning clears when text fits");

// 9. Grapheme clusters stay in one piece: splitting by code point tore
//    combining accents, ZWJ emoji and flags apart, and per-fragment
//    jitter then scattered the pieces across the page.
ctx.drawn = [];
els.text.value = "e\u0301👨‍👩‍👧🇨🇳";
els.text.listeners.input();
assert.deepEqual(ctx.drawn, ["e\u0301", "👨‍👩‍👧", "🇨🇳"],
  "combining/ZWJ/flag clusters drawn whole");
// A CRLF pair is one cluster and one line break, not a stray glyph.
ctx.drawn = [];
ctx.translates = [];
els.text.value = "甲\r\n乙";
els.text.listeners.input();
assert.deepEqual(ctx.drawn, ["甲", "乙"], "CRLF not drawn as a glyph");
assert.ok(ctx.translates[1][1] > ctx.translates[0][1], "CRLF breaks the line");

// 10. Pasted-text whitespace: a tab must indent to a tab stop and the
//     Unicode line/paragraph separators must break the line. The layout
//     loop used to pass all three to fillText as glyphs, so indentation
//     collapsed and U+2028/U+2029 never started a new line.
ctx.drawn = [];
ctx.translates = [];
els.text.value = "甲\t乙";
els.text.listeners.input();
assert.deepEqual(ctx.drawn, ["甲", "乙"], "tab not drawn as a glyph");
assert.ok(ctx.translates[1][0] - ctx.translates[0][0] > 51,
  "tab advances 乙 to the next tab stop, past one character width");
ctx.drawn = [];
ctx.translates = [];
els.text.value = "\t甲";
els.text.listeners.input();
assert.deepEqual(ctx.drawn, ["甲"]);
assert.ok(ctx.translates[0][0] > 160, "leading tab indents the first character");
// A tab whose next stop falls past the right margin wraps to a new line.
ctx.drawn = [];
ctx.translates = [];
els.text.value = "字".repeat(29) + "\t乙";
els.text.listeners.input();
assert.equal(ctx.drawn.at(-1), "乙");
assert.ok(ctx.translates.at(-1)[1] > ctx.translates[0][1],
  "tab past the right margin wraps");
for (const sep of ["\u2028", "\u2029"]) {
  ctx.drawn = [];
  ctx.translates = [];
  els.text.value = `甲${sep}乙`;
  els.text.listeners.input();
  assert.deepEqual(ctx.drawn, ["甲", "乙"], "line separator not drawn as a glyph");
  assert.ok(ctx.translates[1][1] > ctx.translates[0][1],
    "Unicode line/paragraph separator breaks the line");
}

// 11. Closing punctuation must not start a line (CJK kinsoku): when a line
//     fills up right before 。， the punctuation hangs past the right
//     margin on the same line instead of being stranded at the start of
//     the next one. Ordinary characters still wrap as before, and a run
//     of punctuation cannot hang its way off the page.
els.jitter.value = "0"; // deterministic advances for exact line-fill counts
ctx.drawn = [];
ctx.translates = [];
els.text.value = "字".repeat(29) + "。乙";
els.text.listeners.input();
assert.deepEqual(ctx.drawn.at(-2), "。");
assert.equal(ctx.translates.at(-2)[1], ctx.translates[0][1],
  "。 hangs on the full line instead of starting the next");
assert.ok(ctx.translates.at(-1)[1] > ctx.translates[0][1],
  "the character after the hung punctuation still wraps");
ctx.drawn = [];
ctx.translates = [];
els.text.value = "字".repeat(29) + "乙";
els.text.listeners.input();
assert.ok(ctx.translates.at(-1)[1] > ctx.translates[0][1],
  "ordinary characters still wrap at the margin");
ctx.drawn = [];
ctx.translates = [];
els.text.value = "字".repeat(29) + "。。。。。。乙";
els.text.listeners.input();
assert.equal(ctx.drawn.length, 36, "all punctuation still drawn");
assert.ok(Math.max(...ctx.translates.map(([x]) => x)) < 1200,
  "hanging punctuation stays on the page");

// 12. Opening punctuation must not end a line (the mirror kinsoku rule):
//     when a line fills up right after （, the bracket used to be stranded
//     at the line end with the character it opens on the next line. The
//     whole run of opening punctuation wraps with that character; cases
//     that need no wrap (fits, hangs, line break next) stay put.
function layout(text) {
  ctx.drawn = [];
  ctx.translates = [];
  els.text.value = text;
  els.text.listeners.input();
  return ctx.translates;
}
let ys = layout("字".repeat(28) + "（乙").map(([, y]) => y);
assert.equal(ys.at(-2), ys.at(-1), "（ wraps with 乙");
assert.ok(ys.at(-1) > ys[0], "（ and 乙 land on the next line");
ys = layout("字".repeat(27) + "「（乙").map(([, y]) => y);
assert.ok(ys.at(-3) === ys.at(-2) && ys.at(-2) === ys.at(-1) && ys.at(-1) > ys[0],
  "a run of opening punctuation wraps together");
ys = layout("字".repeat(28) + "「（乙").map(([, y]) => y);
assert.ok(ys.at(-3) === ys.at(-2) && ys.at(-2) === ys.at(-1) && ys.at(-1) > ys[0],
  "run wraps even when its first bracket alone would fit");
ys = layout("字".repeat(27) + "（乙").map(([, y]) => y);
assert.equal(ys.at(-1), ys[0], "opening punctuation that fits with its character stays");
ys = layout("字".repeat(28) + "（）乙").map(([, y]) => y);
assert.ok(ys.at(-3) === ys[0] && ys.at(-2) === ys[0] && ys.at(-1) > ys[0],
  "（） pair stays and hangs instead of wrapping");
ys = layout("字".repeat(28) + "（\n乙").map(([, y]) => y);
assert.ok(ys.at(-2) === ys[0] && ys.at(-1) > ys[0],
  "opening punctuation before an explicit line break is not moved");

// 13. Latin/digit words wrap whole instead of tearing at the margin
//     ("hel|lo"), and a space swallowed by an automatic wrap must not
//     indent the new line. CJK text still breaks per glyph, words longer
//     than a full line still break, and explicit paragraph indent after
//     a line break is preserved.
let pts = layout("字".repeat(28) + " hello");
assert.ok(pts.slice(-5).every(([, y]) => y === pts.at(-1)[1] && y > pts[0][1]),
  "hello wraps whole to the next line");
pts = layout("字".repeat(25) + " hello");
assert.equal(pts.at(-1)[1], pts[0][1], "a word that fits stays on the line");
for (const word of ["don't", "well-known", "2027", "3.14", "1,000"]) {
  pts = layout("字".repeat(28) + " " + word);
  assert.ok(pts.slice(-word.length).every(([, y]) => y === pts.at(-1)[1] && y > pts[0][1]),
    `${word} wraps whole`);
}
pts = layout("字".repeat(27) + "（hello");
assert.ok(pts.slice(-6).every(([, y]) => y === pts.at(-1)[1] && y > pts[0][1]),
  "opening bracket wraps with the whole word it opens");
pts = layout("a".repeat(60));
assert.equal(ctx.drawn.length, 60, "overlong word still fully drawn");
assert.ok(pts.at(-1)[1] > pts[0][1], "overlong word breaks across lines");
pts = layout("字".repeat(28) + "乙丙");
assert.ok(pts.at(-2)[1] === pts[0][1] && pts.at(-1)[1] > pts[0][1],
  "CJK characters still break per glyph");
pts = layout("字".repeat(29) + " 乙");
assert.equal(pts.at(-1)[0], pts[0][0],
  "space at the wrap point does not indent the new line");
pts = layout("字".repeat(29) + "   乙");
assert.equal(pts.at(-1)[0], pts[0][0],
  "a run of spaces at the wrap point does not indent the new line");
pts = layout("甲\n  乙");
assert.ok(pts.at(-1)[0] > pts[0][0],
  "explicit indent after a line break is preserved");

console.log("OK: font loading, upload failure handling, seeded jitter, page overflow warning, grapheme clusters, tab/line-separator whitespace, line-start punctuation, line-end opening punctuation, whole-word wrap");
