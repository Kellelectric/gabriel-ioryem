// The calculators' pictures. Each one answers with the visitor's own numbers: the clamp meter and the voltmeter show them,
// the lamp dims with the voltage drop, and panels or battery modules arrive one at a time. Pictures and data come from src/house/bench.py.
let DATA; // where the screens are, and how much of the picture n panels or modules fill
const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)") || {}, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t * t * (3 - 2 * t);
export const PANEL_KW = .45, MODULE_KWH = 5, MOST = { solar: 60, battery: 64 };
export const panels = kwp => Math.max(1, Math.ceil(kwp / PANEL_KW - 1e-9)), modules = kwh => Math.max(1, Math.ceil(kwh / MODULE_KWH - 1e-9));
export const cable = amps => amps < 40 ? 0 : amps < 125 ? 1 : 2; // which of the three cable pictures
export const glow = (drop, volts) => Math.pow(clamp(1 - drop / volts), 3.4); // a filament lamp's light falls much faster than its voltage
export const short = v => v >= 1e5 ? Math.round(v / 1000).toLocaleString("en") + "k" : v >= 1000 ? Math.round(v).toLocaleString("en") : v >= 100 ? v.toFixed(1) : v.toFixed(2);
/** The part of the picture to show for n items: [centre x, centre y, zoom]. fx and fy are the share of the picture the frame can show at once. */
export const frame = (box, fx, fy) => { const [x0, y0, x1, y1] = [box[0] - .05, box[1] - .08, box[2] + .05, box[3] + .16], z = clamp(Math.max((x1 - x0) / fx, (y1 - y0) / fy), .46, 1), hx = fx * z / 2, hy = fy * z / 2; return [clamp((x0 + x1) / 2, hx, 1 - hx), clamp((y0 + y1) / 2, hy, 1 - hy), z]; };
const NAMES = ["amps", "drop", "solar", "battery"], at = f => `/assets/bench/${f}.webp`;
const FILES = { amps: ["amps-0", "amps-0"], drop: ["drop-lit", "drop-dark"], solar: ["solar-full", "solar-empty", "solar-id"], battery: ["battery-full", "battery-empty", "battery-id"] };
const VERT = "attribute vec2 p; varying vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }";
const FRAG = `precision highp float; uniform sampler2D a,b,ids,deep,ink; uniform vec2 shift; uniform vec4 view; uniform mat3 quad; uniform float mode,n,mixed,alpha,push; varying vec2 v;
void main(){ vec2 q=view.xy+(v-.5)*view.zw, r=q; for(int i=0;i<4;i++) r=q-(shift+(q-view.xy)*push)*(texture2D(deep,r).r-.45);
  vec3 A=texture2D(a,r).rgb, B=texture2D(b,r).rgb, c;
  if(mode<1.5) c=mix(B,A,mixed); else { vec2 t=texture2D(ids,r).rg; float i=floor(t.r*255.+.5), k=i<.5?0.:clamp(n-i+1.,0.,1.); c=mix(B,A,k*t.g)+k*(1.-k)*t.g*vec3(.5,.46,.34); }
  if(mode<1.5){ vec3 s=quad*vec3(r,1.); vec2 u=s.xy/s.z; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) c*=1.-texture2D(ink,u).r*.9; }
  gl_FragColor=vec4(c,alpha); }`;
