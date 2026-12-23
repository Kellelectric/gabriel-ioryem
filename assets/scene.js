// Puts a live 3D scene over the picture in any element with data-scene="<name in scenes.js>".
// The picture stays for visitors with data saver on, without 3D support, or without JavaScript.
import { SHOTS, bench } from "/assets/scenes.js?v=1";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export async function mount(host) {
  const shot = host.dataset.scene === "bench" ? bench : SHOTS[host.dataset.scene];
  if (!shot || navigator.connection?.saveData) return null;
  const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true");
  try {
    const small = innerWidth < 900 || matchMedia("(pointer: coarse)").matches || (navigator.deviceMemory || 8) < 4;
    const { createNight } = await import("/assets/night.js?v=5");
    await document.fonts?.load("600 40px Archivo").catch(() => {});
    const s = createNight(canvas, { lite: small, still: reduced.matches, shot }); s.setChapter(shot.chapter);
    let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), width = 0, height = 0, alive = true, visible = true, running = false, prev = 0, slow = 0, frames = 0, onDemand = reduced.matches, until = 0;
    const fit = () => { const r = host.getBoundingClientRect(); if (!r.width || (r.width === width && Math.abs(r.height - height) < 1)) return; width = r.width; height = r.height; s.resize(width, height, dpr); };
    host.append(canvas); fit(); s.render(performance.now() / 1000);
    requestAnimationFrame(() => host.classList.add("live"));
    const loop = t => {
      if (!alive || !visible || document.hidden || (onDemand && t > until)) { running = false; return; }
      s.render(t / 1000);
      if (prev && !onDemand) { slow += t - prev; if (++frames === 45) { const ms = slow / 45; frames = slow = 0; if (ms > 30 && dpr > .75) { dpr = Math.max(.75, dpr * .75); s.resize(width, height, dpr); } else if (ms > 70) onDemand = true; } }
      prev = t; requestAnimationFrame(loop);
    };
    const wake = () => { until = performance.now() + (reduced.matches ? 80 : 1400); if (alive && !running) { running = true; prev = 0; requestAnimationFrame(loop); } };
    canvas.addEventListener("webglcontextlost", () => { alive = false; host.classList.remove("live"); });
    new ResizeObserver(() => { fit(); wake(); }).observe(host);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(host);
    document.addEventListener("visibilitychange", wake);
    // drag to look around; up and down still scrolls the page on a phone
    let from = null;
    canvas.addEventListener("pointerdown", e => { from = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => { if (!from) return; s.look((from[0] - e.clientX) / 420, (e.clientY - from[1]) / 520); from = [e.clientX, e.clientY]; wake(); });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => { from = null; });
    wake();
    return { shot, wake };
  } catch (error) { console.info("3D scene unavailable, using the picture instead.", error.message); canvas.remove(); return null; }
}
export const ready = new Promise(done => { const go = () => Promise.all([...document.querySelectorAll("[data-scene]")].map(mount)).then(done); if (document.readyState === "complete") go(); else addEventListener("load", go); });
