// Homepage motion and small automations. The page is complete without this file.
import { officeAt } from "/assets/home-model.mjs?v=2";

import { stage } from "/assets/acts.js?v=1";
import { deck } from "/assets/deck.js?v=1";
import { $, $$, ahead, auto, cable, count, dock, headings, hover, lamps, on, once, rows, sign, split, still, torch, tween, clamp } from "/assets/motion-kit.js?v=3";

ahead();

/* Is the office open right now, in Abuja? */
const office = $("#office"), sayOffice = () => { const o = officeAt(new Date()); office.textContent = o.text; office.classList.toggle("open", o.open); office.hidden = false; };
sayOffice(); setInterval(sayOffice, 60000);

/* Phones: call, WhatsApp and message stay within reach between the opening and the form */
dock($("#dock"), [$("#home"), $("#contact"), $(".foot")]);

/* The menu shows which part of the page you are in */
const links = $$(".chips a[href^='#']"), parts = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
const where = new IntersectionObserver(list => list.forEach(e => { const a = links.find(l => l.getAttribute("href") === "#" + e.target.id); a.classList.toggle("here", e.isIntersecting); e.isIntersecting ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }), { rootMargin: "-45% 0px -54% 0px" });
parts.forEach(p => where.observe(p));

if (!still) {
  const heads = headings($$("main section:not(.night) h2"));
  lamps($$(".me img,.swap,.second>img,.also img,.shots img")); if (!deck($$(".slices a"), { hover })) lamps($$(".slices")); for (const list of [".also", ".shots"]) $$(list + ">li").forEach((li, i) => $("img", li).style.setProperty("--i", i));
  rows($$(".facts,.prices,.jobs,.places,.more,.picks"));
  once([...$$(".facts dt").slice(0, 2), $(".score .big")], count); // prices never count up: every figure on the way would be a wrong price

  /* The before and after picture shows that it moves */
  const slide = $("#swap input"); let touched = false; $("#swap").addEventListener("pointerdown", () => touched = true); slide.addEventListener("keydown", () => touched = true);
  once($("#swap"), () => setTimeout(() => tween(2600, k => { if (touched) return false; slide.value = Math.round(30 + 46 * Math.sin(Math.PI * k) ** 2); slide.dispatchEvent(new Event("input")); }), 1100), "0px 0px -45% 0px");

  /* The planner's first choices light up one by one */
  const picked = $$('.words [aria-pressed="true"]'); const house = $("#plan-house"), ready = b => { b.classList.remove("wait"); house.dispatchEvent(new Event("refresh")); }; picked.forEach(b => b.classList.add("wait")); house.dispatchEvent(new Event("refresh")); $(".words").addEventListener("pointerdown", () => picked.forEach(ready));
  new IntersectionObserver(([e]) => $(".plan").classList.toggle("seen", e.isIntersecting)).observe(house);
  once($(".words"), () => picked.forEach((b, i) => setTimeout(() => ready(b), 300 + i * 420)), "0px 0px -20% 0px");

  const list = $(".list"), problems = $$("details", list);
  const steady = () => { const now = problems.findIndex(d => d.open); list.style.minHeight = ""; const tall = Math.max(...problems.map(d => { d.open = true; problems.forEach(o => o !== d && (o.open = false)); return list.offsetHeight; })); problems.forEach((d, i) => d.open = i === now); list.style.minHeight = tall + "px"; };
  steady(); let width = innerWidth; addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; steady(); } }); document.fonts?.ready.then(steady);
  stage(list); // each picture acts out its problem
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
  torch($$(".work,.plan,.reviews,.foot"));
  if (hover) {
    const me = $(".me"), face = $("img", me); me.addEventListener("pointermove", e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; face.style.transform = `perspective(1100px) rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg)`; }); me.addEventListener("pointerleave", () => { face.style.transform = ""; });
  }

  /* The stars come on one by one, and the page ends on the name in lights */
  const stars = $(".stars"); stars.innerHTML = [...stars.textContent].map((c, i) => `<span style="--i:${i}">${c}</span>`).join(""); once(stars, on);
  sign($(".foot"));

  /* The review lights up word by word, and the cable follows the reader down to the form */
  const quote = $(".reviews .lead p"), said = split(quote); quote.classList.add("read");
  cable({ from: $("#gabriel"), end: $(".desk"), heads: heads.filter(h => h.id !== "contact-title"), also() {
    const r = quote.getBoundingClientRect(), k = clamp((innerHeight * .9 - r.top) / (innerHeight * .45 + r.height * .5)); said.forEach((w, i) => w.classList.toggle("lit", i < k * said.length)); } });
}