/** Turns the four corners of a screen in the picture (clockwise from top left) into the matrix that reads the picture back into that screen. */
export function unproject(k) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = k, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
  const [a, b, c, e, f, i] = [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0]; // screen to picture, turned round below
  return [f - i * h, i * g - e, e * h - f * g, c * h - b, a - c * g, b * g - a * h, b * i - c * f, c * e - a * i, a * f - b * e];
}
const load = f => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = at(f); });
export async function mount(host) {
  if (navigator.connection?.saveData) return null;
  const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true");
  try {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) throw new Error("no WebGL");
    ({ DATA } = await import("/assets/bench/data.js?v=1"));
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const where = {}, U = n => where[n] ??= gl.getUniformLocation(p, n), one = (n, x) => gl.uniform1f(U(n), x); ["a", "b", "ids", "deep", "ink"].forEach((n, i) => gl.uniform1i(U(n), i));
    const texture = (i, near, one) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = one ? gl.LUMINANCE : gl.RGB; gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, i); for (const [q, x] of [[gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, x); return t; };
    // the readout: dark figures on a transparent screen, redrawn only when they change
    const readout = name => { const c = document.createElement("canvas"); c.width = 512; c.height = name === "amps" ? 356 : 184; const g = c.getContext("2d"); let last = null; const t = texture(c, false, true);
      return { t, say(v, unit) { const s = short(v); if (s === last) return; last = s; const H = c.height; g.fillStyle = "#000"; g.fillRect(0, 0, 512, H); g.fillStyle = "#fff"; let z = name === "amps" ? 178 : 124; do { g.font = `600 ${z}px Archivo, Arial, sans-serif`; z *= .95; } while (g.measureText(s).width > 392); g.textBaseline = "alphabetic"; g.textAlign = "right"; g.fillText(s, 418, H * .84); g.font = `500 ${name === "amps" ? 66 : 52}px Archivo, Arial, sans-serif`; g.textAlign = "left"; g.fillText(unit, 436, H * .84); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, c); } }; };
    await document.fonts?.load("600 40px Archivo").catch(() => {});
    const scene = {}, cables = {}, get = name => scene[name] ??= (async () => { const [a, b, i, d] = await Promise.all([...FILES[name].map(load), ...(FILES[name][2] ? [] : [null]), load(name + "-deep")]); const s = { name, mode: NAMES.indexOf(name), ratio: a.naturalWidth / a.naturalHeight, tex: [texture(a), texture(b), i && texture(i, true), texture(d, false, true)], n: 0, value: null, mixed: 1, size: 0 }; if (DATA.screens[name]) { s.ink = readout(name); s.quad = unproject(DATA.screens[name]); } return (scene[name].ready = s); })();
    const thick = k => cables[k] ??= k ? load("amps-" + k).then(i => texture(i)) : get("amps").then(s => s.first ??= s.tex[0]);
    const now = {}; let current = await get("amps"), before = null, fade = 1, wanted = "amps", w = 0, h = 0, dpr = Math.min(devicePixelRatio || 1, 2), last = 0, visible = true, running = false, alive = true, mx = 0, my = 0, px = 0, py = 0, slow = 0, count = 0, still = reduced.matches, until = 0; current.first = current.tex[0];
    const towards = (x, to, k) => still || x === null ? to : Math.abs(to - x) < Math.abs(to) * .0004 + 1e-4 ? to : x + (to - x) * k;
    const paint = (s, alpha, dt, t) => {
      const fx = Math.min(1, w / h / s.ratio), fy = Math.min(1, s.ratio / (w / h)), k = 1 - Math.exp(-dt * 5); let to = [.5, .5, 1];
      if (s.name === "amps") { s.value = towards(s.value, now.amps, k); s.ink.say(s.value, "A"); const c = cable(now.amps); if (c !== s.size && !s.busy) { s.busy = true; thick(c).then(x => { s.tex[1] = s.tex[0]; s.tex[0] = x; s.mixed = 0; s.size = c; s.busy = false; wake(); }, () => { s.size = c; s.busy = false; }); } s.mixed = still ? 1 : Math.min(1, s.mixed + dt * 1.8); to = [.482, .5, 1]; }
      if (s.name === "drop") { const left = Math.max(0, now.volts - now.drop); s.value = towards(s.value, left, k); s.ink.say(s.value, "V"); s.mixed = towards(s.mixed, glow(now.drop, now.volts), 1 - Math.exp(-dt * 3)); to = [.46, .5, 1]; }
      if (s.ids ?? s.tex[2]) { const m = s.name === "solar" ? Math.min(MOST.solar, panels(now.kwp)) : Math.min(MOST.battery, modules(now.kwh)), rate = Math.max(5, Math.abs(m - s.n) * 1.6) * dt; s.n = still ? m : s.n < m ? Math.min(m, s.n + rate) : Math.max(m, s.n - rate); to = frame(DATA.boxes[s.name][m - 1], fx, fy); }
      const hx = fx * to[2] / 2, hy = fy * to[2] / 2; to[0] = clamp(to[0], hx, 1 - hx); to[1] = clamp(to[1], hy, 1 - hy);
      s.cam = s.cam && !still ? s.cam.map((x, i) => x + (to[i] - x) * (1 - Math.exp(-dt * 2.2))) : to; const z = s.cam[2] * .97, [hw, hh] = [fx * z, fy * z];
      s.tex.forEach((x, i) => { if (x) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); } }); if (s.ink) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, s.ink.t); gl.uniformMatrix3fv(U("quad"), false, s.quad); }
      gl.uniform4f(U("view"), clamp(s.cam[0], hw / 2, 1 - hw / 2), clamp(s.cam[1], hh / 2, 1 - hh / 2), hw, hh); one("mode", s.mode); one("n", s.n); one("mixed", s.mixed); one("alpha", alpha); one("push", 0); gl.uniform2f(U("shift"), still ? 0 : px * .012 + Math.sin(t * .23) * .003, still ? 0 : py * .008 + Math.sin(t * .17) * .0015); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const draw = ms => { const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t; px += (mx - px) * Math.min(1, dt * 4); py += (my - py) * Math.min(1, dt * 4); fade = still ? 1 : Math.min(1, fade + dt * 1.7); gl.activeTexture(gl.TEXTURE5); if (before && fade < 1) paint(before, 1, dt, t); else before = null; gl.activeTexture(gl.TEXTURE5); paint(current, before ? ease(fade) : 1, dt, t); };
    const size = () => { const r = host.getBoundingClientRect(); if (!r.width || (r.width === w && Math.abs(r.height - h) < 1)) return; w = r.width; h = r.height; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); if (now.amps !== undefined) draw(performance.now()); };
    const loop = ms => { if (!alive || !visible || document.hidden || (still && ms > until)) { running = false; return; } const gap = ms - last * 1000; draw(ms); requestAnimationFrame(loop); if (!still && gap < 400) { slow += gap; if (++count === 45) { if (slow / 45 > 30 && dpr > .75) { dpr = Math.max(.75, dpr * .75); w = 0; size(); } count = slow = 0; } } };
    function wake() { until = performance.now() + 120; if (alive && visible && !running && now.amps !== undefined) { running = true; requestAnimationFrame(loop); } }
    canvas.addEventListener("webglcontextlost", () => { alive = false; host.classList.remove("live"); });
    new ResizeObserver(() => { size(); wake(); }).observe(host); new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(host); document.addEventListener("visibilitychange", wake);
    if (matchMedia("(hover: hover)").matches) host.addEventListener("pointermove", e => { const r = host.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); my = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); });
    setTimeout(() => NAMES.slice(1).reduce((q, n) => q.then(() => get(n)), Promise.resolve()).catch(() => {}), 1200); // the other three, once the first is showing
    return { set(station, numbers) {
      Object.assign(now, numbers); const name = NAMES[station];
      if (!canvas.isConnected) { host.querySelector("img").after(canvas); size(); requestAnimationFrame(() => host.classList.add("live")); }
      if (name !== wanted) { wanted = name; get(name).then(s => { if (wanted !== name || current === s) return; before = current; current = s; if (s.tex[2]) s.n = 0; fade = 0; wake(); }).catch(() => {}); }
      wake();
    } };
  } catch (error) { console.info("Moving picture unavailable, using the still one instead.", error?.message); canvas.remove(); return null; }
}
