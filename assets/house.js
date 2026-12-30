// The opening night, shown from pictures rendered in Blender. Each picture comes with a depth map, so the view shifts as the
// reader moves, leaves stir and rain falls. No library: one rectangle and one shader. See README for how the pictures are made.
const VARIANT = { 0: "b", 2: "b", 3: "b", 4: "b" }; // 0 power cut, 2 empty rooms off, 3 generator running, 4 lightning
export const files = (shape, n) => { const p = "/assets/house/" + shape + n, e = shape === "r" ? ".avif" : ".webp"; return [p + e, p + (VARIANT[n] || "") + e, `/assets/house/${shape === "r" ? "t" : shape}${n}d.webp`]; };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const FRAGMENT = `precision highp float;
uniform sampler2D a,a2,ad,b,b2,bd; uniform vec2 size; uniform vec4 fit; uniform vec2 shift; uniform float u,va,vb,time,rain,wind,flash; varying vec2 v;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
// walk to the point of the picture that this pixel sees once the view has moved: near things move more than far ones
vec3 look(sampler2D c,sampler2D c2,sampler2D d,vec2 q,vec2 s,float zoom,float mixer,out float near){
  vec2 p=(q-vec2(.5,.38))/zoom+vec2(.5,.38), r=p; vec4 m;
  for(int i=0;i<4;i++){ m=texture2D(d,r); r=p-(s+(p-vec2(.5,.38))*(zoom-1.)*.3)*(m.r-.3); }
  m=texture2D(d,r); near=m.r; float leaf=smoothstep(.62,.96,m.g);
  r+=leaf*wind*vec2(sin(time*1.7+r.y*31.+r.x*17.)+.5*sin(time*3.1+r.x*57.),.45*sin(time*2.3+r.x*41.))*.0011;
  float w=smoothstep(0.,1.,mixer*2.-1.+near*.9+(mixer-.5)*.2); w=mixer<=0.?0.:mixer>=1.?1.:w;
  return mix(texture2D(c,r).rgb,texture2D(c2,r).rgb,w); }
float drops(vec2 p,float k,float speed){ p.x+=p.y*.07; p*=vec2(k,k*.055); p.y+=time*speed; vec2 i=floor(p); float r=h(i); p.y+=r*7.; i=floor(p); r=h(i+3.1); vec2 f=fract(p); return step(.72,r)*smoothstep(.07,.0,abs(f.x-.5-(r-.86)*2.))*smoothstep(0.,.5,f.y)*smoothstep(1.,.7,f.y); }
void main(){
  vec2 q=v*fit.xy+fit.zw; float n,m; vec3 c=look(a,a2,ad,q,shift,1.035+u*.1,va,n);
  if(u>0.){ vec3 d=look(b,b2,bd,q,shift,1.035+(1.-u)*.07,vb,m); c=mix(c,d,smoothstep(0.,1.,u*1.7-.7*n)); }
  if(rain>0.){ vec2 p=gl_FragCoord.xy/size.y; float s=drops(p,46.,3.1)*.5+drops(p+3.7,78.,3.9)*.34+drops(p+9.1,120.,4.6)*.2; c+=s*rain*(vec3(.3,.36,.44)*(.35+flash*.9)+c*.35); }
  c+=(h(gl_FragCoord.xy*.013+fract(time))-.5)/120.; gl_FragColor=vec4(c,1.);
}`;

