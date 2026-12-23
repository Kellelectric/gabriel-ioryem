import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const detailed = [
  "residential-electrical-installation",
  "hybrid-solar-battery-storage",
  "commercial-electrical-upgrade",
  "industrial-machinery-power",
  "cctv-access-control",
  "electrical-fault-power-quality",
  "smart-building-automation",
  "generator-automatic-transfer"
];
const existingVerification = ["earthing-surge-protection", "ev-charging-infrastructure"];

for (const slug of [...detailed, ...existingVerification]) {
  test("study says what goes wrong, what gets tested and what to ask: " + slug, async () => {
    const html = await readFile(new URL("../projects/" + slug + "/index.html", import.meta.url), "utf8");
    assert.match(html, /class="engineering-checks"/);
    assert.match(html, /What I need to know first/);
    assert.match(html, /What gets tested before handover/);
    assert.match(html, /Three things to ask any installer/);
    assert.match(html, /your actual site/);
    assert.match(html, /not one client’s project/);
    // textbook phrases that should not creep back
    assert.doesNotMatch(html, /Intended outcome|Key engineering considerations|Design basis|appropriate approach/);
  });
}
