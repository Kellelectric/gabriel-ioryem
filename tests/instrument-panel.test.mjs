import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const js = await readFile(new URL("../assets/portfolio.js", import.meta.url), "utf8");

test("hero headline states who, where and since when, and keeps one h1", () => {
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  assert.equal(h1, "Electrical engineer. Abuja. Since 2010.");
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
});

test("main breaker is an accessible switch described by the panel hint", () => {
  const breaker = html.match(/<button[^>]*id="breaker"[^>]*>/)[0];
  assert.match(breaker, /role="switch"/);
  assert.match(breaker, /aria-checked="false"/);
  assert.match(breaker, /aria-describedby="panel-hint"/);
  assert.match(html, /id="panel-hint"/);
  assert.match(html, /id="panel-count"[^>]*aria-live="polite"/);
});

test("every panel switch is a labelled toggle that maps to a brief option", () => {
  const switches = [...html.matchAll(/<button type="button" class="sw" data-part="([^"]+)" aria-pressed="false">([\s\S]*?)<\/button>/g)];
  assert.equal(switches.length, 6, "six systems are offered");
  for (const [, part, body] of switches) {
    assert.ok(body.replace(/<[^>]*>/g, "").trim().length > 3, part + " has visible text");
    assert.match(html, new RegExp('class="lead-option" data-value="[^"]+" data-part="' + part + '"'), part + " exists in the brief");
    assert.match(html, new RegExp('<g class="iso-part" data-part="' + part + '"'), part + " is drawn on the building");
  }
});

test("panel and brief share one state and the drawing is not duplicated in markup", () => {
  assert.equal((html.match(/<svg class="iso"/g) ?? []).length, 1, "one building drawing in the markup");
  assert.match(js, /cloneNode\(true\)/);
  assert.match(js, /\.lead-option\[data-part="' \+ button\.dataset\.part/);
  assert.doesNotMatch(js, /disabled = !on/, "switches are never dead controls");
  assert.match(js, /panelSwitches\.forEach\(button => button\.addEventListener\("click", \(\) => \{\s*closeBreaker\(\)/, "choosing a system also closes the main breaker");
});

test("panel never traps focus or hides content from keyboard users", () => {
  assert.doesNotMatch(html, /<button[^>]*class="sw"[^>]*tabindex="-1"/);
  assert.match(html, /<a href="#contact" class="btn-primary panel-go"/);
});

test("palette: forest, ivory and copper, a dark glass header and a copper call to action", async () => {
  const css = await readFile(new URL("../assets/executive.css", import.meta.url), "utf8");
  const site = await readFile(new URL("../assets/site.css", import.meta.url), "utf8");
  for (const [token, value] of [["--forest", "#13322c"], ["--copper", "#d9925a"], ["--forest-deep", "#0a1f1b"]]) {
    assert.match(css, new RegExp(token + ":" + value), token + " matches the brand palette in executive.css");
  }
  assert.match(site, /--copper:#d9925a/);
  assert.match(css, /\.site-header\{background:rgba\(10,31,27/);
  assert.match(html, /<\/nav>\s*<a href="#contact" class="nav-contact"/, "the call to action sits outside the pill navigation");
});

test("focus rings are two-tone so they show on dark and light surfaces", async () => {
  for (const name of ["executive.css", "site.css", "cv.css"]) {
    const css = await readFile(new URL("../assets/" + name, import.meta.url), "utf8");
    assert.match(css, /outline:3px solid #13322c;outline-offset:2px;box-shadow:0 0 0 6px #d9925a/, name + " uses the two-tone focus ring");
  }
});

test("hero chips are fact-based and decorative badges are hidden from assistive technology", () => {
  const chips = [...html.matchAll(/<ul class="hero-chips[^"]*" aria-label="Services">([\s\S]*?)<\/ul>/g)][0][1];
  assert.deepEqual([...chips.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]), ["Installations", "Solar &amp; storage", "Generators", "Smart buildings"]);
  for (const chip of html.matchAll(/<span class="float-chip[^>]*>/g)) assert.match(chip[0], /aria-hidden="true"/);
});

test("load chart is labelled as an illustration and described for assistive technology", () => {
  assert.match(html, /<small>Illustration, not measured data<\/small>/);
  assert.match(html, /<svg class="chart" id="chart"[^>]*role="img" aria-label="Illustrative daily load profile"/);
  assert.match(js, /setAttribute\("aria-label", "Illustrative daily load profile\. " \+ text\)/);
  assert.doesNotMatch(html, /Daily load profile[\s\S]{0,200}\d+\s?%/, "no invented percentages");
});

test("expertise diagram is an ordered, linked list and its conductors are decorative", async () => {
  const diagram = html.match(/<ul class="sld[^>]*>([\s\S]*?)<\/ul>/)[1];
  const nodes = [...diagram.matchAll(/<li class="sld-node[\s\S]*?<\/li>/g)].map(match => match[0]);
  assert.equal(nodes.length, 6, "six disciplines");
  for (const node of nodes) {
    assert.match(node, /<h3>[^<]+<\/h3>/);
    assert.match(node, /<a href="\/projects\/[a-z-]+\/">Read the study<span class="sr-only">: [^<]+<\/span>/, "each link names its study");
  }
  for (const feed of diagram.matchAll(/<i class="feed"[^>]*>/g)) assert.match(feed[0], /aria-hidden="true"/);
});
