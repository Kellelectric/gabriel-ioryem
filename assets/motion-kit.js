// Shared by the homepage (motion.js) and every other page (inner.js).
export const $ = (q, root = document) => root.querySelector(q), $$ = (q, root = document) => [...root.querySelectorAll(q)];
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches, hover = matchMedia("(hover: hover)").matches;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const once = (els, fn, margin = "0px 0px -14% 0px") => { const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { rootMargin: margin }); [els].flat().forEach(e => e && io.observe(e)); };
export const on = e => e.classList.add("on");
export const tween = (ms, draw, done) => { let t0 = 0; const f = t => { t0 ||= t; const k = clamp((t - t0) / ms); if (draw(k) === false) return; k < 1 ? requestAnimationFrame(f) : done?.(); }; requestAnimationFrame(f); };

/** Puts each word in its own box so it can move alone. The text itself does not change. */
export const split = el => { const words = el.textContent.trim().split(/\s+/); el.replaceChildren(...words.flatMap((t, i) => { const w = document.createElement("span"), s = document.createElement("span"); w.className = "w"; s.textContent = t; w.style.setProperty("--i", i); w.append(s); return i ? [" ", w] : [w]; })); return $$(".w", el); };
export const headings = els => { els.forEach(h => { split(h); h.classList.add("words-in"); }); once(els, on); return els; };
export const rows = groups => { groups.forEach(g => [...g.children].forEach((e, i) => { e.classList.add("row-in"); e.style.setProperty("--i", i); })); once(groups, g => [...g.children].forEach(on)); };
export const lamps = els => { els.forEach(e => e.classList.add("lamp-in")); once(els, on, "0px 0px -6% 0px"); };

/** Fetches pictures about three screens before the reader reaches them, once the page itself has loaded. Browsers wait until much later on their own, and for a closed question until it opens. */
export const ahead = () => { const go = () => $$("img[loading=lazy]").forEach(i => once(i.closest("details:not([open])") || i, () => { i.loading = "eager"; }, "0px 0px 300% 0px")); document.readyState === "complete" ? go() : addEventListener("load", go); };

/** Counts a figure up to the value already on the page. */
export const count = el => { const node = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.data)); if (!node) return; const full = node.data, m = full.match(/[\d,]*\.?\d+/), end = +m[0].replace(/,/g, ""), dp = (m[0].split(".")[1] || "").length, commas = m[0].includes(","); tween(1500, k => { const v = end * (1 - (1 - k) ** 4); node.data = k === 1 ? full : full.replace(m[0], commas ? Math.round(v).toLocaleString("en") : v.toFixed(dp)); }); };

/** A list that moves on by itself. It waits while someone points at it or tabs into it, and stops for good on a choice or on Pause. */
export const auto = (host, zone, name, next, changed) => {
  const button = document.createElement("button"), held = new Set(["away"]); button.type = "button"; button.className = "pause"; button.textContent = "Pause";
  const set = (why, yes) => { yes ? held.add(why) : held.delete(why); host.classList.toggle("held", held.size > 0); };
  const stop = off => { set("off", off); button.toggleAttribute("data-off", off); button.textContent = off ? "Play" : "Pause"; button.setAttribute("aria-label", (off ? "Play" : "Pause") + " the " + name); changed?.(off); };
  host.classList.add("auto"); host.after(button); stop(false);
  button.addEventListener("click", () => stop(!held.has("off")));
  host.addEventListener("click", e => e.isTrusted && stop(true));
  host.addEventListener("pointerenter", e => e.pointerType === "mouse" && set("over", true)); host.addEventListener("pointerleave", () => set("over", false));
  host.addEventListener("focusin", () => set("focus", true)); host.addEventListener("focusout", () => set("focus", false));
  host.addEventListener("animationend", e => { if (e.animationName === "timer") next(); });
  new IntersectionObserver(([e]) => set("away", !e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" }).observe(zone);
};

/** A torch follows the pointer over the green sections. */
export const torch = els => { if (hover) els.forEach(s => { s.classList.add("torch"); s.addEventListener("pointermove", e => { const r = s.getBoundingClientRect(); s.style.setProperty("--mx", e.clientX - r.left + "px"); s.style.setProperty("--my", e.clientY - r.top + "px"); }); }); };

/** The cable: current runs down the left edge with the reader, lights a point at each heading and powers the last thing on the page. */
export const cable = ({ from, end, heads, also }) => {
  const main = $("main"), line = document.createElement("div"); line.className = "cable"; line.setAttribute("aria-hidden", "true"); line.innerHTML = '<span class="live"></span><span class="run-in"><i></i></span><span class="spark"></span>';
  main.append(line); const spark = $(".spark", line), nodes = heads.map(() => { const n = document.createElement("span"); n.className = "node"; spark.before(n); return n; });
  let top = 0, length = 1, marks = [], queued = false;
  const draw = () => { queued = false; const run = clamp(innerHeight * .62 - main.getBoundingClientRect().top - top, 0, length); line.style.setProperty("--run", run / length); line.style.setProperty("--y", run + "px"); nodes.forEach((n, i) => n.classList.toggle("lit", run >= marks[i])); const home = run >= length - 1; line.classList.toggle("home", home); end.classList.toggle("powered", home); also?.(); };
  const measure = () => { const m = main.getBoundingClientRect(), y = e => e.getBoundingClientRect().top - m.top; top = y(from); length = y(end) + end.offsetHeight / 2 - top; line.style.cssText += `;top:${top}px;height:${length}px;--edge:${(end.getBoundingClientRect().left - m.left) / 2}px`; marks = heads.map(h => y(h) + 24 - top); nodes.forEach((n, i) => { n.style.top = marks[i] + "px"; }); draw(); };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true }); new ResizeObserver(measure).observe(main); measure();
};

/** Phones: call, WhatsApp and message stay within reach, except where the page already offers them. */
export const dock = (bar, awayFrom) => { const hide = new Set(awayFrom), watch = new IntersectionObserver(list => { list.forEach(e => e.isIntersecting ? hide.add(e.target) : hide.delete(e.target)); bar.classList.toggle("up", !hide.size); }); awayFrom.forEach(e => watch.observe(e)); };

/** The end of every page: the name is a sign, and its letters come on one by one. */
export const sign = foot => {
  const last = foot && $(".foot-end", foot); if (!last) return;
  const p = document.createElement("p"); p.className = "sign"; p.setAttribute("aria-hidden", "true");
  const order = [4, 0, 9, 2, 12, 6, 1, 10, 3, 8, 5, 11, 13];
  p.innerHTML = [..."Gabriel Ioryem"].map((c, i) => c === " " ? " " : `<span style="--n:${Math.max(0, order.indexOf(i))}">${c}</span>`).join("");
  last.before(p); once(p, on, "0px 0px -6% 0px");
};
