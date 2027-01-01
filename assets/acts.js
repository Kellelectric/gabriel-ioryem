// The pictures beside "What people call me about" act out the problem once when a question opens, then rest on the telling moment.
// Each story says, for a time in seconds, what is drawn over the still picture. The still picture stays for data saver, reduced motion and older browsers.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t * t * (3 - 2 * t);
/** 0 before `from`, 1 after `from + long`, smooth between. */
export const go = (t, from, long) => ease(clamp((t - from) / long));
const SIZE = [1800, 1130];
// near: the middle and the size of the close view on a phone, where a gauge would otherwise be too small to read
export const STORIES = {
  // on, tripped, put back, tripped again
  breaker: { near: [.58, .52, 1.7], strip: [900, 384, 198, 294, 6], frame: t => 5 * (go(t, 1.3, .16) - go(t, 3.6, .5) + go(t, 5.3, .16)) },
  // one night on the screen: each reading stays long enough to read
  battery: { near: [.5, .3, 1.95], strip: [676, 34, 664, 746, 7], frame: t => { const k = clamp((t - .9) / .92, 0, 6), i = Math.floor(k); return Math.min(6, i + go(k - i, .62, .38)); } },
  diesel: { near: [.43, .32, 2.3], strip: [640, 192, 260, 350, 12], frame: t => 11 * go(t, .9, 5.4) },
  // the motor pulls its starting current, the lights sink, the inverter lets go, and after a while the power is back
  pump: { over: ["pump-dark"], veil: t => [.22 * go(t, 1.5, .5) + .78 * go(t, 2.1, .8) - go(t, 5.2, 1.3)] },
  // the air conditioner comes on, the lamp sinks with it and only partly recovers
  dim: { near: [.56, .3, 1.45], strip: [618, 330, 392, 180, 1], over: ["dim-low"], patch: t => 1 - go(t, 1.5, .4), veil: t => [go(t, 1.7, .7) - .45 * go(t, 3.1, 1.6)] },
  // a bare wall, then the chases and conduits come down, then the cables are in
  build: { over: ["build-bare", "build-pipe"], runs: [[.2, .44, .52, .7], [.47, .65, .96, 1.2], [.69, .85, .88, 1.6], [.85, .98, .36, 2]] }
};
export const LONG = 7.4;
/** Where the subject of each picture is, from 0 left to 1 right. */
export const SUBJECT = { breaker: .57, pump: .62, battery: .49, diesel: .42, dim: .56, build: .78 };
/** The object-position that puts the subject at `want` of a box with this shape, without leaving the picture. */
export const aim = (subject, width, height, want = .74) => { const seen = Math.min(1, width / (height * SIZE[0] / SIZE[1])); return seen > .999 ? 50 : 100 * clamp((subject - want * seen) / (1 - seen)); };

const load = src => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });

export function act(details) {
  const img = details.querySelector("img[data-act]"), name = img?.dataset.act, story = STORIES[name]; if (!story) return null;
  let ready = null, canvas, ctx, t0 = 0, raf = 0, W, H, phone = false;
  const setup = async () => {
    phone = innerWidth < 801 && story.near; const small = /-1100\./.test(img.currentSrc) && !phone, at = n => `/assets/calls/${n}${small ? "-1100" : ""}.webp`;
    const [still, strip, ...over] = await Promise.all([load(phone ? at(name) : img.currentSrc || img.src), story.strip ? load(`/assets/calls/${name}-act.webp`) : null, ...(story.over || []).map(n => load(at(n)))]);
    canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true"); W = canvas.width = phone ? 1100 : still.naturalWidth; H = canvas.height = phone ? 691 : still.naturalHeight; ctx = canvas.getContext("2d", { alpha: false }); if (!ctx) throw new Error("no canvas");
    return { still, strip, over };
  };
  const draw = (t, { still, strip, over }) => {
    const k = W / SIZE[0], whole = (i, a) => { if (a > .002) { ctx.globalAlpha = a; ctx.drawImage(i, 0, 0, W, H); ctx.globalAlpha = 1; } };
    const piece = (i, a) => { if (a <= .002) return; const [x, y, w, h] = story.strip; ctx.globalAlpha = a; ctx.drawImage(strip, 0, i * h, w, h, x * k, y * k, w * k, h * k); ctx.globalAlpha = 1; };
    if (phone) { const [x, y, z] = story.near, s = 1 + (z - 1) * go(t, .1, 1.3), at = (c, L) => Math.min(0, Math.max(L - L * s, L / 2 - c * L * s)) ; ctx.setTransform(s, 0, 0, s, at(x + (.5 - x) * (1 - go(t, .1, 1.3)), W), at(y + (.5 - y) * (1 - go(t, .1, 1.3)), H)); }
    if (story.runs) {
      whole(over[0], 1);
      const band = (i, [a, b, end], down) => { if (down <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(a * W, 0, (b - a) * W, end * H * down); ctx.clip(); ctx.drawImage(i, 0, 0, W, H); ctx.restore(); };
      for (const r of story.runs) { band(over[1], r, go(t, r[3], 1.9)); const wires = go(t, r[3] + 2.6, .9); if (wires > 0) { ctx.globalAlpha = wires; band(still, r, 1); ctx.globalAlpha = 1; } }
      return;
    }
    whole(still, 1);
    if (story.frame) { const f = clamp(story.frame(t), 0, story.strip[4] - 1), i = Math.floor(f); piece(i, 1); if (f > i) piece(i + 1, f - i); }
    if (story.patch) piece(0, story.patch(t));
    story.veil?.(t).forEach((a, i) => whole(over[i], a));
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  return {
    /** Fetches the parts before they are needed. */
    warm: () => (ready ??= setup().catch(error => { console.info("The moving picture is unavailable, the still one stays.", error?.message); return null; })),
    async play() {
      const parts = await this.warm(); if (!parts || !details.open) return; stop(); t0 = 0; draw(0, parts);
      if (!canvas.isConnected) img.after(canvas); details.classList.add("acting");
      const step = now => { t0 ||= now; const t = (now - t0) / 1000; draw(Math.min(t, LONG), parts); raf = details.open && t < LONG ? requestAnimationFrame(step) : 0; }; raf = requestAnimationFrame(step);
    },
    stop
  };
}

/** Plays the open question whenever it comes into view, and the next one each time another opens. */
export function stage(list) {
  const frame = () => { if (innerWidth < 801) return; const box = list.closest("section"); for (const i of list.querySelectorAll("img[data-act]")) i.parentElement.style.setProperty("--aim", aim(SUBJECT[i.dataset.act], box.clientWidth * .64, box.clientHeight).toFixed(1) + "%"); };
  new ResizeObserver(frame).observe(list.closest("section")); frame();
  if (navigator.connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const all = new Map([...list.querySelectorAll("details")].map(d => [d, act(d)]).filter(([, a]) => a)); let seen = false; const order = [...all.keys()];
  const play = d => { if (!seen || !d?.open) return; all.get(d).play(); all.get(order[(order.indexOf(d) + 1) % order.length]).warm(); };
  for (const d of order) d.addEventListener("toggle", () => { if (d.open) play(d); else { all.get(d).stop(); d.classList.remove("acting"); } });
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { all.get(order.find(d => d.open) || order[0]).warm(); io.disconnect(); } }, { rootMargin: "150% 0px" }).observe(list);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; const d = order.find(x => x.open); if (seen && d && !d.classList.contains("acting")) play(d); }, { rootMargin: "-30% 0px -30% 0px" }).observe(list);
}
