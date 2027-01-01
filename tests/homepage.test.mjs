import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { momentAt, officeAt, planFor } from "../assets/home-model.mjs";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const html = await read("index.html"), css = await read("assets/home.css"), js = await read("assets/home.js"), scene = await read("assets/house.js");
const gz = text => gzipSync(text, { level: 9 }).length;

test("the headline, the name and the facts are plain text in the page", () => {
  assert.match(html, /<h1 id="hero-title">They’ll take the light\. Not yours\.<\/h1>/);
  assert.match(html, /I’m Gabriel Ioryem, an electrical engineer in Abuja/);
  assert.match(html, /since 2010/); assert.match(html, /15\+ years/);
  assert.doesNotMatch(html, /20\+? years|two decades/i, "experience is never overstated");
});

test("project references name places without claiming scope", () => {
  for (const name of ["Paradise Phase 1", "Drol Apartments", "CBN Multipurpose Cooperative"]) assert.ok(html.includes(name));
  assert.equal((html.slice(html.indexOf('id="named"'), html.indexOf('id="approach"')).match(/<li><strong>[^<]+<\/strong> <span>[^<]+<\/span><p>[^<]{40,}<\/p><\/li>/g) || []).length, 3);
  assert.match(html, /The house is a computer model, not a client’s home/, "a picture this real must say what it is");
});

test("every in-page link has a target", () => {
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.match(html, new RegExp('id="' + id + '"'), id);
});

test("the power switch is a real toggle and its answer is announced", () => {
  assert.match(html, /<button type="button" class="switch" id="take" aria-pressed="false">/);
  assert.match(html, /id="answer" role="status"/);
  assert.match(js, /setAttribute\("aria-pressed", String\(cut\)\)/);
});

test("the first picture comes first and the moving scene starts after the page", async () => {
  for (const file of ["w0.webp", "r0.avif"]) assert.ok(html.includes(`rel="preload" href="/assets/house/${file}"`), file);
  assert.match(html, /type="image\/avif" srcset="\/assets\/house\/r0\.avif"><source media="[^"]+" srcset="\/assets\/house\/t0\.webp">/, "phones without AVIF still get a tall picture");
  assert.match(js, /addEventListener\("load", startScene\)/, "the scene never blocks the page");
  assert.match(js, /saveData/, "data saver keeps the pictures");
  const { files } = await import("../assets/house.js");
  for (const shape of ["w", "t", "r"]) {
    let total = 0;
    for (let n = 0; n < 6; n++) for (const f of new Set(files(shape, n))) { const { size } = await stat(new URL(".." + f, import.meta.url)); total += size; assert.ok(size < 190000, f); }
    assert.ok(total < 1700000, `one visitor downloads one shape: ${shape} is ${total}`);
  }
});

test("the camera flies between every stop, and each flight is one file with its frames, depth and ends", async () => {
  const { cameraAt } = await import("../assets/house.js");
  for (const shape of ["t", "w"]) {
    let total = 0;
    for (let c = 0; c < 5; c++) {
      const buf = await readFile(new URL(`../assets/house/fly-${shape}${c}.bin`, import.meta.url)), size = buf.readUInt32LE(0), head = JSON.parse(buf.subarray(4, 4 + size)), at = head.frames.map(f => f[0]);
      total += buf.length; assert.equal(at[0], 0); assert.equal(at.at(-1), head.n); assert.equal(buf.length, 4 + size + head.frames.reduce((s, f) => s + f[2] + f[3], 0), `${shape}${c} is whole`);
      for (let i = 1; i < at.length; i++) assert.ok(at[i] - at[i - 1] <= 2, `${shape}${c} has no gap at ${at[i]}`);
      const end = cameraAt(shape, c, 1).p, next = c < 4 ? cameraAt(shape, c + 1, 0).p : end; end.forEach((x, i) => assert.ok(Math.abs(x - next[i]) < 1e-6, "one flight ends where the next begins"));
    }
    assert.ok(total < 4600000, `${shape} flights are ${total}`);
  }
});

