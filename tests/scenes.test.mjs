import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, readdir, stat } from "node:fs/promises";
import { MOST, cable, frame, glow, modules, panels, short, unproject } from "../assets/bench.js";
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

test("every page asks for the same version of the moving picture", async () => {
  const html = await Promise.all(pages.map(([p]) => read(p))); assert.equal(versions(html, "photo").size, 1);
});

test("the calculators' picture follows the numbers", async () => {
  const html = await read("engineering-tools/index.html"); assert.match(html, /data-bench><img src="\/assets\/bench\/still\.webp"[^>]*alt="[^"]{20,}"/); assert.match(html, /assets\/bench\.js\?v=\d+/);
  assert.equal(panels(4), 9); assert.equal(modules(11.11), 3); assert.equal(panels(.9), 2); assert.equal(modules(10), 2); assert.equal(panels(.01), 1);
  assert.deepEqual([24, 63, 400].map(cable), [0, 1, 2]); assert.equal(glow(0, 230), 1); assert.ok(glow(5.52, 230) > .9); assert.ok(glow(60, 230) < .4); assert.equal(glow(300, 230), 0);
  assert.deepEqual([5.519, 224.48, 1234.5, 250000].map(short), ["5.52", "224.5", "1,235", "250k"]);
});

test("each screen reads its figures the right way round, and every count has a view", async () => {
  const { DATA } = await import("../assets/bench/data.js");
  for (const k of Object.values(DATA.screens)) { const m = unproject(k), at = ([x, y]) => { const w = m[2] * x + m[5] * y + m[8]; return [(m[0] * x + m[3] * y + m[6]) / w, (m[1] * x + m[4] * y + m[7]) / w]; };
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((want, i) => at(k[i]).forEach((v, j) => assert.ok(Math.abs(v - want[j]) < 1e-6))); }
  for (const [name, most] of Object.entries(MOST)) { assert.equal(DATA.boxes[name].length, most); for (const box of DATA.boxes[name]) { const [x, y, z] = frame(box, .86, 1); assert.ok(z > .4 && z <= 1 && x - .43 * z > -1e-9 && x + .43 * z < 1 + 1e-9 && y - z / 2 > -1e-9 && y + z / 2 < 1 + 1e-9); } }
  let bytes = 0; for (const f of await readdir(new URL("assets/bench/", root))) bytes += (await stat(new URL("assets/bench/" + f, root))).size; assert.ok(bytes < 2600000, "pictures are " + bytes);
});

test("moving pictures respect reduced motion and data saver", async () => {
  const js = await read("assets/photo.js"); assert.match(js, /if \(reduced\.matches\) return plain\(\)/); assert.match(js, /saveData/);
  const bench = await read("assets/bench.js"); assert.match(bench, /still = reduced\.matches/); assert.match(bench, /saveData/);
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
