// Homepage behaviour: the night scene, the backup planner and the message form.
import { createHouse, files } from "/assets/house.js?v=3";
import { MOMENTS, momentAt, planFor } from "/assets/home-model.mjs?v=2";
import { light } from "/assets/plan.js?v=1";

const $ = id => document.getElementById(id);
document.documentElement.classList.add("js");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const night = document.querySelector(".night"), stage = night.querySelector(".stage"), canvas = $("scene"), still = $("still");
const chapters = [...night.querySelectorAll(".chapter")], copies = chapters.map(c => c.querySelector(".copy"));

const times = [...document.querySelectorAll("[data-go]")];
// r: phone pictures at full screen sharpness, t: lighter ones for browsers without AVIF and for small phones, w: wide screens
const shape = innerWidth / innerHeight >= .9 ? "w" : still.currentSrc.endsWith(".avif") && (navigator.deviceMemory || 8) >= 4 ? "r" : "t";
let sound = null;
let scene = null, cut = false, current = 0, visible = true, lastStill = 0;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Where the reader is in the night: 0 is dusk, 5 is sunrise. Each chapter holds still in the middle and travels at its edges.
const position = () => {
  const vh = innerHeight;
  for (let i = chapters.length - 1; i > 0; i--) {
    const top = chapters[i].getBoundingClientRect().top;
    if (top < vh * .75) return i - 1 + smooth(vh * .75, -vh * .12, top);
  }
  return 0;
};

const picture = src => { still.closest("picture").querySelectorAll("source").forEach(s => s.remove()); still.src = src; };
const paint = () => {
  current = position();
  chapters.forEach((c, i) => {
    // words fade as they leave, before they can slide under the buttons at the top
    const o = Math.min(1, Math.max(0, 1.9 - Math.abs(current - i) * 4.4)) * (1 - smooth(0, innerHeight * .2, -copies[i].getBoundingClientRect().top));
    copies[i].style.setProperty("--o", o.toFixed(3)); copies[i].classList.toggle("gone", o < .02 && !copies[i].contains(document.activeElement));
  });
  const m = momentAt(current, cut);
  $("clock").textContent = m.clock; $("source").textContent = m.source;
  const end = night.getBoundingClientRect().bottom;
  $("top").classList.toggle("solid", end < 70); night.classList.toggle("past", end < innerHeight * .9);
  times.forEach((b, i) => i === Math.round(current) ? b.setAttribute("aria-current", "time") : b.removeAttribute("aria-current"));
  sound?.present(end > innerHeight * .35 && !document.hidden); sound?.update(current, cut || current > .55);
  if (scene) scene.setChapter(reduced.matches ? Math.round(current) : current);
  else {
    const n = Math.round(current);
    if (n !== lastStill && night.dataset.fallback) { lastStill = n; picture(files(shape, n)[n === 3 ? 1 : 0]); }
  }
};
addEventListener("scroll", paint, { passive: true });
// Keyboard users can tab to a link in a faded chapter: bring that chapter into view.
night.addEventListener("focusin", e => { const c = e.target.closest(".chapter"); if (c && Math.abs(current - chapters.indexOf(c)) > .4) c.scrollIntoView({ block: "start" }); });

times.forEach((b, i) => b.addEventListener("click", () => scrollTo({ top: i ? chapters[i].getBoundingClientRect().top + scrollY + innerHeight * .15 : 0, behavior: reduced.matches ? "auto" : "smooth" })));

// Sound is made on the spot and only after a tap.
$("sound").addEventListener("click", async () => {
  if (!sound) { const { createSound } = await import("/assets/home-sound.js?v=3"); sound = createSound(); if (scene) scene.onStrike = () => sound.thunder(); }
  const on = sound.toggle(); $("sound").setAttribute("aria-pressed", String(on)); $("sound").textContent = on ? "Turn sound off" : "Turn sound on"; paint();
});
document.addEventListener("visibilitychange", paint);

const take = $("take");
take.addEventListener("click", () => {
  cut = !cut;
  take.setAttribute("aria-pressed", String(cut));
  take.lastElementChild.textContent = cut ? "Bring it back" : "Take the light";
  night.classList.toggle("is-cut", cut);
  $("answer").textContent = cut ? "The street went dark. You didn’t." : "";
  scene?.setCut(cut);
  if (!scene) picture(files(shape, 0)[cut ? 1 : 0]);
  paint();
});
paint();

