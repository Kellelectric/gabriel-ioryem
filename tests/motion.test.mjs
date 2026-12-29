import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const read = file => readFile(new URL("../" + file, import.meta.url), "utf8");
const slugs = (await readdir(new URL("../projects/", import.meta.url), { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
const inner = ["404.html", "cv/index.html", "engineering-tools/index.html", "projects/index.html", ...slugs.map(s => `projects/${s}/index.html`)];

test("every page loads the same motion files at the same version", async () => {
  const pages = await Promise.all(["index.html", ...inner].map(read)), kit = await Promise.all(["assets/motion.js", "assets/inner.js"].map(read));
  for (const file of ["motion.css", "cross.js"]) { const v = new Set(pages.map(p => p.match(new RegExp(`/assets/${file.replace(".", "\\.")}\\?v=\\d+`))?.[0])); assert.equal(v.size, 1, file); assert.ok(![...v].includes(undefined), file); }
  assert.equal(new Set(kit.map(k => k.match(/motion-kit\.js\?v=\d+/)[0])).size, 1);
  for (const p of pages.slice(1)) assert.match(p, /<script type="module" src="\/assets\/inner\.js\?v=\d+"><\/script>/);
});

test("starting states that hide something only exist where motion is allowed, and never on paper", async () => {
  const inner = await read("assets/inner.css"), motion = await read("assets/motion.css");
  assert.doesNotMatch(inner.slice(0, inner.indexOf("prefers-reduced-motion:no-preference")), /opacity:0|opacity:\./);
  assert.match(motion, /@media print\{\s*\.row-in,[^}]*opacity:1!important/);
  assert.match(motion, /no-preference\)\{\s*@view-transition/);
});

test("calculator numbers stay in the browser until the visitor sends them", async () => {
  const [js, home, page] = await Promise.all(["assets/inner.js", "assets/home.js", "engineering-tools/index.html"].map(read));
  assert.match(js, /sessionStorage\.setItem\("note"/); assert.match(js, /link\.href = "\/#contact"/);
  assert.match(home, /sessionStorage\.removeItem\("note"\)/);
  assert.match(page, /Nothing you type leaves your device unless you send it to me\./);
});