test("download budgets", () => {
  assert.ok(gz(html) < 12400, "html"); assert.ok(gz(css) < 8000, "css"); assert.ok(gz(js) < 6000, "js"); assert.ok(gz(scene) < 12000, "scene");
});

test("reduced motion is respected by the styles and the scene", () => {
  assert.match(css, /prefers-reduced-motion:reduce/); assert.match(js, /still: reduced\.matches/);
});

test("the night runs forward from dusk to sunrise", () => {
  assert.equal(momentAt(0).clock, "18:52"); assert.equal(momentAt(1).clock, "19:12"); assert.equal(momentAt(3).clock, "02:15"); assert.equal(momentAt(5).clock, "06:20");
  assert.equal(momentAt(0).source, "On the grid"); assert.match(momentAt(0, true).source, /Grid off/);
  assert.match(momentAt(3).source, /Generator/); assert.match(momentAt(5).source, /Solar/);
  assert.equal(momentAt(-3).clock, "18:52"); assert.equal(momentAt(99).clock, "06:20");
});

test("backup planner arithmetic", () => {
  const fridge = { name: "Fridge", watts: 150, duty: .45, fixedHours: 0 }, pump = { name: "Water pump", watts: 1100, duty: 0, fixedHours: .5 };
  const p = planFor([fridge, pump], 8);
  assert.equal(p.watts, 1250);
  assert.ok(Math.abs(p.useKwh - (.15 * .45 * 8 + 1.1 * .5)) < 1e-9);
  assert.ok(Math.abs(p.kvaRaw - 1250 * 1.25 / .8 / 1000) < 1e-9); assert.equal(p.kva, 2);
  assert.ok(Math.abs(p.kwhRaw - p.useKwh / .9 / .8) < 1e-9); assert.equal(p.kwh, 2);
  assert.equal(planFor([], 8).kva, 0);
  assert.match(html, /has to be checked against the real equipment/, "the estimate is presented as a starting point");
});

test("the message goes through the visitor's own WhatsApp or email", () => {
  assert.match(js, /https:\/\/wa\.me\/2348140205895\?text=/); assert.match(js, /mailto:gabrielioryem@kellelectricals\.com/);
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|sendBeacon/); assert.match(html, /Nothing is sent until you press send there/);
  assert.match(html, /href="tel:\+2348140205895"/);
  assert.match(html, /id="brief-error" role="alert"/);
});

test("a visit starts at the top, and only links from this site may open further down", () => {
  assert.match(html, /history\.scrollRestoration = "manual"/);
  assert.match(html, /document\.referrer\.indexOf\(location\.origin \+ "\/"\) === 0/);
  assert.ok(html.indexOf("scrollRestoration") < html.indexOf('rel="stylesheet"'), "it runs before the page is drawn");
});

