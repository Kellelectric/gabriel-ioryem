// The opening night. The six stops are photographic pictures rendered in Blender; between them the camera really flies: each flight
// is a short set of rendered frames with their depth and camera, and the shader rebuilds every view in between from the two nearest.
// Cars, rain, exhaust and the strike's way to earth are drawn into that space. No library. See README for how the pictures are made.
const VARIANT = { 0: "b", 4: "b" }, BASE = { 2: "b", 3: "b" }; // 0 power cut, 4 lightning; 2 has its empty rooms off and 3 its generator running
export const files = (shape, n) => { const p = "/assets/house/" + shape + n, e = shape === "r" ? ".avif" : ".webp", base = p + (BASE[n] || "") + e; return [base, VARIANT[n] ? p + VARIANT[n] + e : base, `/assets/house/${shape === "r" ? "t" : shape}${n}d.webp`]; };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

// where the camera stands for each stop: place, what it looks at, field of view, picture shift. The same numbers are in src/house/render.py.
const STOPS = {
  w: [[[23, 6.4, 33], [-1, 6, -3], 38, [.2, .02]], [[40, 27, 58], [-4, 3, -16], 38, [.17, .02]], [[12.5, 4.6, 21], [-1.2, 4.4, 0], 40, [.2, .02]], [[12.7, 2.3, 7.4], [9.4, 1.95, -1.6], 46, [.2, .02]], [[-21, 2.4, 25], [-3.2, 7.6, 0], 46, [.18, .02]], [[18, 14.5, 26], [-1, 7.6, -6], 44, [.17, .04]]],
  t: [[[19, 4.6, 38], [-.9, 5.6, 0], 54, [0, -.17]], [[36, 27, 58], [1, 3, -7], 48, [0, -.17]], [[9.5, 4, 27], [-1, 4.7, 0], 50, [0, -.17]], [[12.6, 2.5, 10], [9.75, 2.15, -1.6], 52, [0, -.17]], [[-19, 2.2, 29], [-2.2, 7, 0], 58, [0, -.15]], [[18, 18, 36], [-1.2, 6.2, -4], 50, [0, -.15]]]
};
const ASPECT = { w: 1720 / 968, t: 1000 / 1900 };
export function cameraAt(shape, c, t) {
  const V = STOPS[shape === "w" ? "w" : "t"], a = V[c], b = V[Math.min(5, c + 1)], s = Math.sin(Math.PI * t), p = a[0].map((x, i) => mix(x, b[0][i], t)), g = a[1].map((x, i) => mix(x, b[1][i], t));
  p[1] += s * 1.2; if (c === 3) { p[2] += s * 26; p[1] += s * 5; } if (c === 4) p[2] += s * 16;
  const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const f = unit(g.map((x, i) => x - p[i])), r = unit(cross(f, [0, 1, 0])), asp = ASPECT[shape === "w" ? "w" : "t"];
  return { p, r, u: cross(r, f), f, l: [Math.tan(mix(a[2], b[2], t) * Math.PI / 360), asp, -mix(a[3][0], b[3][0], t) * asp, mix(a[3][1], b[3][1], t)] };
}
// a point of the world in picture coordinates (0 to 1, y down) and its distance
const project = (c, x) => { const d = x.map((v, i) => v - c.p[i]), dot = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], z = dot(c.f); return [((dot(c.r) / z / c.l[0] - 2 * c.l[2]) / c.l[1] + 1) / 2, (1 - (dot(c.u) / z / c.l[0] - 2 * c.l[3])) / 2, z]; };

