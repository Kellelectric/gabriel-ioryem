// The night map in "Work we've done". A cable leaves the office in Gwarinpa and lights each place Kell Electricals has worked.
// Everything it says is also written elsewhere on the page, so the page is complete without it.
import { $, $$, auto, once, still } from "/assets/motion-kit.js?v=4";

// x and y are the real positions (OpenStreetMap), north up, on a 760 by 640 drawing. "wire" runs from the place before it.
export const PLACES = [
  { name: "Gwarinpa", x: 104, y: 128, side: "above", wire: "", year: "2023", job: "Smart apartments", text: "Electrical finishing, home automation and security for the building. Our office is in Gwarinpa too.", img: "gwarinpa-living-room", alt: "A living room with a black marble television wall and a crystal chandelier" },
  { name: "Kado", x: 207, y: 210, side: "right", wire: "M104 128V194Q104 210 120 210H207", year: "2026", job: "Backup power for a duplex", text: "Two 12 kVA hybrid inverters and 60 kWh of lithium batteries.", img: "kado-inverters-700", alt: "Two hybrid inverters on a wall above lithium batteries" },
  { name: "Life Camp", x: 144, y: 308, side: "right", wire: "M207 210V292Q207 308 191 308H144", year: "2023", job: "Paradise Phase 1", text: "A whole estate: conduit, wiring, fittings and the copper pipework for the air conditioning." },
  { name: "Kuje", x: 70, y: 560, side: "right", far: true, wire: "M144 308V544Q144 560 128 560H70", year: "2025", job: "A new building, wired", text: "Wiring, fittings and a 200 amp changeover board. Kuje is further out than this map shows.", img: "kuje-board", alt: "An electrician fixing a dark mounting board to a wall" },
  { name: "Jahi", x: 301, y: 116, side: "right", wire: "M207 210H285Q301 210 301 194V116", year: "2020 and 2023", job: "Drol Apartments", text: "We wired the building in 2020. The same client called us back in 2023 for solar and batteries." },
  { name: "Katampe Extension", x: 279, y: 58, side: "right", wire: "M301 116V74Q301 58 285 58H279", year: "2026", job: "From the pipes to the lights", text: "All the piping, wiring and finished lighting in one building.", img: "katampe-ceiling", alt: "A stepped ceiling with black track lighting and crossing light lines" },
  { name: "Wuse 2", x: 490, y: 292, side: "right", wire: "M207 210V276Q207 292 223 292H490", year: "2026", job: "A house turned into a factory", text: "New switchgear, panels and main cables, sized floor by floor for production machines.", img: "factory-after-700", alt: "A row of new electrical panels with indicator lights" },
  { name: "Garki II", x: 570, y: 470, side: "left", wire: "M490 292V454Q490 470 506 470H570", year: "2022 to 2023", job: "CBN Multipurpose Cooperative", text: "Conduit piping, wiring, fittings and finishing across the cooperative’s building." },
  { name: "Guzape", x: 635, y: 547, side: "left", wire: "M570 470V531Q570 547 586 547H635", year: "2026", job: "Automated curtains", text: "Fitted as part of a smart home.", img: "guzape-curtains", alt: "Floor-length curtains drawn under a row of ceiling spotlights" }
];

const host = $("#map");
if (host) {
  // small unlit windows, always the same ones; those near a lit place come on with it
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const homes = Array.from({ length: 260 }, () => { const x = 16 + rnd() * 728, y = 16 + rnd() * 608; let near = 0, best = 1e9; PLACES.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < best) { best = d; near = i; } }); return { x, y, near: best < 78 ? near : -1, s: rnd() > .7 ? 5 : 3.4 }; });
  host.innerHTML = `<h3 class="closer" id="map-title">Where we’ve left the lights on</h3>
<div class="map-in"><div class="map-view">
<svg viewBox="0 0 760 640" aria-hidden="true">${homes.map(h => `<rect class="home" data-near="${h.near}" x="${h.x.toFixed(0)}" y="${h.y.toFixed(0)}" width="${h.s}" height="${h.s}"/>`).join("")}${PLACES.map(p => p.wire ? `<path class="duct" d="${p.wire}"/>` : "").join("")}${PLACES.map((p, i) => p.wire ? `<path class="wire" data-i="${i}" pathLength="100" d="${p.wire}"/><path class="spark" data-i="${i}" pathLength="100" d="${p.wire}"/>` : "").join("")}</svg>
<div role="group" aria-labelledby="map-title">${PLACES.map((p, i) => `<button type="button" class="pin ${p.side}" data-i="${i}" aria-pressed="false" style="left:${(p.x / 7.6).toFixed(2)}%;top:${(p.y / 6.4).toFixed(2)}%"><i></i><span>${p.name}${p.far ? " ↙" : ""}</span></button>`).join("")}</div>
</div><div class="map-card"></div></div>
<p class="map-note">A drawing, north at the top. Places are approximate, from OpenStreetMap, and never show a client’s address.</p>`;

  const box = $(".map-in", host), pins = $$(".pin", host), card = $(".map-card", host); let now = -1;
  const light = i => $$(`[data-i="${i}"],[data-near="${i}"]`, box).forEach(e => e.classList.add("lit"));
  const show = i => {
    now = i; const p = PLACES[i]; light(i);
    pins.forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
    $$(".spark", box).forEach(s => s.classList.toggle("run", +s.dataset.i === i));
    card.innerHTML = `<div class="map-job${p.img ? "" : " wordy"}">${p.img ? `<img src="/assets/work/${p.img}.webp" alt="${p.alt}" loading="lazy">` : ""}<div><p class="where">${p.name}, ${p.year}</p><h4>${p.job}</h4><p>${p.text}</p></div><b class="tick"></b></div>`;
  };
  pins.forEach((b, i) => b.addEventListener("click", () => show(i)));
  card.setAttribute("aria-live", "polite");
  if (still) { PLACES.forEach((_, i) => light(i)); show(0); }
  else {
    show(0); box.classList.add("asleep");
    // the photos are fetched before the map is reached, and the whole cable lights in about two seconds
    once(box, () => PLACES.forEach(p => { if (p.img) new Image().src = `/assets/work/${p.img}.webp`; }), "0px 0px 300% 0px");
    once(box, () => { box.classList.remove("asleep"); PLACES.forEach((_, i) => setTimeout(light, i * 200, i)); }, "0px 0px -20% 0px");
    auto(box, box, PLACES.length, () => show((now + 1) % PLACES.length), off => card.setAttribute("aria-live", off ? "polite" : "off"));
  }
}
