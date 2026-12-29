// Homepage motion and small automations. The page is complete without this file.
import { officeAt } from "/assets/home-model.mjs?v=2";

const $ = (q, root = document) => root.querySelector(q), $$ = (q, root = document) => [...root.querySelectorAll(q)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const once = (els, fn, margin = "0px 0px -14% 0px") => { const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { rootMargin: margin }); [els].flat().forEach(e => e && io.observe(e)); };
const tween = (ms, draw, done) => { let t0 = 0; const f = t => { t0 ||= t; const k = clamp((t - t0) / ms); if (draw(k) === false) return; k < 1 ? requestAnimationFrame(f) : done?.(); }; requestAnimationFrame(f); };

/* Is the office open right now, in Abuja? */
const office = $("#office"), sayOffice = () => { const o = officeAt(new Date()); office.textContent = o.text; office.classList.toggle("open", o.open); office.hidden = false; };
sayOffice(); setInterval(sayOffice, 60000);

/* Phones: call, WhatsApp and message stay within reach between the opening and the form */
const dock = $("#dock"), hide = new Set(), watch = new IntersectionObserver(list => { list.forEach(e => e.isIntersecting ? hide.add(e.target) : hide.delete(e.target)); dock.classList.toggle("up", !hide.size); });
["#home", "#contact", ".foot"].forEach(q => watch.observe($(q)));