const FRAGMENT = `precision highp float;
#define STEPS 28
uniform sampler2D a,a2,ad,fa,da,fb,db,car; uniform vec2 size; uniform vec4 fit; uniform vec2 shift; uniform float va,time,rain,wind,flash,fly,blend,gen,strike,stars,lamps,dip,spark; varying vec2 v;
uniform mat4 C,A,B; uniform vec4 Cl,Al,Bl; uniform vec3 hi; uniform vec2 sharp; uniform vec4 cars; uniform vec3 rod[5]; uniform vec4 arc;
const vec2 MID=vec2(.5,.38);
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
vec3 still(vec2 r,float near){ float w=smoothstep(0.,1.,va*2.-1.+near*.9+(va-.5)*.2); w=va<=0.?0.:va>=1.?1.:w; return mix(texture2D(a,r).rgb,texture2D(a2,r).rgb,w); }
// at a stop: near things shift a little more than far ones, and leaves stir
vec3 rest(vec2 p){ vec2 r=p; vec4 m; for(int i=0;i<4;i++){ m=texture2D(ad,r); r=p-(shift+(p-MID)*.0105)*(m.r-.3); }
  m=texture2D(ad,r); float leaf=smoothstep(.62,.96,m.g); r+=leaf*wind*vec2(sin(time*1.7+r.y*31.+r.x*17.)+.5*sin(time*3.1+r.x*57.),.45*sin(time*2.3+r.x*41.))*.0011; return still(r,m.r); }
vec3 ray(vec2 q){ vec2 n=vec2(q.x*2.-1.,1.-2.*q.y); return C[2].xyz+C[0].xyz*(n.x*Cl.y+2.*Cl.z)*Cl.x+C[1].xyz*(n.y+2.*Cl.w)*Cl.x; }
vec3 seen(mat4 M,vec4 l,vec3 x){ vec3 d=x-M[3].xyz; float z=max(.05,dot(d,M[2].xyz)); return vec3((dot(d,M[0].xyz)/z/l.x-2.*l.z)/l.y*.5+.5,.5-.5*(dot(d,M[1].xyz)/z/l.x-2.*l.w),z); }
float far(sampler2D d,vec2 q,float k){ float s=texture2D(d,q).r; return 1./max(s*s*k,.0006); }
// Walk along the ray from near to far and stop where it first meets the picture's surface; thin things such as gate bars are met or passed, never smeared.
vec4 find(sampler2D d,float k,mat4 M,vec4 l,vec3 D){ float top=min(sqrt(k)*1.02,1.8),low=sqrt(.0006),w=top,best=low,miss=9.,e; vec3 s;
  for(int i=0;i<=STEPS;i++){ w=mix(top,low,float(i)/float(STEPS)); s=seen(M,l,C[3].xyz+D/(w*w)); float m=texture2D(d,s.xy).r*sqrt(k); e=m-sqrt(1./s.z);
    if(abs(e)<miss){ miss=abs(e); best=w; } if(e>=0.&&e<(top-low)/float(STEPS)*1.6+.004){ best=w; break; } }
  float z=1./(best*best); for(int i=0;i<4;i++){ s=seen(M,l,C[3].xyz+D*z); z=clamp(z*mix(1.,far(d,s.xy,k)/s.z,.85),.3,1700.); }
  s=seen(M,l,C[3].xyz+D*z); e=abs(far(d,s.xy,k)/s.z-1.); vec2 o=max(-s.xy,s.xy-1.); return vec4(s.xy,z,exp(-e*24.)*(1.-smoothstep(-.1,0.,max(o.x,o.y))*.985)*(1.-smoothstep(0.,.02,max(o.x,o.y)))); }
float drops(vec2 p,float k,float speed){ p.x+=p.y*.07; p*=vec2(k,k*.055); p.y+=time*speed; vec2 i=floor(p); float r=h(i); p.y+=r*7.; i=floor(p); r=h(i+3.1); vec2 f=fract(p); return step(.72,r)*smoothstep(.07,.0,abs(f.x-.5-(r-.86)*2.))*smoothstep(0.,.5,f.y)*smoothstep(1.,.7,f.y); }
// one car: its shadow, its beams on what they fall on, the car itself (drawn beforehand into its own layer), then the glare of its lamps
void drive(inout vec3 c,vec3 D,vec3 X,float z,vec2 q,float x,float way,float lane){
  if(abs(x)>95.) return; vec3 o=X-vec3(x,0.,lane); if(o.y<.35){ vec2 s=max(abs(o.xz)-vec2(1.95,.6),0.); c*=1.-.86*exp(-dot(s,s)*7.)*smoothstep(.35,.1,o.y); }
  vec3 e=o-vec3(way*2.1,.66,0.); float al=e.x*way, w=length(e.yz*vec2(1.5,1.)), on=smoothstep(0.,.8,al)*exp(-w*w/(.5+al*al*.055))/(1.+al*al*.011);
  c+=(c*2.6+.035)*vec3(1.,.93,.78)*on*lamps*.75; vec3 b=o-vec3(-way*2.5,.6,0.); c+=(c*1.3+.02)*vec3(1.,.07,.03)*lamps*exp(-dot(b,b)*.5)*.38;
  float t=(lane-C[3].z)/D.z; if(t>.5&&t<z+1.9){ vec3 P=C[3].xyz+D*t; if(abs(P.x-x)<3.6&&P.y>-3.&&P.y<4.){ vec4 k=texture2D(car,gl_FragCoord.xy/size); c=c*(1.-k.a)+k.rgb; } }
  vec3 to=normalize(C[3].xyz-vec3(x,.66,lane)); float ahead=to.x*way;
  for(int i=0;i<4;i++){ bool front=i<2; float side=(i==0||i==2)?.66:-.66, sees=smoothstep(-.12,.55,front?ahead:-ahead); vec3 s=seen(C,Cl,vec3(x+way*(front?2.2:-2.42),front?.68:.82,lane+side)); if(sees<=0.||s.z<1.||s.z>z+1.8) continue;
    vec2 g=(q-s.xy)*vec2(Cl.y,1.)*s.z*2.*Cl.x; float r=dot(g,g); c+=lamps*sees*(front?vec3(1.,.95,.84):vec3(1.,.06,.03))*(exp(-r*60.)*(front?1.1:.35)+exp(-r*5.)*(front?.34:.13)+exp(-r*.9)*(front?.12:.04)); } }
void main(){
  vec2 q=(v*fit.xy+fit.zw-MID)/1.035+MID; vec3 D=ray(q),c; float z;
  if(fly>0.){
    vec4 s=find(da,hi.x,A,Al,D), t=find(db,hi.y,B,Bl,D);
    float w0=(1.-blend)*s.w+.0005*(1.-blend), w1=blend*t.w+.0005*blend; if(s.z<t.z*.94) w0*=1.+3.*s.w; if(t.z<s.z*.94) w1*=1.+3.*t.w; float k=w1/(w0+w1);
    vec3 x=sharp.x>.5?still(s.xy,.4):texture2D(fa,s.xy).rgb, y=sharp.y>.5?still(t.xy,.4):texture2D(fb,t.xy).rgb; c=mix(x,y,k); z=mix(s.z,t.z,step(.5,k));
    if(fly<1.) c=mix(rest(q),c,fly);
  } else { c=rest(q); z=hi.z>.5?far(da,q,hi.x):900.; }
  vec3 X=C[3].xyz+D*z;
  if(stars>0.&&z>140.){ float l=dot(c,vec3(.33)), s=smoothstep(.58,.9,l); c*=1.+s*stars*.45*sin(time*(1.3+2.*h(floor(q*190.)))+40.*h(floor(q*190.)+7.)); }
  if(hi.z>.5){
    // the moment the supply changes over: the house's own light, and what it throws outside, sags and comes back
    if(dip>0.){ float warm=smoothstep(.03,.24,c.r-c.b)*(1.-smoothstep(12.,34.,length(X.xz-vec2(0.,3.))))*(1.-smoothstep(11.,15.,X.y)); float lit=smoothstep(.34,.6,dot(c,vec3(.33)))*step(max(abs(X.x),abs(X.z-1.)),12.); c*=1.-dip*max(warm,lit); }
    if(spark>0.){ vec3 s=seen(C,Cl,arc.xyz); if(dot(arc.xyz-C[3].xyz,C[2].xyz)>1.){ vec2 g=(q-s.xy)*vec2(Cl.y,1.)*s.z*2.*Cl.x; float d=dot(g,g)*arc.w; c+=vec3(.75,.88,1.)*spark*(exp(-d*7.)*1.6+exp(-d*.22)*.45); } }
    float g=(.04-C[3].y)/D.y; vec3 Y=g>0.&&abs(g/z-1.)<.07?C[3].xyz+D*g:X; // the road is flat: take it from the camera, not from the coarser depth
    if(cars.y<900.) drive(c,D,Y,z,q,cars.y,-1.,15.6); if(cars.x<900.) drive(c,D,Y,z,q,cars.x,1.,19.3);
    if(gen>0.){ vec3 e=vec3(10.2,3.32,-3.28); float ez=dot(e-C[3].xyz,C[2].xyz); if(ez>1.&&ez<z+.4){ vec3 P=C[3].xyz+D*ez-e; vec2 g=vec2(dot(P,C[0].xyz),P.y); g.x-=g.y*.22; if(g.y>-.1&&g.y<4.5){ float w=.09+g.y*.3, f=n2(vec2(g.x*2.6,g.y*1.5-time*1.5))*.6+n2(vec2(g.x*6.,g.y*3.4-time*2.6)+4.)*.4; c=mix(c,vec3(.52,.50,.48)*(.5+.5*exp(-g.y*1.1)),gen*.8*exp(-g.x*g.x/(w*w))*smoothstep(-.1,.1,g.y)*exp(-g.y*.42)*smoothstep(.08,.55,f)); } } }
    if(strike>0.){ float s=0.,run=strike*6.9; vec2 k=vec2(Cl.y,1.); for(int i=0;i<4;i++){ vec3 m=rod[i],n=rod[i+1]; vec2 o=(q-m.xy)*k,l=(n.xy-m.xy)*k; float u=clamp(dot(o,l)/dot(l,l),0.,1.),d=length(o-l*u)*mix(m.z,n.z,u)*2.*Cl.x,at=run-float(i)-u; if(mix(m.z,n.z,u)<z+1.) s+=(exp(-d*d*90.)*1.2+exp(-d*d*4.)*.28)*smoothstep(0.,.12,at)*exp(-max(0.,at)*.55); }
      c+=vec3(.55,.8,1.)*s; if(X.y<.7){ float r=length(X.xz-vec2(-8.6,6.4)); for(int j=0;j<3;j++){ float p=(strike-.5-float(j)*.28)/1.5; if(p>0.&&p<1.) c+=vec3(.4,1.,.7)*(1.-p)*.7*smoothstep(.22,.0,abs(r-.6-p*6.)); } } }
  }
  if(rain>0.){ vec2 p=gl_FragCoord.xy/size.y; float s=drops(p,46.,3.1)*.5+drops(p+3.7,78.,3.9)*.34+drops(p+9.1,120.,4.6)*.2; c+=s*rain*(vec3(.3,.36,.44)*(.35+flash*.9)+c*.35); }
  c+=(h(gl_FragCoord.xy*.013+fract(time))-.5)/120.; gl_FragColor=vec4(c,1.);
}`;

