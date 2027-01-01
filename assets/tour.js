// A picture that takes you round: the view travels to each part, and current runs along the real equipment on the way.
// Used by the interactive parts of the studies (.tour) and by the steps on the homepage (.walk). Without this file every part is simply open.
import { $, $$, auto, still } from "/assets/motion-kit.js?v=4";

const nums = s => (s || "").trim().split(/[\s,]+/).filter(Boolean).map(Number);
/** Size and place of a picture (iw x ih) in a view (w x h) so that x, y (0 to 1) sits as near `to` as the picture's edges allow. */
export const place = (iw, ih, w, h, [x, y, zoom = 1], to = [.5, .5]) => {
  const s = Math.max(w / iw, h / ih) * zoom, put = (c, size, room, want) => Math.min(0, Math.max(room - size, want * room - c * size));
  return { s, left: put(x, iw * s, w, to[0]), top: put(y, ih * s, h, to[1]) };
};
/** "x,y x,y; x,y x,y" as paths across a picture of this shape, 1000 wide. */
export const wires = (text, iw, ih) => (text || "").split(";").map(nums).filter(p => p.length > 3).map(p => "M" + p.reduce((out, n, i) => out + (i % 2 ? " " + (n * 1000 * ih / iw).toFixed(1) + (i < p.length - 1 ? " L" : "") : (n * 1000).toFixed(1)), ""));

const SVG = "http://www.w3.org/2000/svg", el = (n, a, to) => { const e = document.createElementNS(SVG, n); for (const k in a) e.setAttribute(k, a[k]); to?.append(e); return e; };
const fetchPicture = src => { const i = new Image(); i.alt = ""; i.decoding = "async"; i.src = src; return (i.decode ? i.decode() : new Promise(r => { i.onload = i.onerror = r; })).catch(() => {}).then(() => i); };