export function createHouse(canvas, { shape = "w", still = false } = {}) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) throw new Error("no WebGL");
  const part = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const program = gl.createProgram(); gl.attachShader(program, part(gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }")); gl.attachShader(program, part(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("shader link"); gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ["size", "fit", "shift", "u", "va", "vb", "time", "rain", "wind", "flash"]) U[n] = gl.getUniformLocation(program, n);
  ["a", "a2", "ad", "b", "b2", "bd"].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(program, n), i));

  const sets = [], picture = src => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => no(new Error(src)); i.src = src; });
  const upload = img => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
  let ratio = 1, onChange = () => {};
  const load = async n => { const [base, other, depth] = files(shape, n), all = await Promise.all((other === base ? [base, depth] : [base, other, depth]).map(picture)); ratio = all[0].naturalWidth / all[0].naturalHeight; const t = all.map(upload); sets[n] = other === base ? [t[0], t[0], t[1]] : t; onChange(); };
  const ready = load(0); // the rest follow one at a time, so the first picture and the page never wait for them
  const rest = async () => { await ready; for (let n = 1; n < 6; n++) await load(n).catch(() => {}); };

  let W = 1, H = 1, chapter = 0, cut = false, power = 0, last = 0, storm = 0, struck = 0, mx = 0, my = 0, px = 0, py = 0, onStrike = () => {};
  const bind = (n, slot) => sets[n].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + slot + i); gl.bindTexture(gl.TEXTURE_2D, t); });
  const nearest = n => { while (n > 0 && !sets[n]) n--; return n; };
  return {
    ready, rest,
    resize(w, h, dpr) { W = Math.round(w * dpr); H = Math.round(h * dpr); canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); },
    setChapter(x) { chapter = clamp(x, 0, 5); }, setCut(on) { cut = on; }, point(x, y) { mx = x; my = y; },
    set onStrike(f) { onStrike = f; }, set onChange(f) { onChange = f; },
    get busy() { return power !== (cut || chapter > .3 ? 1 : 0); },
    render(now) {
      if (!sets[0]) return; const dt = Math.min(.05, now - last || .016); last = now;
      const c = Math.min(4, Math.floor(chapter)), from = nearest(c), to = nearest(c + 1), u = from === to ? 0 : chapter - c;
      const goal = cut || chapter > .3 ? 1 : 0; power = still ? goal : goal ? Math.min(1, power + dt / 1.5) : Math.max(0, power - dt / 1.3);
      const wet = smooth(3.55, 3.95, chapter) * (1 - smooth(4.15, 4.5, chapter)); let flash = 0;
      if (wet > .5 && !still) { storm += dt; const t = storm % 8, turn = Math.floor(storm / 8) + 1; flash = t < 1 ? 0 : smooth(1, 1.09, t) * Math.exp(-Math.max(0, t - 1.09) * 1.9); if (t > 1.05 && struck !== turn) { struck = turn; onStrike(); } } else { storm = struck = 0; flash = still ? wet * .8 : 0; }
      const variant = n => n === 0 ? power : n === 2 ? smooth(1.75, 2.12, chapter) : n === 3 ? smooth(2.82, 3.05, chapter) : n === 4 ? -1 : 0;
      px += (mx - px) * Math.min(1, dt * 2.5); py += (my - py) * Math.min(1, dt * 2.5);
      const sway = still ? 0 : Math.sin(now * .23), view = W / H, wide = view > ratio, spare = 1 - (wide ? ratio / view : view / ratio);
      gl.uniform2f(U.size, W, H); wide ? gl.uniform4f(U.fit, 1, 1 - spare, 0, spare * .3) : gl.uniform4f(U.fit, 1 - spare, 1, spare * .5, 0);
      gl.uniform2f(U.shift, sway * .0045 + px * .006, py * .0035 + (still ? 0 : Math.sin(now * .17) * .0015)); gl.uniform1f(U.time, still ? 1 : now % 1000); gl.uniform1f(U.wind, still ? 0 : 1 + wet * 1.3); gl.uniform1f(U.rain, still ? 0 : wet); gl.uniform1f(U.flash, flash);
      const amount = n => { const x = variant(n); return x < 0 ? flash : x; };
      gl.uniform1f(U.u, u); gl.uniform1f(U.va, amount(from)); gl.uniform1f(U.vb, amount(to)); bind(from, 0); bind(to, 3);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
