import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("the page has one section navigation, and it marks the section being read", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const js = await readFile(new URL("../assets/portfolio.js", import.meta.url), "utf8");
  assert.doesNotMatch(html, /explore-nav|explore-track/, "no second sticky bar repeats the header links");
  assert.match(js, /querySelectorAll\("\.desktop-nav a\[href\^='#'\]"\)/);
  assert.match(js, /setAttribute\("aria-current", "location"\)/);
  assert.doesNotMatch(js, /scrollIntoView/, "tracking the section never moves the page");
});

test("project references preserve the restored editorial section and verified wording", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const css = await readFile(new URL("../assets/executive.css", import.meta.url), "utf8");
  const start = html.indexOf('<section id="references"');
  const end = html.indexOf("</section>", start);
  assert.ok(start >= 0 && end > start);
  const section = html.slice(start, end);
  assert.match(section, /A selection of project references\./);
  assert.match(section, /A small number of named project references are presented here/);
  assert.match(section, /No unverified scope, completion date, measured result or client endorsement is implied/);
  assert.match(section, /class="content-section section-light"/);
  assert.doesNotMatch(css, /\.reference-section \.section-label\{color:#fff\}/);
});

test("normal document scrolling is never locked", async () => {
  const css = await readFile(new URL("../assets/executive.css", import.meta.url), "utf8");
  const js = await readFile(new URL("../assets/portfolio.js", import.meta.url), "utf8");
  assert.ok(css.includes("html,body{min-height:100%;}"));
  assert.doesNotMatch(css, /(?:html|body)\s*\{[^}]*overflow\s*:\s*hidden/i);
  assert.doesNotMatch(js, /document\.body\.style\.overflow\s*=\s*["']hidden["']/);
});