async function startScene() {
  if (navigator.connection?.saveData) { night.dataset.fallback = "1"; return; }
  try {
    const s = createHouse(canvas, { shape, still: reduced.matches, flights: !/2g|3g/.test(navigator.connection?.effectiveType || "") }); await s.ready;
    let dpr = Math.min(devicePixelRatio || 1, shape === "r" ? 3 : 2), width = 0, height = 0;
    const fit = () => { const r = stage.getBoundingClientRect(); if (!r.width || (r.width === width && Math.abs(r.height - height) < 1)) return; width = r.width; height = r.height; s.resize(width, height, dpr); };
    fit(); scene = s; s.onStrike = () => sound?.thunder(); s.setCut(cut); paint(); s.render(performance.now() / 1000);
    canvas.classList.add("on");
    canvas.addEventListener("webglcontextlost", () => { canvas.classList.remove("on"); scene = null; night.dataset.fallback = "1"; paint(); });
    new ResizeObserver(() => { fit(); wake(); }).observe(stage);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(stage);
    if (matchMedia("(hover: hover)").matches) stage.parentElement.addEventListener("pointermove", e => s.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));

    // Draw while the scene is on screen. If the device struggles, lower the resolution first, then draw only when something changes.
    let running = false, prev = 0, slow = 0, frames = 0, onDemand = reduced.matches, until = 0;
    const loop = t => {
      if (!scene || !visible || document.hidden || (onDemand && t > until)) { running = false; return; }
      s.render(t / 1000);
      if (prev && !onDemand) {
        slow += t - prev;
        if (++frames === 45) {
          const ms = slow / 45; frames = slow = 0;
          if (ms > 30 && dpr > .75) { dpr = Math.max(.75, dpr * .75); s.resize(width, height, dpr); } else if (ms > 70) onDemand = true;
        }
      }
      prev = t; requestAnimationFrame(loop);
    };
    const wake = () => { until = performance.now() + (reduced.matches ? 60 : 900); if (!running) { running = true; prev = 0; requestAnimationFrame(loop); } };
    addEventListener("scroll", wake, { passive: true }); take.addEventListener("click", wake); document.addEventListener("visibilitychange", wake); wake();
    s.onChange = () => { paint(); wake(); }; s.rest();
  } catch (error) {
    console.info("Moving scene unavailable, using still pictures instead.", error.message);
    canvas.classList.remove("on"); scene = null; night.dataset.fallback = "1"; paint();
  }
}
if (document.readyState === "complete") startScene(); else addEventListener("load", startScene);

/* Backup planner */
const words = [...document.querySelectorAll(".words button")], hours = $("hours");
let plan = null, sendPlan = false; const house = light($("plan-house"), words);
const updatePlan = changed => {
  const items = words.filter(b => b.getAttribute("aria-pressed") === "true").map(b => ({ name: b.textContent, watts: +b.dataset.w, duty: +b.dataset.duty, fixedHours: +b.dataset.hours }));
  plan = planFor(items, +hours.value);
  house(changed, true); // each choice is wired to its place in the house
  $("hours-out").textContent = plan.hours + " hours"; hours.setAttribute("aria-valuetext", plan.hours + " hours");
  const out = $("result"), strong = t => { const s = document.createElement("strong"); s.textContent = t; return s; };
  if (!items.length) out.textContent = "Nothing selected, so the whole house goes dark.";
  else out.replaceChildren("You’d need about a ", strong(plan.kva + " kVA inverter"), " and ", strong(plan.kwh + " kWh of battery"), ".");
  $("working").textContent = items.length ? `Everything you picked adds up to ${plan.watts.toLocaleString("en")} W if it all runs at once. Adding 25% headroom and dividing by a power factor of 0.8 gives ${plan.kvaRaw.toFixed(1)} kVA. Over ${plan.hours} hours, allowing for things that cycle on and off, it uses about ${plan.useKwh.toFixed(1)} kWh. Allowing for 90% inverter efficiency and using 80% of the battery gives ${plan.kwhRaw.toFixed(1)} kWh. Both are rounded up.` : "Pick at least one thing to see the working.";
  $("plan-send").hidden = !items.length; if (!items.length) sendPlan = false; showCarried();
};
const planText = () => `Keep on for ${plan.hours} hours: ${plan.names.join(", ")}. Website estimate: ${plan.kva} kVA inverter, ${plan.kwh} kWh battery.`;
const showCarried = () => { $("carried").hidden = !sendPlan; $("carried").textContent = sendPlan ? "Your plan goes with the message. " + planText() : ""; };
words.forEach(b => b.addEventListener("click", () => { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); updatePlan(b); }));
hours.addEventListener("input", () => updatePlan());
$("plan-send").addEventListener("click", () => { sendPlan = true; showCarried(); choose("solar"); });
updatePlan();

/* The factory room, before and after */
const swap = $("swap"), slide = swap.querySelector("input");
const showSwap = () => { swap.style.setProperty("--at", slide.value + "%"); slide.setAttribute("aria-valuetext", slide.value + "% before, " + (100 - slide.value) + "% after"); };
const dragSwap = e => { const r = swap.getBoundingClientRect(); slide.value = Math.round((e.clientX - r.left) / r.width * 100); showSwap(); };
slide.addEventListener("input", showSwap); showSwap();
let from = null; // on a phone, wait for a sideways move so scrolling past leaves it alone
swap.addEventListener("dragstart", e => e.preventDefault());
swap.addEventListener("pointerdown", e => { if (e.button) return; swap.setPointerCapture(e.pointerId); from = e.pointerType === "mouse" ? null : [e.clientX, e.clientY]; if (!from) dragSwap(e); });
swap.addEventListener("pointermove", e => {
  if (!swap.hasPointerCapture(e.pointerId)) return;
  if (from) { const x = Math.abs(e.clientX - from[0]); if (x < 6 || x < Math.abs(e.clientY - from[1])) return; from = null; }
  dragSwap(e);
});
swap.addEventListener("click", dragSwap);

