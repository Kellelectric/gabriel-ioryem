// A photograph with depth. Any element with data-photo="<name>" gets a canvas over its picture: the view moves in as the page scrolls,
// follows the pointer or a drag, and the power comes on. The picture stays for visitors with data saver on or without WebGL.
const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)") || {}, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t * t * (3 - 2 * t);
// how the light arrives, and what goes on moving afterwards
const KIND = { across: 0, up: 1, out: 2 };
export const LIFE = {
  "residential-electrical-installation": { light: "across", at: [.3, .6] }, "hybrid-solar-battery-storage": { light: "up", slow: 3.4, glint: 1 }, "commercial-electrical-upgrade": { light: "up", slow: 3.2, cells: 1 },
  "industrial-machinery-power": { light: "out", at: [.6, .25], hum: 1 }, "cctv-access-control": { light: "out", at: [.69, .42] }, "electrical-fault-power-quality": { light: "out", at: [.7, .4] },
  "smart-building-automation": { light: "out", at: [.67, .47] }, "generator-automatic-transfer": { light: "out", at: [.8, .5], hum: 1 }, "earthing-surge-protection": { storm: 1 }, "ev-charging-infrastructure": { light: "out", at: [.41, .32], pulse: 1 },
  studies: { light: "across", at: [.6, .5] }, cv: { light: "out", at: [.62, .5] }, lost: {}, close: {}
};
const VERT = "attribute vec2 p; varying vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }";
const FRAG = `precision highp float; uniform sampler2D lit,dark,deep; uniform vec2 size,shift,at; uniform vec4 fit; uniform float on,kind,cells,push,time,storm,flash,glint,hum,pulse,two,zoom; varying vec2 v;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float drops(vec2 p,float k,float s){ p.x+=p.y*.07; p*=vec2(k,k*.055); p.y+=time*s; vec2 i=floor(p); float r=h(i); p.y+=r*7.; i=floor(p); r=h(i+3.1); vec2 f=fract(p); return step(.72,r)*smoothstep(.07,0.,abs(f.x-.5-(r-.86)*2.))*smoothstep(0.,.5,f.y)*smoothstep(1.,.7,f.y); }
void main(){ vec2 q=(v*fit.xy+fit.zw-at)/zoom+at, r=q; float d; for(int i=0;i<5;i++){ d=texture2D(deep,r).r; r=q-(shift+(q-at)*push*.085)*(d-.35); }
  if(hum>0.) r+=hum*smoothstep(.5,.8,d)*vec2(sin(time*61.),cos(time*53.))*.00016;
  vec3 a=texture2D(lit,r).rgb,b=two>.5?texture2D(dark,r).rgb:a,c; float l=dot(a,vec3(.33));
  if(storm>.5) c=mix(b,a,flash);
  else { float far=kind<.5?abs(r.x-at.x)*1.2:kind<1.5?1.-r.y:length((r-at)*vec2(1.6,1.)); float n=cells>.5?h(floor(r*vec2(46.,30.)))*.3:h(floor(r*9.))*.03; c=mix(b,a,smoothstep(0.,.3,on*1.75-far-n)); }
  if(glint>0.){ float s=fract(time*.06)*2.4-.7, w=exp(-pow((r.x+r.y*.35-s)*7.,2.)); c+=glint*w*smoothstep(.02,.16,c.b-c.r)*vec3(.34,.36,.36)*on; }
  if(pulse>0.) c+=vec3(.05,1.,.4)*smoothstep(.12,.4,a.g-max(a.r,a.b))*(.5+.5*sin(time*1.9))*.55*on;
  if(storm>.5){ vec2 p=gl_FragCoord.xy/size.y; float s=drops(p,46.,3.1)*.5+drops(p+3.7,78.,3.9)*.34+drops(p+9.1,120.,4.6)*.2; c+=s*(vec3(.3,.36,.44)*(.35+flash*.9)+c*.35); }
  gl_FragColor=vec4(c+(h(gl_FragCoord.xy*.013+fract(time))-.5)/120.,1.); }`;