// The car itself is real geometry, so it is right from the street and from the air. Its paint and glass mirror the sky, the ground and the lit house.
const CAR_V = `attribute vec3 at; attribute vec2 kind; attribute vec4 facing; attribute vec3 tint; uniform mat4 C; uniform vec4 Cl,fit; uniform vec4 car; varying vec3 n,w,t; varying vec2 k; varying float along;
void main(){ vec3 p=at*3.2767, m=facing.xyz; float wheel=floor(facing.w*127.+.5); if(wheel>.5){ vec2 o=vec2(wheel<1.5?1.481:-1.384,.33), q=p.xy-o; float a=-car.w, s=sin(a), c=cos(a); p.xy=o+vec2(q.x*c-q.y*s,q.x*s+q.y*c); m.xy=vec2(m.x*c-m.y*s,m.x*s+m.y*c); }
  along=p.x; p=vec3(p.x*car.y,p.y+.03,p.z*car.y); n=vec3(m.x*car.y,m.y,m.z*car.y); w=p+vec3(car.x,0.,car.z); t=tint; k=vec2(kind.x,floor(kind.y*255.+.5)); vec3 d=w-C[3].xyz; float z=dot(d,C[2].xyz);
  vec2 q=vec2((dot(d,C[0].xyz)/Cl.x-2.*Cl.z*z)/Cl.y+z,z-dot(d,C[1].xyz)/Cl.x+2.*Cl.w*z)*.5; q=((q-vec2(.5,.38)*z)*1.035+vec2(.5,.38)*z-fit.zw*z)/fit.xy; gl_Position=vec4(q.x*2.-z,z-q.y*2.,(z*220.6-201.)/219.6,z); }`;
