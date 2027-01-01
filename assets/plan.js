// The house beside "Tonight, what has to stay on?". Each choice gets its own wire from the battery to the place where that thing usually is,
// and the lamps and the television come on in the picture itself. Places are points on the 1720 x 968 picture.
export const BATTERY = [735, 628];
export const PLACES = {
  "Lights": [1285, 412], "Fridge": [1466, 704], "Freezer": [1534, 722], "Fans": [1006, 402], "Television": [1140, 617], "Wi-Fi": [1062, 590], "Air conditioner": [1214, 372], "Second air conditioner": [948, 384],
  "Water pump": [1640, 236], "CCTV": [1372, 352], "Laptops": [1166, 486], "Washing machine": [1664, 640], "Microwave": [1502, 640]
};
const SLAB = 549; // wires run along the floor slab between the two storeys
/** Battery, up to the slab, along it, then up or down to the appliance. */
export const wire = ([x, y]) => `M${BATTERY} V${SLAB} H${x} V${y}`;

export function light(host, buttons) {
  const small = innerWidth < 801, SVG = "http://www.w3.org/2000/svg", make = (n, a) => { const e = document.createElementNS(SVG, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const svg = make("svg", { viewBox: "0 0 1720 968", class: "plan-wires", "aria-hidden": "true", fill: "none", "stroke-linejoin": "round" }), tag = document.createElement("span"), parts = new Map(); tag.className = "plan-tag"; tag.setAttribute("aria-hidden", "true");
  for (const b of buttons) {
    const name = b.textContent.trim(), at = PLACES[name]; if (!at) continue; const g = make("g", { class: "feed" }), d = wire(at);
    g.style.setProperty("--pace", (3.4 - Math.min(2.4, Math.sqrt(+b.dataset.w) / 14)).toFixed(2) + "s"); // the more it draws, the faster the current runs
    g.append(make("path", { d, pathLength: 100, class: "line", stroke: "#f5b700", "stroke-opacity": .62, "stroke-width": small ? 6 : 3.5, "stroke-dasharray": 100 }), make("path", { d, pathLength: 100, class: "run", stroke: "#fff3c4", "stroke-width": small ? 9 : 5, "stroke-dasharray": "3 22" }), make("circle", { cx: at[0], cy: at[1], r: small ? 20 : 11 })); svg.append(g); parts.set(b, { g, at, name });
  }
  svg.append(make("circle", { cx: BATTERY[0], cy: BATTERY[1], r: small ? 22 : 15, class: "source", stroke: "#f9f9f6", "stroke-width": 5 })); host.append(svg, tag);
  for (const n of ["lamps", "tv"]) { const i = new Image(); i.loading = "lazy"; i.alt = ""; i.className = "by-" + n; i.src = `/assets/plan/${n}.webp`; host.querySelector(".plan-view").append(i); }
  let timer = 0; const on = b => b.getAttribute("aria-pressed") === "true" && !b.classList.contains("wait");
  const show = (b, say) => {
    for (const [k, p] of parts) p.g.classList.toggle("on", on(k));
    host.classList.toggle("lamps", buttons.some(k => on(k) && k.textContent.trim() === "Lights")); host.classList.toggle("tv", buttons.some(k => on(k) && k.textContent.trim() === "Television")); host.classList.toggle("none", !buttons.some(on));
    clearTimeout(timer); tag.classList.remove("on"); const p = parts.get(b); if (!say || !p || !on(b)) return;
    tag.textContent = `${p.name}, ${(+b.dataset.w).toLocaleString("en")} W`; tag.style.left = p.at[0] / 17.2 + "%"; tag.style.top = p.at[1] / 9.68 + "%"; tag.classList.toggle("left", p.at[0] > 1180); tag.classList.add("on"); timer = setTimeout(() => tag.classList.remove("on"), 2600);
  };
  host.addEventListener("refresh", () => show()); show(); return show;
}