const load = src => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });
export async function mount(host) {
  const img = host.querySelector("img"), life = LIFE[host.dataset.photo] || {}, { lit, deep } = host.dataset; if (!img || !deep) return null;
  const plain = () => { if (lit) { img.removeAttribute("srcset"); img.src = lit; } return null; }; // without the moving view, show the picture with its light on
  if (navigator.connection?.saveData) return null;
  if (reduced.matches) return plain();
  const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true");
  try {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) throw new Error("no WebGL");
    const [a, b, d] = await Promise.all([load(lit || img.currentSrc || img.src), lit ? load(img.currentSrc || img.src) : null, load(deep)]);
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    const at = {}, U = n => at[n] ??= gl.getUniformLocation(p, n), one = (n, x) => gl.uniform1f(U(n), x);
    [["lit", a], ["dark", b], ["deep", d]].forEach(([n, i], k) => { if (!i) return; gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [q, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, x); gl.uniform1i(U(n), k); });
    one("two", b ? 1 : 0); one("kind", KIND[life.light] ?? 0); one("cells", life.cells || 0); one("storm", life.storm || 0); one("glint", life.glint || 0); one("hum", life.hum || 0); one("pulse", life.pulse || 0);
    const ratio = a.naturalWidth / a.naturalHeight, [ox, oy] = getComputedStyle(img).objectPosition.split(" ").map(x => parseFloat(x) / 100); gl.uniform2f(U("at"), ...(life.at || [ox, .45]));
    let W = 0, H = 0, w = 0, h = 0, dpr = Math.min(devicePixelRatio || 1, 2), t0 = 0, last = 0, visible = false, running = false, alive = true, mx = 0, my = 0, px = 0, py = 0, drag = null, dx = 0, dy = 0, slow = 0, n = 0;
    const draw = now => {
      const s = now / 1000; if (!t0 && visible) t0 = s + .35; const dt = Math.min(.05, s - last || .016); last = s;
      if (!drag) { dx *= Math.exp(-dt * .9); dy *= Math.exp(-dt * .9); } px += (mx + dx - px) * Math.min(1, dt * 4); py += (my + dy - py) * Math.min(1, dt * 4);
      const r = host.getBoundingClientRect(), go = clamp((innerHeight - r.top) / (innerHeight + r.height)), on = t0 ? ease(clamp((s - t0) / (life.slow || 2.2))) : 0;
      const start = r.top + scrollY < innerHeight * .5 ? clamp(-r.top / r.height) : go; // an opening starts at rest; a picture further down moves as it passes
      const k = life.storm && t0 ? (s - t0) % 13 : 0, flash = k < 1 ? 0 : ease(clamp((k - 1) / .6)) * Math.exp(-Math.max(0, k - 2) * .9); // the lightning swells and fades, it never flickers
      one("on", on); one("flash", flash); one("time", s % 1000); // the first frame lies exactly on the still picture; from there the camera eases in
      const settled = t0 ? ease(clamp((s - t0) / 3.4)) : 0, near = start * 1.5 + settled * .35; one("push", near); one("zoom", 1 + settled * .05 + near * .03); gl.uniform2f(U("shift"), (px * .016 + Math.sin(s * .23) * .0045) * settled, (py * .010 + Math.sin(s * .17) * .002) * settled);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => { const r = host.getBoundingClientRect(); if (!r.width || (r.width === w && Math.abs(r.height - h) < 1)) return; w = r.width; h = r.height; W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round(h * dpr); gl.viewport(0, 0, W, H); gl.uniform2f(U("size"), W, H); const view = w / h, wide = view > ratio, spare = 1 - (wide ? ratio / view : view / ratio); wide ? gl.uniform4f(U("fit"), 1, 1 - spare, 0, spare * oy) : gl.uniform4f(U("fit"), 1 - spare, 1, spare * ox, 0); draw(performance.now()); };
    const loop = now => {
      if (!alive || !visible || document.hidden) { running = false; return; } const gap = now - last * 1000; draw(now); requestAnimationFrame(loop);
      if (gap < 400) { slow += gap; if (++n === 45) { if (slow / 45 > 30 && dpr > .75) { dpr = Math.max(.75, dpr * .75); w = 0; size(); } n = slow = 0; } }
    };
    const wake = () => { if (alive && visible && !running) { running = true; requestAnimationFrame(loop); } };
    img.after(canvas); size(); requestAnimationFrame(() => host.classList.add("live"));
    canvas.addEventListener("webglcontextlost", () => { alive = false; host.classList.remove("live"); plain(); });
    new ResizeObserver(size).observe(host); new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { threshold: .12 }).observe(host); document.addEventListener("visibilitychange", wake);
    if (matchMedia("(hover: hover)").matches) host.parentElement.addEventListener("pointermove", e => { const r = host.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); my = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); });
    // drag to look around; up and down still scrolls the page on a phone
    canvas.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => { if (!drag) return; dx = clamp(dx + (drag[0] - e.clientX) / 110, -2.4, 2.4); dy = clamp(dy + (drag[1] - e.clientY) / 160, -1.5, 1.5); drag = [e.clientX, e.clientY]; });
    for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => { drag = null; });
    return { wake };
  } catch (error) { console.info("Moving picture unavailable, using the still one instead.", error?.message); canvas.remove(); return plain(); }
}
const start = () => { const later = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting) { later.unobserve(e.target); mount(e.target); } }), { rootMargin: "60% 0px" }); document.querySelectorAll("[data-photo]").forEach(h => later.observe(h)); };
if (typeof document !== "undefined") document.readyState === "complete" ? start() : addEventListener("load", start);