const CAR_F = `precision highp float; varying vec3 n,w,t; varying vec2 k; varying float along; uniform mat4 C; uniform vec3 top,edge,sun,aim,paint; uniform float night,lamps;
vec3 around(vec3 r){ vec3 c=mix(edge,top,smoothstep(0.,.55,r.y)); vec3 low=mix(edge*.16,vec3(.02),night); c=mix(low,c,smoothstep(-.06,.05,r.y)); float home=exp(-pow((r.y-.12)*5.,2.))*smoothstep(.1,.75,-r.z)*(.55+.45*sin(r.x*22.+w.x*.7)); return c+vec3(1.,.66,.30)*home*mix(.35,1.1,night)*(1.-step(.99,sun.x*1.01))+sun*pow(max(dot(r,aim),0.),260.)*3.; }
void main(){ vec3 N=normalize(n), V=normalize(C[3].xyz-w); if(dot(N,V)<0.) N=-N; float a=k.x, f=pow(1.-max(dot(N,V),0.),5.), kind=k.y; vec3 R=reflect(-V,N), T=pow(t,vec3(2.2));
  vec3 light=mix(edge*.22,mix(edge,top,.5+.5*N.y)*1.05,.5+.5*N.y)*a+sun*max(dot(N,aim),0.)*smoothstep(.25,.7,a)+vec3(1.,.62,.27)*max(-N.z*.8+.15,0.)*mix(.12,.34,night)*a, m=around(R)*mix(.25,1.,smoothstep(.1,.8,a)), c;
  if(kind<.5) c=paint*light+m*(.055+.95*f)+paint*around(normalize(R+N*.6))*.35*a;
  else if(kind<1.5) c=vec3(.006)*light+m*(.09+.91*f);
  else if(kind<2.5) c=m*vec3(.80,.81,.82)*(.6+.4*f)*max(T.r*1.3,.25);
  else if(kind<3.5) c=min(T,vec3(.05))*light+m*(.018+.3*f);
  else if(kind<4.5){ bool rear=along<0.; c=T*light*.9+m*(.08+.9*f); float red=smoothstep(.12,.5,t.r-t.g); c+=lamps*(rear?vec3(1.,.05,.02)*red*1.5:vec3(1.,.96,.88)*smoothstep(.25,.8,t.g)*1.7); }
  else if(kind<5.5) c=vec3(.018)*light+m*.012; else c=vec3(.5)*light+m*(.30+.6*f);
  c=1.-exp(-c*mix(1.05,.8,smoothstep(.0,.3,edge.r-.2))); gl_FragColor=vec4(pow(c,vec3(.4545)),1.); }`;
