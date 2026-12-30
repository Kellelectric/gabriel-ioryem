import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const read = file => readFile(new URL("../" + file, import.meta.url), "utf8");
const slugs = (await readdir(new URL("../projects/", import.meta.url), { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
const inner = ["404.html", "cv/index.html", "engineering-tools/index.html", "projects/index.html", ...slugs.map(s => `projects/${s}/index.html`)];

test("every page loads the same motion files at the same version", async () => {
  const pages = await Promise.all(["index.html", ...inner].map(read)), kit = await Promise.all(["assets/motion.js", "assets/inner.js", "assets/map.js"].map(read));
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

test("the night map only shows jobs that are written on the page, with photos that exist", async () => {
  const [js, html] = await Promise.all(["assets/map.js", "index.html"].map(read));
  const places = [...js.matchAll(/\{ name: "([^"]+)", x: (\d+), y: (\d+)[^\n]*?job: "([^"]+)"[^\n]*/g)];
  assert.equal(places.length, 9);
  for (const [line, name, x, y] of places) {
    assert.ok(html.includes(name), name); assert.ok(x > 0 && x < 760 && y > 0 && y < 640, name);
    const img = line.match(/img: "([^"]+)", alt: "([^"]{20,})"/); if (line.includes("img:")) assert.ok(img, name); if (img) assert.ok(html.includes(`/assets/work/${img[1]}.webp`), img[1]);
  }
});

test("pictures and the name sign brighten once and never flicker", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../assets/motion.css", import.meta.url), "utf8");
  for (const name of ["strike", "tube"]) {
    const line = css.split("\n").find(l => l.includes(`@keyframes ${name}{`));
    assert.equal(line.match(/(from|to|\d+%)\{/g).length, 2, `${name} must go straight from dim to lit`);
  }
});

test("the map lights quickly and pictures are fetched ahead", async () => {
  const [map, home, page, kit] = await Promise.all(["assets/map.js", "assets/motion.js", "assets/inner.js", "assets/motion-kit.js"].map(read));
  const step = +map.match(/setTimeout\(light, i \* (\d+), i\)/)[1];
  assert.ok(step * 9 <= 2000, "all places lit within about two seconds");
  for (const js of [home, page]) assert.match(js, /^ahead\(\);$/m);
  assert.match(kit, /img\[loading=lazy\]/);
});
