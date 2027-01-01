import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";

// tour.js runs on a page; here only its arithmetic is needed, so its helpers are stand-ins
const source = (await readFile(new URL("../assets/tour.js", import.meta.url), "utf8")).replace(/^import .*$/m, () => "const $ = () => null, $$ = () => [], auto = () => {}, still = true;");
const { place, wires } = await import("data:text/javascript," + encodeURIComponent(source));
const read = p => readFile(new URL("../" + p, import.meta.url), "utf8"), exists = p => stat(new URL("../" + p, import.meta.url)).then(() => true, () => false);
const attr = (s, n) => s.match(new RegExp(n + '="([^"]*)"'))?.[1];
const studies = { "cctv-access-control": 5, "commercial-electrical-upgrade": 3, "electrical-fault-power-quality": 5, "generator-automatic-transfer": 3, "hybrid-solar-battery-storage": 3, "industrial-machinery-power": 6, "residential-electrical-installation": 5, "smart-building-automation": 4 };

async function pictures(tags, where) {
  for (const t of tags) {
    for (const n of ["data-pic", "data-then"]) if (attr(t, n)) assert.ok(await exists(`assets/${attr(t, n)}.webp`), `${where}: ${attr(t, n)}`);
    const [x, y, zoom] = attr(t, "data-at").split(",").map(Number); assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1 && zoom >= 1 && zoom <= 3.2, `${where}: ${attr(t, "data-at")}`);
    for (const p of `${attr(t, "data-wire") || ""} ${attr(t, "data-dot") || ""}`.split(/[;\s]+/).filter(Boolean)) assert.ok(p.split(",").length === 2 && p.split(",").every(n => +n >= 0 && +n <= 1), `${where}: point ${p}`);
  }
}

for (const [slug, count] of Object.entries(studies)) test("the travelling picture works with a keyboard, a screen reader and no scripts: " + slug, async () => {
  const html = await read(`projects/${slug}/index.html`), tour = html.match(/<section class="tour"[\s\S]*?<\/section>/)[0];
  assert.ok(html.includes(`id="${attr(tour, "aria-labelledby")}"`), "the section is named by its heading");
  const parts = tour.match(/<li [\s\S]*?<\/li>/g); assert.equal(parts.length, count);
  const ids = parts.map(p => {
    const b = p.match(/<button ([^>]*)>([^<]+)<\/button>/); assert.match(b[1], /type="button"/); assert.match(b[1], /aria-expanded="(true|false)"/); assert.ok(b[2].trim());
    const id = attr(b[1], "aria-controls"); assert.ok(p.includes(`<div id="${id}"><p>`), "the button opens the words under it"); assert.doesNotMatch(p, /hidden/, "every part is open until the script runs"); return id;
  });
  assert.equal(new Set(ids).size, count); assert.equal((tour.match(/aria-expanded="true"/g) || []).length, 1, "one part is open to begin with");
  assert.match(tour, /computer models, not photos of clients’ sites/); assert.match(html, /tour\.js/); assert.match(html, /tour\.css/); assert.doesNotMatch(html, /-lab"|class="explorer"/, "nothing is left of the old boxes");
  await pictures(parts.map(p => p.slice(0, p.indexOf(">"))), slug);
});

test("the steps on the homepage each have a picture, labelled as a model", async () => {
  const walk = (await read("index.html")).match(/<div class="walk">[\s\S]*?<\/ol>[\s\S]*?<\/p>/)[0], steps = walk.match(/<li [^>]*>/g); assert.equal(steps.length, 6); assert.match(walk, /computer models/); await pictures(steps, "steps");
});

test("the view never leaves the picture, and wires keep its shape", () => {
  for (const [w, h] of [[362, 242], [760, 630], [700, 440]]) for (const at of [[.02, .02, 1], [.5, .5, 1.4], [.98, .9, 3]]) { const p = place(1800, 1130, w, h, at); assert.ok(p.left <= 0 && p.top <= 0 && p.left + 1800 * p.s >= w - .01 && p.top + 1130 * p.s >= h - .01, `${w}x${h} at ${at}`); }
  const c = place(2000, 1000, 800, 600, [.5, .5, 2]); assert.ok(Math.abs(c.left + 1000 * c.s - 400) < .01 && Math.abs(c.top + 500 * c.s - 300) < .01, "the part sits in the middle");
  assert.deepEqual(wires(".1,.2 .3,.4; .5,.5 .5,1", 2000, 1000), ["M100.0 100.0 L300.0 200.0", "M500.0 250.0 L500.0 500.0"]); assert.deepEqual(wires("", 10, 10), []);
});

test("the travelling picture stays still for reduced motion", async () => { assert.match(await read("assets/tour.css"), /prefers-reduced-motion:reduce/); assert.match(await read("assets/tour.js"), /if \(!still\) auto\(/); });