if (!still) {
  const split = el => { const words = el.textContent.trim().split(/\s+/); el.replaceChildren(...words.flatMap((t, i) => { const w = document.createElement("span"), s = document.createElement("span"); w.className = "w"; s.textContent = t; w.style.setProperty("--i", i); w.append(s); return i ? [" ", w] : [w]; })); return $$(".w", el); };
  const on = e => e.classList.add("on");

  const heads = $$("main section:not(.night) h2"); heads.forEach(h => { split(h); h.classList.add("words-in"); }); once(heads, on);
  const lamps = $$(".me img,.swap,.second>img,.also img,.slices"); lamps.forEach(e => { e.classList.add("lamp-in"); if (e.closest(".also")) e.style.setProperty("--i", $$(".also li").indexOf(e.closest("li"))); }); once(lamps, on, "0px 0px -22% 0px");
  for (const group of [".facts", ".prices", ".places", ".more", ".picks"]) $$(group + ">*").forEach((e, i) => { e.classList.add("row-in"); e.style.setProperty("--i", i); });
  once($$(".facts,.prices,.places,.more,.picks"), g => [...g.children].forEach(on));

  /* Figures count up to their value */
  const count = el => { const node = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.data)); if (!node) return; const full = node.data, m = full.match(/[\d,]*\.?\d+/), end = +m[0].replace(/,/g, ""), dp = (m[0].split(".")[1] || "").length, commas = m[0].includes(","); tween(1500, k => { const v = end * (1 - (1 - k) ** 4); node.data = k === 1 ? full : full.replace(m[0], commas ? Math.round(v).toLocaleString("en") : v.toFixed(dp)); }); };
  once([...$$(".facts dt").slice(0, 2), $(".packs .big"), $(".score .big")], count);

  /* The before and after picture shows that it moves */
  const slide = $("#swap input"); let touched = false; $("#swap").addEventListener("pointerdown", () => touched = true); slide.addEventListener("keydown", () => touched = true);
  once($("#swap"), () => setTimeout(() => tween(2600, k => { if (touched) return false; slide.value = Math.round(30 + 46 * Math.sin(Math.PI * k) ** 2); slide.dispatchEvent(new Event("input")); }), 1100), "0px 0px -45% 0px");

  /* The planner's first choices light up one by one */
  const picked = $$('.words [aria-pressed="true"]'); picked.forEach(b => b.classList.add("wait")); $(".words").addEventListener("pointerdown", () => picked.forEach(b => b.classList.remove("wait")));
  once($(".words"), () => picked.forEach((b, i) => setTimeout(() => b.classList.remove("wait"), 300 + i * 230)), "0px 0px -20% 0px");

  /* Lists that move on by themselves. They wait while someone points at them, and stop for good on a choice or on Pause. */
  const auto = (host, zone, name, next) => {
    const button = document.createElement("button"), held = new Set(["away"]); button.type = "button"; button.className = "pause"; button.textContent = "Pause";
    const show = () => host.classList.toggle("held", held.size > 0), set = (why, yes) => { yes ? held.add(why) : held.delete(why); show(); };
    const stop = off => { set("off", off); button.toggleAttribute("data-off", off); button.textContent = off ? "Play" : "Pause"; button.setAttribute("aria-label", (off ? "Play" : "Pause") + " the " + name); };
    host.classList.add("auto"); host.after(button); stop(false);
    button.addEventListener("click", () => stop(!held.has("off")));
    host.addEventListener("click", e => e.isTrusted && stop(true));
    host.addEventListener("pointerenter", e => e.pointerType === "mouse" && set("over", true)); host.addEventListener("pointerleave", () => set("over", false));
    host.addEventListener("focusin", () => set("focus", true)); host.addEventListener("focusout", () => set("focus", false));
    host.addEventListener("animationend", e => { if (e.animationName === "timer") next(); });
    new IntersectionObserver(([e]) => set("away", !e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" }).observe(zone);
  };
  const list = $(".list"), problems = $$("details", list);
  const steady = () => { const now = problems.findIndex(d => d.open); list.style.minHeight = ""; const tall = Math.max(...problems.map(d => { d.open = true; problems.forEach(o => o !== d && (o.open = false)); return list.offsetHeight; })); problems.forEach((d, i) => d.open = i === now); list.style.minHeight = tall + "px"; };
  steady(); let width = innerWidth; addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; steady(); } }); document.fonts?.ready.then(steady);
  auto(list, list, "list of problems", () => { const i = problems.findIndex(d => d.open), n = problems[(i + 1) % problems.length]; problems.forEach(d => d.open = d === n); });
  if (matchMedia("(min-width: 801px) and (hover: hover)").matches) {
    const row = $(".slices"), cuts = [...row.children]; let at = 0; cuts[0].classList.add("now");
    auto(row, row, "studies", () => { cuts[at].classList.remove("now"); at = (at + 1) % cuts.length; cuts[at].classList.add("now"); });
  }

  /* Once, if the visitor is only looking: the grid goes, the house stays on, the grid comes back */
  const take = $("#take"); let hands = false; const cancel = e => { if (e.isTrusted) hands = true; };
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(t => addEventListener(t, cancel, { passive: true }));
  setTimeout(() => { if (hands || document.hidden || scrollY > 40 || take.getAttribute("aria-pressed") === "true") return; let mine = true; take.addEventListener("click", e => { if (e.isTrusted) mine = false; }); take.click(); setTimeout(() => { if (mine && take.getAttribute("aria-pressed") === "true") take.click(); }, 4800); }, 5500);

  /* Pointer: a torch over the green sections, and a portrait with some depth */
  if (matchMedia("(hover: hover)").matches) {
    $$(".work,.plan,.reviews,.foot").forEach(s => { s.classList.add("torch"); s.addEventListener("pointermove", e => { const r = s.getBoundingClientRect(); s.style.setProperty("--mx", e.clientX - r.left + "px"); s.style.setProperty("--my", e.clientY - r.top + "px"); }); });
    const me = $(".me"), face = $("img", me); me.addEventListener("pointermove", e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; face.style.transform = `perspective(1100px) rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg)`; }); me.addEventListener("pointerleave", () => face.style.transform = "");
  }

  /* The review lights up word by word, and the cable follows the reader down to the form */
  const quote = $(".reviews .lead p"), said = split(quote); quote.classList.add("read");
  const main = $("main"), cable = document.createElement("div"), desk = $(".desk"); cable.className = "cable"; cable.setAttribute("aria-hidden", "true"); cable.innerHTML = '<span class="live"></span><span class="run-in"><i></i></span><span class="spark"></span>';
  main.append(cable); const spark = $(".spark", cable), nodes = heads.filter(h => h.id !== "contact-title").map(() => { const n = document.createElement("span"); n.className = "node"; spark.before(n); return n; });
  let top = 0, length = 1, marks = [], queued = false;
  const measure = () => { const m = main.getBoundingClientRect().top, y = e => e.getBoundingClientRect().top - m; top = y($("#gabriel")); length = y(desk) + desk.offsetHeight / 2 - top; cable.style.top = top + "px"; cable.style.height = length + "px"; marks = heads.slice(0, nodes.length).map(h => y(h) + 24 - top); nodes.forEach((n, i) => n.style.top = marks[i] + "px"); draw(); };
  const draw = () => { queued = false; const run = clamp(innerHeight * .62 - main.getBoundingClientRect().top - top, 0, length); cable.style.setProperty("--run", run / length); cable.style.setProperty("--y", run + "px"); nodes.forEach((n, i) => n.classList.toggle("lit", run >= marks[i])); const home = run >= length - 1; cable.classList.toggle("home", home); desk.classList.toggle("powered", home);
    const r = quote.getBoundingClientRect(), k = clamp((innerHeight * .9 - r.top) / (innerHeight * .45 + r.height * .5)); said.forEach((w, i) => w.classList.toggle("lit", i < k * said.length)); };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true }); new ResizeObserver(measure).observe(main); measure();
}