// the light at each stop: sky above, sky at the horizon, sun, and how much of the light is the house's own
const SKY = [[[.30, .30, .42], [.86, .58, .40], [0, 0, 0], .35], [[.030, .055, .10], [.075, .095, .14], [0, 0, 0], 1], [[.026, .055, .105], [.05, .085, .13], [0, 0, 0], 1], [[.022, .045, .085], [.04, .07, .11], [0, 0, 0], 1], [[.05, .065, .08], [.10, .12, .14], [0, 0, 0], .9], [[.26, .38, .56], [.78, .64, .50], [1.5, 1.12, .74], 0]];

export function createHouse(canvas, { shape = "w", still = false, flights = true } = {}) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) throw new Error("no WebGL");
  const part = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const program = gl.createProgram(); gl.attachShader(program, part(gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }")); gl.attachShader(program, part(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("shader link"); gl.useProgram(program);
  // moving views are drawn at the size of the flight frames and then enlarged, so a phone with a dense screen keeps up
  const enlarge = gl.createProgram(); gl.attachShader(enlarge, part(gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }")); gl.attachShader(enlarge, part(gl.FRAGMENT_SHADER, "precision mediump float; uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor=vec4(texture2D(t,v).rgb,1.); }"));
  gl.bindAttribLocation(enlarge, 0, "p"); gl.bindAttribLocation(program, 0, "p"); gl.linkProgram(enlarge); gl.linkProgram(program); gl.useProgram(program);
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const where = {}, U = n => where[n] ??= gl.getUniformLocation(program, n), one = (n, x) => gl.uniform1f(U(n), x);
  ["a", "a2", "ad", "fa", "da", "fb", "db", "car"].forEach((n, i) => gl.uniform1i(U(n), i));

  const picture = src => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => no(new Error(src)); i.src = src; });
  const upload = (img, { exact = false, clear = false, into = null } = {}) => { const t = into || gl.createTexture(), k = clear ? gl.RGBA : gl.RGB, m = exact ? gl.NEAREST : gl.LINEAR; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, k, k, gl.UNSIGNED_BYTE, img); for (const [n, x] of [[gl.TEXTURE_MIN_FILTER, m], [gl.TEXTURE_MAG_FILTER, m], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, x); return t; };
  const blank = upload(new ImageData(new Uint8ClampedArray(4), 1, 1), { clear: true }); 

  /* the cars: one model drawn twice into a layer of its own, which the scene then puts behind or in front of things */
  const layer = { texture: gl.createTexture(), frame: gl.createFramebuffer(), depth: gl.createRenderbuffer(), w: 0, h: 0 }; let car = null;
  const loadCar = async () => {
    const r = await fetch("/assets/house/car.bin"); if (!r.ok || !("DecompressionStream" in window)) return;
    const buf = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), [verts, count] = new Uint32Array(buf, 0, 2), p = gl.createProgram();
    gl.attachShader(p, part(gl.VERTEX_SHADER, CAR_V)); gl.attachShader(p, part(gl.FRAGMENT_SHADER, CAR_F)); ["at", "kind", "facing", "tint"].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("car");
    const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, 8, verts * 16), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, 8 + verts * 16, count * 2), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); const at = {}; car = { p, vb, count, u: n => at[n] ??= gl.getUniformLocation(p, n) }; onChange();
  };
  const drawCars = (cam, fit, c, u, lamps, places, W, H) => {
    const w = Math.min(2400, Math.round(W * 1.5)), h = Math.round(H * w / W);
    if (w !== layer.w || h !== layer.h) {
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, layer.texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [n, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, x);
      gl.bindRenderbuffer(gl.RENDERBUFFER, layer.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, layer.frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, layer.texture, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, layer.depth); layer.w = w; layer.h = h;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.frame); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(car.p); gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER, car.vb); [[3, gl.SHORT, true, 0], [2, gl.UNSIGNED_BYTE, true, 6], [4, gl.BYTE, true, 8], [3, gl.UNSIGNED_BYTE, true, 12]].forEach(([n, type, norm, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, 16, off); });
    const a = SKY[c], b = SKY[Math.min(5, c + 1)], k = smooth(0, 1, u), three = (n, i) => gl.uniform3fv(car.u(n), a[i].map((x, j) => mix(x, b[i][j], k)));
    gl.uniformMatrix4fv(car.u("C"), false, [...cam.r, 0, ...cam.u, 0, ...cam.f, 0, ...cam.p, 1]); gl.uniform4f(car.u("Cl"), ...cam.l); gl.uniform4f(car.u("fit"), ...fit); three("top", 0); three("edge", 1); three("sun", 2); gl.uniform1f(car.u("night"), mix(a[3], b[3], k)); gl.uniform1f(car.u("lamps"), lamps); gl.uniform3f(car.u("aim"), .74, .42, .53);
    places.forEach(([x, way, lane, paint]) => { if (Math.abs(x) > 95) return; gl.uniform3f(car.u("paint"), ...paint); gl.uniform4f(car.u("car"), x, way, lane, x * way / .33); gl.drawElements(gl.TRIANGLES, car.count, gl.UNSIGNED_SHORT, 0); });
    gl.disable(gl.DEPTH_TEST); for (let i = 1; i < 4; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(program); gl.viewport(0, 0, W, H);
  };

  /* the six stops */
  const sets = []; let ratio = 1, onChange = () => {};
  const load = async n => { const [base, other, depth] = files(shape, n), all = await Promise.all((other === base ? [base, depth] : [base, other, depth]).map(picture)); ratio = all[0].naturalWidth / all[0].naturalHeight; const t = all.map(x => upload(x)); sets[n] = other === base ? [t[0], t[0], t[1]] : t; onChange(); };

  /* the flights between them: one file each, holding every frame and its depth */
  const trips = [], held = []; // held: the few frames on the graphics card, newest last
  const loadTrip = async c => {
    const r = await fetch(`/assets/house/fly-${shape === "w" ? "w" : "t"}${c}.bin`); if (!r.ok) throw new Error("flight " + c);
    const buf = await r.arrayBuffer(), size = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size))); let o = 4 + size;
    trips[c] = { n: head.n, frames: head.frames.map(([i, hi, colour, depth, type]) => { const f = { i, hi, cam: cameraAt(shape, c, i / head.n), colour: colour && new Blob([new Uint8Array(buf, o, colour)], { type }), depth: new Blob([new Uint8Array(buf, o + colour, depth)], { type: "image/webp" }) }; o += colour + depth; return f; }) }; onChange();
  };
  const decode = f => f.wait ||= Promise.all([f.colour ? createImageBitmap(f.colour, { colorSpaceConversion: "none" }) : null, createImageBitmap(f.depth, { colorSpaceConversion: "none", premultiplyAlpha: "none" })]).then(([c, d]) => { f.bits = [c, d]; onChange(); }, () => { f.bad = true; });
  const drop = f => { if (f.bits) { f.bits.forEach(b => b?.close?.()); f.bits = f.wait = null; } };
  const show = f => { // put a frame on the graphics card, reusing the oldest one's memory
    const i = held.indexOf(f); if (i >= 0) { held.splice(i, 1); held.push(f); return; }
    let old = null; if (held.length >= 6) { const k = held.shift(); old = k.tex; k.tex = null; }
    f.tex = [f.bits[0] ? upload(f.bits[0], { into: old?.[0] }) : old?.[0] || null, upload(f.bits[1], { exact: true, into: old?.[1] })]; held.push(f);
  };
  const usable = f => f && !f.bad && (f.tex || f.bits);
  const around = (c, x) => { // the nearest usable frames either side, and a request for the ones the reader is about to need
    const t = trips[c]; if (!t) return null; let lo = null, hi = null;
    for (const f of t.frames) { const d = f.i - x; if (Math.abs(d) <= 4.01) decode(f); else if (Math.abs(d) > 8 && f.bits && !f.tex) drop(f); if (!usable(f)) continue; if (d <= 0) lo = f; else if (!hi) hi = f; }
    return lo && hi ? [lo, hi] : null;
  };
  const tidy = c => trips.forEach((t, k) => { if (t && Math.abs(k - c) > 1) t.frames.forEach(f => { if (!f.tex) drop(f); }); });

  const ready = load(0); // the rest follow one at a time, so the first picture and the page never wait for them
  const rest = async () => {
    await ready; const moving = flights && !still && "createImageBitmap" in window;
    if (moving) { await loadTrip(0).catch(() => {}); loadCar().catch(() => {}); }
    for (let n = 1; n < 6; n++) { await load(n).catch(() => {}); if (moving && n < 5) await loadTrip(n).catch(() => {}); }
  };

  const buffer = gl.createFramebuffer(), page = gl.createTexture(); let bw = 0, bh = 0;
  let W = 1, H = 1, chapter = 0, cut = false, power = 0, last = 0, storm = 0, struck = 0, dimmed = -9, mx = 0, my = 0, px = 0, py = 0, onStrike = () => {};
  const bind = (slot, t) => { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, t || blank); };
  const place = (name, c) => { gl.uniformMatrix4fv(U(name), false, [...c.r, 0, ...c.u, 0, ...c.f, 0, ...c.p, 1]); gl.uniform4f(U(name + "l"), ...c.l); };
  const nearest = n => { while (n > 0 && !sets[n]) n--; return n; };
  const self = {
    ready, rest, get trips() { return trips; },
    resize(w, h, dpr) { W = Math.round(w * dpr); H = Math.round(h * dpr); canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); if (last) self.render(last); }, // a new size clears the canvas: fill it again before anyone sees it
    setChapter(x) { const was = chapter > .55; chapter = clamp(x, 0, 5); if (!was && chapter > .55 && chapter < 2 && !cut) dimmed = last; }, setCut(on) { if (on && !cut && chapter <= .55) dimmed = last; cut = on; }, point(x, y) { mx = x; my = y; },
    set onStrike(f) { onStrike = f; }, set onChange(f) { onChange = f; },
    get busy() { return power !== (cut ? 1 : 0); },
    render(now) {
      now = Math.max(now, last);
      if (!sets[0]) return; const dt = clamp(now - last || .016, 0, .05); last = now;
      const c = Math.min(4, Math.floor(chapter)), u = chapter - c, stop = u < .5 ? c : c + 1, near = nearest(stop);
      power = still ? +cut : cut ? Math.min(1, power + dt / 1.5) : Math.max(0, power - dt / 1.3);
      const wet = smooth(3.55, 3.95, chapter) * (1 - smooth(4.15, 4.5, chapter)); let flash = 0, strike = 0;
      if (wet > .5 && !still) { storm += dt; const t = storm % 8, turn = Math.floor(storm / 8) + 1; flash = t < 1 ? 0 : smooth(1, 1.09, t) * Math.exp(-Math.max(0, t - 1.09) * 1.9); strike = t > 1 && t < 4 ? t - 1 : 0; if (t > 1.05 && struck !== turn) { struck = turn; onStrike(); } } else { storm = struck = 0; flash = still ? wet * .8 : 0; }
      px += (mx - px) * Math.min(1, dt * 2.5); py += (my - py) * Math.min(1, dt * 2.5);
      const view = W / H, wide = view > ratio, spare = 1 - (wide ? ratio / view : view / ratio), sway = still ? 0 : Math.sin(now * .23), calm = still ? 1 : 1 - smooth(0, .05, Math.min(u, 1 - u));

      // flying, or resting at a stop
      const trip = trips[c], end = u > 0 && u < 1 && trip && sets[c] && sets[Math.min(5, c + 1)], pair = end ? around(c, u * trip.n) : null, cam = cameraAt(shape, c, u); let depth = null;
      if (pair) {
        const [f, g] = pair, first = f.i === 0, lastOne = g.i === trip.n; show(f); show(g); place("A", f.cam); place("B", g.cam);
        gl.uniform3f(U("hi"), f.hi, g.hi, 1); gl.uniform2f(U("sharp"), first ? 1 : 0, lastOne ? 1 : 0); one("blend", (u * trip.n - f.i) / (g.i - f.i)); one("fly", smooth(0, .02, Math.min(u, 1 - u)));
        bind(3, f.tex[0]); bind(4, f.tex[1]); bind(5, g.tex[0]); bind(6, g.tex[1]);
      } else {
        // at a stop, the first frame's depth still tells the cars and the smoke what stands in front of them
        const t = trips[near], b = trips[near - 1]; depth = t?.frames[0] || b?.frames[b.frames.length - 1]; if (t) t.frames.slice(0, 4).forEach(decode); if (b) b.frames.slice(-4).forEach(decode); tidy(near);
        const ok = depth && usable(depth) && (u === 0 || u === 1); if (ok) { show(depth); place("A", depth.cam); bind(4, depth.tex[1]); }
        gl.uniform3f(U("hi"), ok ? depth.hi : 1, 1, ok ? 1 : 0); one("fly", 0);
      }
      place("C", cam); const set = sets[near]; bind(0, set[0]); bind(1, set[1]); bind(2, set[2]); 
      one("va", near === 0 ? power : near === 4 ? flash : 0); gl.uniform2f(U("size"), W, H); const fit = wide ? [1, 1 - spare, 0, spare * .3] : [1 - spare, 1, spare * .5, 0]; gl.uniform4f(U("fit"), ...fit);
      gl.uniform2f(U("shift"), (sway * .0045 + px * .006) * calm, (py * .0035 + (still ? 0 : Math.sin(now * .17) * .0015)) * calm);
      one("time", still ? 1 : now % 1000); one("wind", still ? 0 : 1 + wet * 1.3); one("rain", still ? 0 : wet); one("flash", flash); one("strike", strike);
      const since = now - dimmed, k = still || since > .5 ? 0 : [[0, 0], [.04, .74], [.12, .2], [.19, .55], [.42, 0], [.6, 0]].reduce((v, [t, d], i, all) => since >= t && all[i + 1] ? mix(d, all[i + 1][1], clamp((since - t) / (all[i + 1][0] - t))) : v, 0);
      one("dip", k); shape === "w" ? gl.uniform4f(U("arc"), -31, 6.4, 23.4, 1) : gl.uniform4f(U("arc"), 9.5, 7.75, 22.6, 14); // the transformer, or on phones the line in front of the house
       one("spark", still ? 0 : Math.max(0, 1 - since * 2.2) * (.7 + .3 * Math.sin(since * 70)));
      one("stars", still ? 0 : smooth(.86, 1, chapter) * (1 - smooth(3.5, 3.8, chapter))); one("gen", still ? 0 : smooth(2.6, 2.95, chapter) * (1 - smooth(4.1, 4.5, chapter))); const lamps = 1 - smooth(4.3, 4.9, chapter); one("lamps", lamps);
      const drive = (speed, start, way) => !car || still ? 999 : ((now * speed + start) % 230 - 115) * way, near1 = drive(11, 62, 1), near2 = drive(9.5, 150, -1); gl.uniform4f(U("cars"), near1, near2, 0, 0);
      gl.uniform3fv(U("rod"), [[-7.45, 13.6, 5.5], [-7.5, 7.7, 5.5], [-7.62, 6.9, 4.62], [-7.6, .3, 4.62], [-8.6, .3, 6.4]].flatMap(x => project(cam, x)));
      const other = !pair && u > 0 && u < 1 && !still ? nearest(stop === c ? c + 1 : c) : near; 
      const light = pair && Math.min(u, 1 - u) > .02 ? Math.min(1, (shape === "w" ? 1280 : 860) / W) : 1;
      if (near1 < 900) { drawCars(cam, fit, c, u, lamps, [[near1, 1, 19.3, [.42, .43, .45]], [near2, -1, 15.6, [.012, .014, .02]]], Math.round(W * light), Math.round(H * light)); gl.viewport(0, 0, W, H); }
      if (light < .95) {
        const w = Math.round(W * light), h = Math.round(H * light); gl.activeTexture(gl.TEXTURE7);
        if (w !== bw || h !== bh) { upload(new ImageData(1, 1), { into: page, clear: true }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); bw = w; bh = h; gl.bindFramebuffer(gl.FRAMEBUFFER, buffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, page, 0); }
        bind(7, layer.w ? layer.texture : blank); gl.bindFramebuffer(gl.FRAMEBUFFER, buffer); gl.viewport(0, 0, w, h); gl.uniform2f(U("size"), w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(enlarge); bind(0, page); gl.uniform1i(gl.getUniformLocation(enlarge, "t"), 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(program); return;
      }
      if (car) bind(7, layer.w ? layer.texture : blank);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (other !== near) { // this flight has not arrived yet: fade between the two stops instead
        const next = sets[other]; bind(0, next[0]); bind(1, next[1]); bind(2, next[2]); one("va", other === 0 ? power : other === 4 ? flash : 0);
        gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, stop === c ? smooth(.2, .8, u) : 1 - smooth(.2, .8, u)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
      }
    }
  };
  return self;
}
