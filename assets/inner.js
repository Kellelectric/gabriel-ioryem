// Motion and small automations for every page except the homepage. The pages are complete without this file.
import { deck } from "/assets/deck.js?v=1";
import { $, $$, ahead, auto, cable, count, dock, headings, hover, lamps, on, once, rows, sign, still, torch } from "/assets/motion-kit.js?v=3";

const study = $(".study"), tools = $$(".tool"), index = $(".project-grid"), sheet = $(".sheet");

/* Phones: the same three buttons as the homepage. A study passes its subject on to the form. */
if (!sheet && !tools.length) {
  const bar = document.createElement("nav"), about = $(".cta-ghost")?.getAttribute("href") || "/#contact"; bar.className = "dock"; bar.setAttribute("aria-label", "Quick contact");
  bar.innerHTML = '<a href="tel:+2348140205895">Call</a><a href="https://wa.me/2348140205895" target="_blank" rel="noopener noreferrer">WhatsApp</a><a>Message me</a>'; bar.lastChild.href = about;
  document.body.append(bar); dock(bar, [$(".study-top,.scene-top"), $(".cta"), $(".foot")].filter(Boolean));
}

/* Calculators: take the numbers along to the message form. Nothing is sent until the visitor sends it. */
tools.forEach(tool => {
  const link = document.createElement("a"); link.className = "bring"; link.href = "/#contact"; link.textContent = "Ask me about these numbers"; $(".result", tool).after(link);
  link.addEventListener("click", () => {
    const text = q => $(q, tool).textContent.trim(), value = f => f.tagName === "SELECT" ? f.selectedOptions[0].text : f.value;
    const lines = $$(".field", tool).map(f => `${$("label", f).textContent.trim()}: ${value($("input,select", f))}`);
    try { sessionStorage.setItem("note", [`I used your calculator: ${text("h2")}.`, ...lines, `${text(".result-label")}: ${text(".result-value")} ${text(".result-unit")}`].join("\n")); } catch { /* storage is off: the form simply opens empty */ }
  });
});

ahead();
if (!still) {
  if (!sheet) { torch($$(".foot")); sign($(".foot")); }

  if (study) {
    const heads = headings($$(".part>h2,.band h2", study)), end = $(".cta .wrap");
    lamps($$(".close", study));
    $$(".part-body>ol", study).forEach(ol => { ol.classList.add("wired"); once([...ol.children], on, "0px 0px -30% 0px"); });
    $$(".ask ul", study).forEach(ul => { ul.classList.add("asks"); once([...ul.children], on, "0px 0px -28% 0px"); });
    end.classList.add("dim"); once(end, () => end.classList.remove("dim"), "0px 0px -35% 0px");
    cable({ from: $(".part", study), end, heads });

    /* Drawings assemble themselves, then current runs through the lines */
    $$(".system-diagram svg", study).forEach(svg => {
      const width = svg.viewBox.baseVal.width || 760;
      [...svg.children].filter(e => e.getBBox && !["defs", "title", "desc"].includes(e.tagName)).forEach(e => { const b = e.getBBox(); e.style.setProperty("--at", ((b.x + b.width / 2) / width).toFixed(2)); });
      $$(".diagram-line", svg).forEach(l => { const f = l.cloneNode(); f.setAttribute("class", "flow"); f.removeAttribute("marker-end"); f.removeAttribute("id"); f.setAttribute("aria-hidden", "true"); l.after(f); });
      svg.classList.add("draw");
    });
    once($$(".draw", study), on, "0px 0px -25% 0px");

    /* The interactive drawing plays itself. While it does, screen readers are not interrupted. */
    const lab = $(".band section", study), buttons = lab ? $$("button[aria-pressed]", lab) : [];
    if (buttons.length) {
      const live = $$("[aria-live]", lab), detail = live[0]; let quiet = true;
      buttons.forEach(b => b.addEventListener("click", () => live.forEach(e => e.animate([{ opacity: .15, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" }))));
      auto(lab, detail && lab, "drawing", () => buttons[(buttons.findIndex(b => b.getAttribute("aria-pressed") === "true") + 1) % buttons.length].click(), off => { quiet = !off; live.forEach(e => e.setAttribute("aria-live", quiet ? "off" : "polite")); });
    }
  }

  if (index) {
    const cards = $$(".project-card", index);
    if (!deck(cards, { hover })) lamps($$(".shot", index)); headings($$(".index-end h2")); rows($$(".places"));
    if (hover) cards.forEach(c => { c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%"); c.style.transform = `perspective(1400px) rotateY(${((x - .5) * 3).toFixed(2)}deg) rotateX(${((.5 - y) * 3).toFixed(2)}deg)`; }); c.addEventListener("pointerleave", () => { c.style.transform = ""; }); });
    cable({ from: index, end: $(".index-end .btn"), heads: [...cards.filter(c => c.offsetLeft === cards[0].offsetLeft).map(c => $("h2", c)), $(".index-end h2")] });
  }

  /* Calculators: the answer moves when it changes */
  tools.forEach(tool => { const v = $(".result-value", tool); new MutationObserver(() => v.animate([{ transform: "translateY(.3em)", opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" })).observe(v, { childList: true, characterData: true, subtree: true }); });
  if (tools.length) { tools.forEach(t => t.classList.add("row-in")); once(tools, on, "0px 0px -8% 0px"); }

  if (sheet) { rows($$(".stats,.skills,.principles")); const parts = $$(".section .item,.section>p", sheet); parts.forEach(e => e.classList.add("row-in")); once(parts, on, "0px 0px -6% 0px"); once($$(".stat strong").slice(0, 1), count); }
}
