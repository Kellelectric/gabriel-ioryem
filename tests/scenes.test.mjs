import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { SHOTS, bench } from "../assets/scenes.js";

const root = new URL("../", import.meta.url), read = path => readFile(new URL(path, root), "utf8");
const slugs = (await readdir(new URL("projects/", root), { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
const pages = [...slugs.map(s => [`projects/${s}/index.html`, s]), ["projects/index.html", "studies"], ["cv/index.html", "cv"], ["404.html", "lost"], ["engineering-tools/index.html", "bench"]];

for (const [path, name] of pages) test("3D scene with a picture behind it: " + path, async () => {
  const html = await read(path);
  assert.match(html, new RegExp(`data-scene="${name}"[^>]*><img src="/assets/studies/${name}\\.webp(\\?v=\\d+)?"[^>]*alt="[^"]{20,}"`));
  assert.match(html, /assets\/scene\.js\?v=\d/);
  assert.ok(name === "bench" || SHOTS[name], "scene is defined");
  for (const end of [".webp", "-900.webp"]) await access(new URL(`assets/studies/${name}${end}`, root));
});

test("every page asks for the same version of the 3D files", async () => {
  const text = (await Promise.all([...pages.map(([p]) => read(p)), read("assets/scene.js"), read("assets/home.js")])).join("");
  for (const file of ["scene", "scenes", "night"]) assert.equal(new Set(text.match(new RegExp(`/${file}\\.js\\?v=\\d+`, "g"))).size, 1, file);
});

test("the bench counts whole panels and battery modules", () => {
  Object.assign(bench.now, { kwp: 4, kwh: 11.11 }); assert.equal(bench.panels(), 9); assert.equal(bench.modules(), 3);
  Object.assign(bench.now, { kwp: .9, kwh: 10 }); assert.equal(bench.panels(), 2); assert.equal(bench.modules(), 2);
});

test("scenes respect reduced motion and data saver", async () => {
  const js = await read("assets/scene.js"); assert.match(js, /still: reduced\.matches/); assert.match(js, /saveData/);
});

test("every study has a closer picture, made from a camera defined beside its scene", async () => {
  const { CLOSE } = await import("../assets/scenes.js");
  assert.deepEqual(Object.keys(CLOSE).sort(), [...slugs].sort());
  for (const s of slugs) {
    assert.match(await read(`projects/${s}/index.html`), new RegExp(`<figure class="close"><img src="/assets/studies/${s}-close\\.webp(\\?v=\\d+)?"[^>]*alt="[^"]{20,}"`));
    for (const end of ["-close.webp", "-close-900.webp"]) await access(new URL(`assets/studies/${s}${end}`, root));
  }
});
