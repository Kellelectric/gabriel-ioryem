import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const page = await readFile(new URL("../cv/index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../assets/cv.css", import.meta.url), "utf8");

test("CV action toolbar stacks and keeps both actions usable on narrow screens", () => {
  assert.ok(page.includes('<nav class="actions" aria-label="CV actions">'));
  assert.ok(page.includes('download-bio'));
  assert.ok(page.includes('onclick="window.print()"'));
  assert.ok(css.includes("@media(max-width:650px){\n  .actions{flex-direction:column"));
  assert.ok(css.includes(".actions>div{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))"));
  assert.ok(css.includes("min-height:44px"));
});

test("CV retains its print-specific action hiding", () => {
  assert.match(css, /@media print\{[\s\S]*\.actions,\.skip-link\{display:none!important\}/);
});
