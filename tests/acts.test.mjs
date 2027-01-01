import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { LONG, STORIES, SUBJECT, aim, go } from "../assets/acts.js";
import { BATTERY, PLACES, wire } from "../assets/plan.js";
import { lean } from "../assets/deck.js";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const size = async path => (await stat(new URL("../" + path, import.meta.url))).size;
const home = await read("index.html");

test("every problem picture has a story, and every story has its pictures", async () => {
  const named = [...home.matchAll(/<img data-act="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual([...named].sort(), Object.keys(STORIES).sort());
  for (const name of named) {
    const { strip, over = [] } = STORIES[name];
    if (strip) assert.ok(await size(`assets/calls/${name}-act.webp`) < 330000, name);
    for (const o of over) for (const end of [".webp", "-1100.webp"]) assert.ok(await size(`assets/calls/${o}${end}`) < 190000, o + end);
  }
});

test("lights in the stories swell and sink, they never flash", () => {
  // no light may change by more than a tenth in one frame at 60 frames a second, and none may turn more than twice
  for (const name of ["pump", "dim"]) {
    const at = t => STORIES[name].veil(t)[0]; let turns = 0, way = 0;
    for (let t = 1 / 60; t <= LONG; t += 1 / 60) {
      const step = at(t) - at(t - 1 / 60); assert.ok(Math.abs(step) < .1, `${name} at ${t.toFixed(2)} s`);
      if (Math.abs(step) > 1e-6) { const now = Math.sign(step); if (way && now !== way) turns++; way = now; }
    }
    assert.ok(turns <= 2, name);
  }
});

test("each story starts at its beginning and rests on the moment that explains the problem", () => {
  assert.equal(STORIES.breaker.frame(0), 0); assert.equal(Math.round(STORIES.breaker.frame(LONG)), 5, "the breaker ends tripped");
  assert.equal(STORIES.battery.frame(0), 0); assert.equal(STORIES.battery.frame(LONG), 6, "the battery ends nearly empty");
  assert.equal(STORIES.diesel.frame(0), 0); assert.equal(STORIES.diesel.frame(LONG), 11, "the tank ends nearly empty");
  assert.equal(STORIES.pump.veil(0)[0], 0); assert.ok(STORIES.pump.veil(4)[0] > .99, "the power goes off"); assert.ok(STORIES.pump.veil(LONG)[0] < .01, "and comes back");
  assert.ok(STORIES.dim.veil(2.6)[0] > STORIES.dim.veil(LONG)[0] && STORIES.dim.veil(LONG)[0] > .3, "the lamp sinks and only partly recovers");
  for (const [, , , from] of STORIES.build.runs) assert.equal(go(LONG, from + 2.6, .9), 1, "every cable is in before the picture rests");
  for (let t = 0; t <= LONG; t += .05) for (const n of ["breaker", "battery", "diesel"]) { const f = STORIES[n].frame(t); assert.ok(f >= -1e-9 && f <= STORIES[n].strip[4] - 1 + 1e-9, n); }
});

test("the close view on a phone keeps the moving part in the picture", () => {
  for (const [n, { near, strip }] of Object.entries(STORIES)) {
    if (!near) continue; const [x, y, z] = near, [sx, sy, w, h] = strip, edge = c => Math.min(1 - .5 / z, Math.max(.5 / z, c)), cx = edge(x), cy = edge(y), mx = (sx + w / 2) / 1800, my = (sy + (n === "battery" ? 150 : h / 2)) / 1130;
    assert.ok(Math.abs(mx - cx) < .5 / z && Math.abs(my - cy) < .5 / z, n);
  }
});

test("the subject of every picture stays in view at any window shape", () => {
  for (const [n, s] of Object.entries(SUBJECT)) for (const [w, h] of [[700, 1050], [755, 980], [920, 900], [1230, 950], [1600, 900]]) {
    const seen = Math.min(1, w / (h * 1800 / 1130)), at = (s - aim(s, w, h) / 100 * (1 - seen)) / seen; assert.ok(at > .4 && at < .9, `${n} at ${w} x ${h}: ${at.toFixed(2)}`);
  }
});

test("every choice in the planner is wired to a place inside the picture", () => {
  const group = home.slice(home.indexOf('<div class="words"')), names = [...group.slice(0, group.indexOf("</div>")).matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map(m => m[1]);
  assert.deepEqual([...names].sort(), Object.keys(PLACES).sort());
  for (const [n, [x, y]] of Object.entries(PLACES)) { assert.ok(x > BATTERY[0] && x < 1720 && y > 0 && y < 968, n); assert.ok(wire([x, y]).startsWith("M" + BATTERY), n); }
});

test("every study card has depth for both of its pictures", async () => {
  for (const html of [home, await read("projects/index.html")]) {
    const cards = [...html.matchAll(/\/assets\/cards\/([\w-]+?)-(wide|tall)\.webp/g)]; assert.ok(cards.length >= 20);
    for (const [, slug, shape] of cards) assert.ok(await size(`assets/cards/${slug}-${shape}-deep.webp`) < 5000, slug);
  }
  assert.ok(lean(0) > 0 && lean(1) < 0 && lean(.5) === 0 && Math.abs(lean(9)) <= .75);
});

test("the new pictures keep still for reduced motion and data saver", async () => {
  for (const f of ["assets/acts.js", "assets/deck.js"]) { const js = await read(f); assert.match(js, /prefers-reduced-motion: reduce/); assert.match(js, /saveData/); }
});

test("prices and the review score are never shown counting up", async () => {
  const js = await read("assets/motion.js"), counted = js.match(/once\(\[([^\]]*)\], count\)/)[1];
  assert.doesNotMatch(counted, /packs|prices|score/);
});