/* Message form: four short steps with a summary beside them. Without JavaScript every step is simply visible. */
const form = $("brief"), steps = [...form.querySelectorAll(".step")], marks = [...$("progress").children], chosen = n => form.querySelector('[name="' + n + '"]:checked')?.value || "";
let step = 0;
const showStep = (n, focus) => {
  step = Math.max(0, Math.min(steps.length - 1, n)); const last = step === steps.length - 1;
  steps.forEach((s, i) => s.hidden = i !== step);
  marks.forEach((m, i) => { m.classList.toggle("done", i < step); i === step ? m.setAttribute("aria-current", "step") : m.removeAttribute("aria-current"); });
  $("back").hidden = !step; $("next").hidden = last; $("send").hidden = !last; $("brief-error").textContent = "";
  if (focus) { steps[step].querySelector("legend").focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 60) form.scrollIntoView({ block: "start" }); }
};
const answers = () => [["About", chosen("need")], ["Place", chosen("place")], ["Where", $("area").value.trim()], ["What’s happening", $("details").value.trim()], ["When", chosen("when")]].filter(([, v]) => v);
const summary = () => { const list = answers(); $("sum-empty").hidden = list.length > 0; $("sum").replaceChildren(...list.flatMap(([k, v]) => { const t = document.createElement("dt"), d = document.createElement("dd"); t.textContent = k; d.textContent = v; return [t, d]; })); };
form.addEventListener("input", () => { summary(); if ($("brief-error").textContent) { $("brief-error").textContent = ""; $("full-name").removeAttribute("aria-invalid"); } }); $("back").addEventListener("click", () => showStep(step - 1, true)); $("next").addEventListener("click", () => showStep(step + 1, true));
// A tap on a topic moves on by itself. Arrow keys only change the choice.
form.querySelectorAll('[name="need"]').forEach(r => r.addEventListener("click", e => { if (e.detail > 0) setTimeout(() => step === 0 && showStep(1, true), 180); }));
const choose = part => { const r = form.querySelector('[data-part="' + CSS.escape(part) + '"]'); if (r) { r.checked = true; showStep(1); summary(); } };
document.querySelectorAll("[data-ask]").forEach(a => a.addEventListener("click", () => {
  const said = a.closest("details")?.querySelector("summary").textContent.replace(/[“”]/g, ""); if (said) $("details").value = said;
  choose(a.dataset.ask);
}));
showStep(0);
// Study pages link here as /?system=solar#contact.
const preset = new URLSearchParams(location.search).get("system");
if (preset && document.querySelector('[data-part="' + CSS.escape(preset) + '"]')) choose(preset);
// The calculators leave their numbers here. They stay in this browser until the visitor sends the message.
try { const note = sessionStorage.getItem("note"); if (note) { sessionStorage.removeItem("note"); $("details").value = note.slice(0, 1200); if (!preset) choose("other"); } } catch { /* storage is off */ }
summary();
form.addEventListener("submit", e => {
  e.preventDefault();
  if (step < steps.length - 1) return showStep(step + 1, true);
  const name = $("full-name").value.trim(), need = chosen("need"), details = $("details").value.trim(), error = $("brief-error");
  if (!need && !details && !sendPlan) { showStep(0, true); error.textContent = "Choose what it’s about first, so I know how to help."; return; }
  $("full-name").setAttribute("aria-invalid", String(!name));
  if (!name) { error.textContent = "Add your name so I know who I’m replying to."; $("full-name").focus(); return; }
  error.textContent = "";
  const place = [chosen("place"), $("area").value.trim()].filter(Boolean).join(", "), when = chosen("when");
  const text = [`Hello Gabriel, this is ${name}.`, need && "It's about: " + need, details, place && "Place: " + place, when && "When: " + when, sendPlan && planText()].filter(Boolean).join("\n\n");
  const mail = e.submitter?.value === "email"; $("sent").hidden = false; $("sent").textContent = `Thank you, ${name}. Your message is written. Press send in ${mail ? "your email" : "WhatsApp"} to deliver it.`;
  if (mail) location.href = "mailto:gabrielioryem@kellelectricals.com?subject=" + encodeURIComponent(need || "Message from your website") + "&body=" + encodeURIComponent(text);
  else open("https://wa.me/2348140205895?text=" + encodeURIComponent(text), "_blank", "noopener");
});

$("menu").addEventListener("click", e => { if (e.target.closest("a")) $("menu").open = false; });