test("sound is off until asked for, and no audio files are shipped", () => {
  assert.match(html, /id="sound" aria-pressed="false">Turn sound on/);
  assert.doesNotMatch(html, /<audio|autoplay/); assert.match(js, /await import\("\/assets\/home-sound\.js/);
});

test("reviews are quoted with their author and source, and link to where they were posted", () => {
  const section = html.slice(html.indexOf('id="reviews"'), html.indexOf('id="contact"'));
  assert.equal((section.match(/<blockquote>/g) || []).length, (section.match(/<figcaption>[^<]+, on (Google|Trustpilot)/g) || []).length);
  assert.match(section, /kellelectricals\.com\/testimonials/); assert.match(section, /reviews of Kell Electricals/, "the rating is attributed to the company");
});

test("every problem leads to a topic the form understands", () => {
  const topics = new Set([...html.matchAll(/data-part="([^"]+)"/g)].map(m => m[1])), asks = [...html.matchAll(/data-ask="([^"]+)"/g)].map(m => m[1]);
  assert.ok(asks.length >= 5); for (const a of asks) assert.ok(topics.has(a), a);
});

test("finished jobs are shown with described photos, and the before and after can be moved from the keyboard", async () => {
  const work = html.slice(html.indexOf('id="work"'), html.indexOf('id="named"')), pictures = [...work.matchAll(/<img[^>]*src="([^"?]+)[^>]*alt="([^"]*)"/g)];
  assert.equal(pictures.length, 11);
  for (const [, src, alt] of pictures) { assert.ok(alt.length >= 20, src); assert.ok((await stat(new URL(".." + src, import.meta.url))).size < 150000, src); }
  assert.match(work, /<input type="range"[^>]*aria-label="[^"]{20,}"/); assert.match(js, /aria-valuetext/);
});

test("green and light sections take turns down the page", () => {
  const dark = new Set(["night", "problems", "work", "plan", "reviews"]), order = [...html.matchAll(/<section class="([\w-]+)/g)].map(m => dark.has(m[1]));
  assert.equal(order.length, 10); order.forEach((d, i) => assert.equal(d, i % 2 === 0, "section " + (i + 1)));
});

test("the form is four labelled steps that all show when scripts are off", () => {
  const form = html.slice(html.indexOf('id="brief"'), html.indexOf("</form>"));
  assert.equal((form.match(/<fieldset class="step"><legend/g) || []).length, 4); assert.doesNotMatch(form, /<fieldset[^>]*hidden/);
  assert.match(form, /href="tel:\+2347240885271"/, "an emergency skips the form");
});

test("visitors learn about the inspection fee and the area covered before they get in touch", async () => {
  const fees = html.slice(html.indexOf('id="fees"'), html.indexOf('id="work"')), contact = html.slice(html.indexOf('id="contact"'));
  for (const part of [fees, contact]) { assert.match(part, /Abuja/); assert.match(part, /fee/); assert.match(part, /₦10,000/); assert.match(part, /₦40,000/); }
});

test("office hours follow Abuja time, whatever the visitor's clock says", () => {
  const at = iso => officeAt(new Date(iso));
  assert.deepEqual(at("2027-01-04T07:00:00Z"), { open: true, text: "Office hours today run until 5 pm" });
  assert.equal(at("2027-01-04T15:59:00Z").open, true);
  assert.equal(at("2027-01-04T16:00:00Z").open, false);
  assert.match(at("2027-01-04T06:59:00Z").text, /start at 8 am today/);
  assert.match(at("2027-01-09T13:59:00Z").text, /until 3 pm/);
  assert.match(at("2027-01-09T08:00:00Z").text, /start at 10 am today/);
  assert.match(at("2027-01-10T11:00:00Z").text, /closed now/);
});

test("motion is optional: it needs no script to read the page and respects reduced motion", async () => {
  const { readFile } = await import("node:fs/promises");
  const [css, js, html] = await Promise.all(["assets/motion.css", "assets/motion.js", "index.html"].map(f => readFile(new URL("../" + f, import.meta.url), "utf8")));
  assert.ok(css.indexOf("prefers-reduced-motion:no-preference") < css.indexOf(".row-in{opacity:0"), "hidden starting states only exist where motion is allowed");
  assert.match(js, /if \(!still\)/);
  assert.doesNotMatch(html, /row-in|lamp-in|words-in/);
  const kit = await readFile(new URL("../assets/motion-kit.js", import.meta.url), "utf8"); assert.match(kit, /if \(--left < 1\) rest\(\)/, "lists that move by themselves come to rest"); assert.match(kit, /isTrusted && rest\(\)/, "a choice stops them"); assert.doesNotMatch(kit + html + css, /"Pause"|class="pause"|\.pause/);
});

test("every problem people call about has its own photographic picture, labelled as a model", async () => {
  const part = html.slice(html.indexOf('id="problems-title"'), html.indexOf('id="fees"'));
  assert.match(part, /The pictures are computer models, not photos of clients’ sites/);
  const names = [...part.matchAll(/src="\/assets\/calls\/(\w+)-1100\.webp"/g)].map(m => m[1]);
  assert.equal(names.length, 6); assert.equal(new Set(names).size, 6);
  for (const n of names) for (const end of [".webp", "-1100.webp"]) assert.ok((await stat(new URL("../assets/calls/" + n + end, import.meta.url))).size < 190000, n + end);
});