/** parts: elements with data-pic, data-at (x,y,zoom), and maybe data-then (what the picture turns into), data-dot and data-wire. Pictures are named from /assets/, without .webp. */
export function viewer(host, parts, { chain = false, dot = true } = {}) {
  const layers = new Map(), file = n => `/assets/${n}.webp`; let now = -1, turn = 0;
  const layer = name => {
    if (layers.has(name)) return layers.get(name);
    const mine = parts.map((p, i) => [p, i]).filter(([p]) => p.dataset.pic === name), box = document.createElement("div"), L = { box, runs: [] }; box.className = "shot-layer";
    L.ready = Promise.all([name, mine.find(([p]) => p.dataset.then)?.[0].dataset.then].filter(Boolean).map(n => fetchPicture(file(n)))).then(([a, b]) => {
      const iw = L.iw = a.naturalWidth || 1600, ih = L.ih = a.naturalHeight || 1000; box.style.cssText = `width:${iw}px;height:${ih}px`; box.append(a); if (b) { b.className = "then"; box.append(b); }
      const svg = el("svg", { viewBox: `0 0 1000 ${1000 * ih / iw}`, "aria-hidden": "true" }); box.append(svg);
      L.runs = mine.map(([p, i]) => { const g = el("g", { class: "tour-wire" }, svg); wires(p.dataset.wire, iw, ih).forEach(d => { el("path", { d, class: "glow", pathLength: 1 }, g); el("path", { d, class: "core", pathLength: 1 }, g); el("path", { d, class: "flow" }, g); }); if (dot) { const [x, y] = nums(p.dataset.dot || p.dataset.at); for (const c of ["ring", "point"]) el("circle", { cx: x * 1000, cy: y * 1000 * ih / iw, class: c }, g); } return { g, i }; });
    });
    layers.set(name, L); return L;
  };
  const put = (L, i, from) => {
    const at = nums(parts[i].dataset.at); if (from) at[2] = Math.max(1, (at[2] || 1) * from); const w = host.clientWidth, h = host.clientHeight, { s, left, top } = place(L.iw, L.ih, w, h, at);
    L.box.style.transform = `translate(${left.toFixed(1)}px,${top.toFixed(1)}px) scale(${s.toFixed(4)})`; L.box.style.setProperty("--u", (1000 / (L.iw * s)).toFixed(4));
  };
  const show = async i => {
    if (i === now) return; const mine = ++turn, part = parts[i], L = layer(part.dataset.pic); await L.ready; if (mine !== turn) return;
    const old = now < 0 ? null : layers.get(parts[now].dataset.pic); now = i;
    if (L !== old) { // the new picture opens over the old one, starting a little wider
      L.box.classList.remove("travel", "in"); host.append(L.box); put(L, i, still ? 0 : .88); L.runs.forEach(r => r.g.classList.remove("on")); L.box.classList.remove("turned"); void L.box.offsetWidth;
    }
    if (!still) L.box.classList.add("travel"); L.box.classList.add("in"); put(L, i); host.classList.add("live");
    L.runs.forEach(r => { r.g.classList.toggle("on", chain ? r.i <= i : r.i === i); r.g.classList.toggle("here", r.i === i); }); L.box.classList.toggle("turned", !!part.dataset.then);
    if (old && old !== L) setTimeout(() => { if (layers.get(parts[now].dataset.pic) !== old) old.box.remove(); }, still ? 0 : 1100);
    const next = parts[(i + 1) % parts.length]; setTimeout(() => layer(next.dataset.pic), 400);
  };
  new ResizeObserver(() => { if (now < 0) return; const L = layers.get(parts[now].dataset.pic); L.box.classList.remove("travel"); put(L, now); }).observe(host);
  return { show, warm: () => layer(parts[0].dataset.pic) };
}
const near = (e, fn) => new IntersectionObserver(([x], io) => { if (x.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: "120% 0px" }).observe(e);

/* The studies: tap a part, or let it go round by itself */
for (const host of $$(".tour")) {
  const list = $(".tour-list", host), items = $$("li", list), buttons = items.map(i => $("button", i)), view = viewer($(".tour-view", host), items, { chain: "chain" in host.dataset });
  let now = 0; const open = i => { now = i; items.forEach((e, k) => { buttons[k].setAttribute("aria-expanded", k === i); $("div", e).hidden = k !== i; }); };
  const choose = i => { open(i); view.show(i); };
  // the list keeps the height of its longest part, so nothing below it moves
  const steady = () => { const keep = now; list.style.minHeight = ""; const tall = Math.max(...items.map((_, i) => { open(i); return list.offsetHeight; })); open(keep); list.style.minHeight = tall + "px"; };
  host.classList.add("ready"); steady(); document.fonts?.ready.then(steady); let w = innerWidth; addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; steady(); } });
  // on a phone the tapped part stays under the finger while the one above it closes
  buttons.forEach((b, i) => b.addEventListener("click", e => { const was = b.getBoundingClientRect().top; choose(i); if (e.isTrusted && innerWidth < 801) scrollBy({ top: b.getBoundingClientRect().top - was, behavior: "instant" }); })); near(host, () => view.show(now));
  if (!still) auto(list, $(".tour-view", host), items.length, () => choose((now + 1) % items.length));
}

/* The homepage: the picture follows the step you are reading */
for (const host of $$(".walk")) {
  const steps = $$("li", host), view = viewer($(".walk-view", host), steps, { dot: false }), seen = new Set(); let now = -1;
  const pick = () => { const i = steps.findIndex(s => seen.has(s)); if (i >= 0 && i !== now) { now = i; steps.forEach((s, k) => s.classList.toggle("now", k === i)); view.show(i); } };
  host.classList.add("ready"); near(host, () => { if (now < 0) view.show(0); });
  const io = new IntersectionObserver(l => { l.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); pick(); }, { rootMargin: innerWidth < 801 ? "-58% 0px -38% 0px" : "-46% 0px -50% 0px" }); steps.forEach(s => io.observe(s));
}
