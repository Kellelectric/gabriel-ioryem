// Study cards with depth. One small WebGL renderer draws every card in view, so a page with ten of them stays light.
// The picture leans as it passes up the screen and follows the pointer, and its power comes on once. The still picture stays underneath.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t * t * (3 - 2 * t);
const VERT = "attribute vec2 p; varying vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }";
const FRAG = `precision highp float; uniform sampler2D pic,deep; uniform vec2 shift; uniform float on,zoom; varying vec2 v;
void main(){ vec2 q=(v-.5)/zoom+.5, r=q; for(int i=0;i<4;i++){ float d=texture2D(deep,r).r; r=q-(shift+(q-.5)*.03*(zoom-1.)*9.)*(d-.4); } vec3 c=texture2D(pic,r).rgb;
  float far=length((r-vec2(.5,.45))*vec2(1.3,1.)), k=smoothstep(0.,.35,on*1.35-far); vec3 night=c*vec3(.30,.38,.46); gl_FragColor=vec4(mix(night,c,k),1.); }`;
/** How far the view leans for a card whose middle is at `y` (0 top of the screen, 1 bottom). */
export const lean = y => clamp(.5 - y, -.75, .75);

export function deck(cards, { hover = false } = {}) {
  if (navigator.connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches || !cards.length) return null;
  const screen = document.createElement("canvas"), gl = screen.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "low-power" }); if (!gl) return null;
  const program = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.info("Cards stay still:", gl.getShaderInfoLog(x)); return null; } gl.attachShader(program, x); }
  gl.linkProgram(program); gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(program, n), at = { pic: U("pic"), deep: U("deep"), shift: U("shift"), on: U("on"), zoom: U("zoom") }; gl.uniform1i(at.pic, 0); gl.uniform1i(at.deep, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const texture = i => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [q, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, x); return t; };
  const load = src => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });
  let mx = 0, my = 0, px = 0, py = 0, raf = 0, last = 0, dead = false; const list = cards.map(card => ({ card, img: card.querySelector("img"), near: false, t0: 0, y: null, ready: false })).filter(c => c.img);
  const open = async c => {
    if (c.asked) return; c.asked = true;
    try {
      const src = c.img.currentSrc || c.img.src, [a, d] = await Promise.all([load(src), load(src.replace(/\.webp.*$/, "-deep.webp"))]); if (dead) return;
      c.pic = texture(a); c.deep = texture(d); c.canvas = document.createElement("canvas"); c.canvas.setAttribute("aria-hidden", "true"); c.w = a.naturalWidth; c.h = a.naturalHeight; c.ctx = c.canvas.getContext("2d", { alpha: false }); c.ready = true; const r = c.card.getBoundingClientRect(), seen = r.top < innerHeight && r.bottom > 0; if (seen) c.t0 = -1e9; /* already on screen: it never goes dark */ draw(c, seen ? 1 : 0); c.img.after(c.canvas); c.card.classList.add("deep"); wake();
    } catch { /* the still picture stays */ }
  };
  const fit = c => { const r = c.img.parentElement.getBoundingClientRect(), box = c.canvas.parentElement ? c.canvas.getBoundingClientRect() : r, dpr = Math.min(devicePixelRatio || 1, 2), k = clamp(Math.max(box.height * dpr / c.h, c.card.offsetWidth * dpr / c.w), .25, 1), W = Math.round(c.w * k / 16) * 16; if (Math.abs(c.canvas.width - W) > 48) { c.canvas.width = W; c.canvas.height = Math.round(W * c.h / c.w); } };
  const draw = (c, on) => {
    fit(c); const { width: W, height: H } = c.canvas; if (screen.width < W || screen.height < H) { screen.width = Math.max(screen.width, W); screen.height = Math.max(screen.height, H); }
    gl.viewport(0, 0, W, H); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.pic); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, c.deep); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(at.shift, px * .020, (c.y ?? 0) * .050 - py * .012); gl.uniform1f(at.on, on); gl.uniform1f(at.zoom, 1.055); gl.drawArrays(gl.TRIANGLES, 0, 3); c.ctx.drawImage(screen, 0, screen.height - H, W, H, 0, 0, W, H);
  };
  const frame = now => {
    raf = 0; if (dead || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; px += (mx - px) * Math.min(1, dt * 5); py += (my - py) * Math.min(1, dt * 5); let busy = Math.abs(mx - px) + Math.abs(my - py) > .004;
    for (const c of list) {
      if (!c.ready || !c.near) continue; const r = c.card.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
      const want = lean((r.top + r.height / 2) / innerHeight); c.y = c.y === null ? want : c.y + (want - c.y) * Math.min(1, dt * 7); if (Math.abs(want - c.y) > .002) busy = true;
      if (!c.t0 && r.top < innerHeight * .86) c.t0 = now; const on = c.t0 ? ease(clamp((now - c.t0) / 1500)) : 0; if (c.t0 && on < 1) busy = true;
      draw(c, on);
    }
    if (busy) wake();
  };
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  const watch = new IntersectionObserver(all => { all.forEach(e => { const c = list.find(x => x.card === e.target); c.near = e.isIntersecting; if (c.near) open(c); }); wake(); }, { rootMargin: "60% 0px" }); list.forEach(c => watch.observe(c.card));
  addEventListener("scroll", wake, { passive: true }); addEventListener("resize", wake); document.addEventListener("visibilitychange", wake);
  if (hover) addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; if (list.some(c => c.near)) wake(); }, { passive: true });
  screen.addEventListener("webglcontextlost", () => { dead = true; list.forEach(c => { c.canvas?.remove(); c.card.classList.remove("deep"); }); });
  return { wake };
}
