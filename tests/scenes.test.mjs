import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, readdir, stat } from "node:fs/promises";
import { bench } from "../assets/scenes.js";
import { LIFE } from "../assets/photo.js";

const root = new URL("../", import.meta.url), read = path => readFile(new URL(path, root), "utf8");
const slugs = (await readdir(new URL("projects/", root), { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
const pages = [...slugs.map(s => [`projects/${s}/index.html`, s]), ["projects/index.html", "studies"], ["cv/index.html", "cv"], ["404.html", "lost"]];
const versions = (texts, file) => new Set(texts.join("").match(new RegExp(`/${file}\\.js\\?v=\\d+`, "g")));

for (const [path, name] of pages) test("moving picture with a still one behind it: " + path, async () => {
  const html = await read(path), [, tag, img] = html.match(new RegExp(`<[a-z]+ [^>]*(data-photo="${name}"[^>]*)>(<img [^>]*>)`)) || [];
  assert.ok(tag, "has a moving picture"); assert.match(img, /alt="[^"]{20,}"/); assert.ok(LIFE[name], "its light is defined");
  assert.match(html, /<script type="module" src="\/assets\/photo\.js\?v=\d+"/); assert.doesNotMatch(html, /scene\.js/);
  const files = (tag + img).match(/\/assets\/[a-z0-9/-]+\.webp/g); assert.ok(files.length >= 2);
  for (const f of files) assert.ok((await stat(new URL("." + f, root))).size < 260000, f);
});

test("every page asks for the same version of the moving picture and 3D files", async () => {
  const html = await Promise.all(pages.map(([p]) => read(p))); assert.equal(versions(html, "photo").size, 1);
  const tools = [await read("engineering-tools/index.html"), await read("assets/scene.js")]; for (const f of ["scene", "scenes", "night"]) assert.equal(versions(tools, f).size, 1, f);
});

test("the calculators keep their bench, with a picture behind it", async () => {
  assert.match(await read("engineering-tools/index.html"), /data-scene="bench"[^>]*><img src="\/assets\/studies\/bench\.webp\?v=\d+"[^>]*alt="[^"]{20,}"/);
  for (const end of [".webp", "-900.webp"]) await access(new URL("assets/studies/bench" + end, root));
  Object.assign(bench.now, { kwp: 4, kwh: 11.11 }); assert.equal(bench.panels(), 9); assert.equal(bench.modules(), 3);
  Object.assign(bench.now, { kwp: .9, kwh: 10 }); assert.equal(bench.panels(), 2); assert.equal(bench.modules(), 2);
});

test("moving pictures respect reduced motion and data saver", async () => {
  const js = await read("assets/photo.js"); assert.match(js, /if \(reduced\.matches\) return plain\(\)/); assert.match(js, /saveData/);
  assert.match(await read("assets/scene.js"), /still: reduced\.matches/);
});

test("every study has a closer picture that moves as the page passes it", async () => {
  for (const s of slugs) {
    assert.match(await read(`projects/${s}/index.html`), new RegExp(`<figure class="close" data-photo="close" data-deep="/assets/photo/${s}-close-deep\\.webp"><img src="/assets/photo/${s}-close\\.webp"[^>]*alt="[^"]{20,}"`));
    for (const end of ["-close.webp", "-close-900.webp", "-close-deep.webp"]) await access(new URL(`assets/photo/${s}${end}`, root));
  }
});

test("the car models are credited wherever they appear, and nowhere is a car file left uncompressed", async () => {
  const [home, list, ev] = await Promise.all(["index.html", "projects/index.html", "projects/ev-charging-infrastructure/index.html"].map(read));
  for (const page of [home, list, ev]) { assert.match(page, /a48a8c4ac4474c47b8ddf5bba754db40[^>]*>Audi e-Tron GT<\/a> by gbarzu/); assert.match(page, /creativecommons\.org\/licenses\/by\/4\.0/); }
  assert.match(home, /119c5e10733142b197aa53b86f6aeb04[^>]*>Mercedes E Class W212<\/a> by better_peter/);
  const car = await readFile(new URL("assets/house/car.bin", root)); assert.deepEqual([...car.subarray(0, 2)], [0x1f, 0x8b]); assert.ok(car.length < 600000);
});

test("every picture, style and script a page asks for exists", async () => {
  for (const page of [...pages.map(([p]) => p), "index.html", "engineering-tools/index.html"]) for (const [, f] of (await read(page)).matchAll(/["' (](\/assets\/[\w./-]+\.\w+)/g)) await assert.doesNotReject(access(new URL("." + f, root)), `${page} asks for ${f}`);
});
