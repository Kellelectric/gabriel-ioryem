// The night scene on the homepage: one Abuja street from dusk to sunrise.
// Bundled to /assets/night.js (see README). Everything is generated here, there are no model files.
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color,
  CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, FogExp2, Group, HalfFloatType, HemisphereLight, IcosahedronGeometry,
  InstancedBufferAttribute, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, Quaternion, SpotLight,
  Euler, Scene, ShaderMaterial, Shape, SphereGeometry, Sprite, SpriteMaterial, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Seeded random numbers, so the street is the same street on every visit.
let seed = 20101;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = list => list[Math.floor(rnd() * list.length)];

/* One entry per chapter: dusk, outage, late evening, small hours, storm, sunrise */
const SKY = [
  { top: "#2b3d7c", mid: "#8a6f9e", hor: "#ffab78", fog: "#a97f92", sun: "#ff9a5c", sunI: 1.5, dir: [-60, 9, -40], hemi: 1.0, stars: 0.12, exp: 1.0, cloud: .5 },
  { top: "#0f1f52", mid: "#24346f", hor: "#5a5a92", fog: "#27325f", sun: "#9db8ff", sunI: .55, dir: [50, 60, 36], hemi: .62, stars: .7, exp: 1.02, cloud: .3 },
  { top: "#0a1742", mid: "#16265a", hor: "#2f3f7a", fog: "#17244f", sun: "#9db8ff", sunI: .6, dir: [40, 70, 50], hemi: .5, stars: 1, exp: 1.05, cloud: .2 },
  { top: "#08133a", mid: "#10204f", hor: "#263568", fog: "#121e44", sun: "#9db8ff", sunI: .6, dir: [60, 60, 20], hemi: .48, stars: 1, exp: 1.08, cloud: .3 },
  { top: "#0b1430", mid: "#18223f", hor: "#2c3654", fog: "#1b2541", sun: "#a9bbe6", sunI: .4, dir: [30, 70, 50], hemi: .5, stars: 0, exp: 1.05, cloud: 1 },
  { top: "#5f9bd8", mid: "#b9cfe4", hor: "#ffc98a", fog: "#e6bf9c", sun: "#ffc27a", sunI: 4.2, dir: [-9, 11, -62], hemi: 1.75, stars: 0, exp: .9, cloud: .6 }
].map(s => ({ ...s, top: new Color(s.top), mid: new Color(s.mid), hor: new Color(s.hor), fog: new Color(s.fog), sun: new Color(s.sun), dir: new Vector3(...s.dir) }));

const VIEW = {
  wide: [
    { p: [25, 9.5, 37], t: [-1, 6.4, -4], f: 38, s: [.2, .02] },
    { p: [40, 27, 58], t: [-4, 3, -16], f: 38, s: [.17, .02] },
    { p: [11, 5.2, 21.4], t: [-1, 4.4, 0], f: 38, s: [.2, .02] },
    { p: [18.4, 5, 7.6], t: [9.4, 1.9, -1.6], f: 40, s: [.18, .02] },
    { p: [-20, 2.6, 24], t: [-3.5, 8.2, 0], f: 46, s: [.18, .02] },
    { p: [17, 17, 28], t: [-1, 8.6, -14], f: 42, s: [.17, .04] }
  ],
  tall: [
    { p: [27, 10, 42], t: [0, 6, 0], f: 44, s: [0, -.2] },
    { p: [42, 30, 64], t: [0, 3, -10], f: 46, s: [0, -.2] },
    { p: [10, 5.2, 29], t: [-1, 4.6, 0], f: 46, s: [0, -.2] },
    { p: [19, 5.8, 9.6], t: [10, 1.5, -1.6], f: 50, s: [0, -.2] },
    { p: [-20, 2.6, 28], t: [-3.5, 7.4, 0], f: 54, s: [0, -.18] },
    { p: [14, 20, 32], t: [-1, 6, -8], f: 50, s: [0, -.18] }
  ]
};

function glowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.18, "rgba(255,255,255,.42)"); r.addColorStop(.5, "rgba(255,255,255,.09)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

/* Collects simple solids and turns each kind into a single draw call. */
class Kit {
  constructor() { this.sets = {}; this.windows = []; }
  add(kind, x, y, z, w, h, d, color, ry = 0, rx = 0) { (this.sets[kind] ||= []).push([x, y, z, w, h, d, color, ry, rx]); }
  box(...a) { this.add("box", ...a); }
  win(x, y, z, w, h, ry, kindOrRoom = -1, cool = 0) { this.windows.push([x, y, z, w, h, ry, kindOrRoom, rnd(), cool]); }
  build(scene, uniforms, lite) {
    const hip = new BufferGeometry(), v = [];
    const A = [-.5, 0, .5], B = [.5, 0, .5], C = [.5, 0, -.5], D = [-.5, 0, -.5], R = [-.22, 1, 0], S = [.22, 1, 0];
    for (const t of [[A, B, S], [A, S, R], [B, C, S], [C, D, R], [C, R, S], [D, A, R], [A, D, C], [A, C, B]]) v.push(...t.flat());
    hip.setAttribute("position", new BufferAttribute(new Float32Array(v), 3)); hip.computeVertexNormals();
    const leaf = new IcosahedronGeometry(.5, 2), lp = leaf.attributes.position;
    for (let i = 0; i < lp.count; i++) { const n = 1 + .16 * Math.sin(lp.getX(i) * 17 + lp.getY(i) * 11) * Math.cos(lp.getZ(i) * 13); lp.setXYZ(i, lp.getX(i) * n, lp.getY(i) * n, lp.getZ(i) * n); }
    leaf.setAttribute("normal", leaf.attributes.position.clone()); leaf.normalizeNormals();
    const geo = { box: new BoxGeometry(1, 1, 1), hip, cyl: new CylinderGeometry(.5, .5, 1, 14), leaf, metal: new BoxGeometry(1, 1, 1) };
    const m = new Matrix4(), q = new Quaternion(), e = new Euler(), pos = new Vector3(), scl = new Vector3(), col = new Color();
    for (const [kind, list] of Object.entries(this.sets)) {
      const metal = kind === "metal";
      const mesh = new InstancedMesh(geo[kind], new MeshStandardMaterial({ roughness: metal ? .28 : .86, metalness: metal ? .55 : 0 }), list.length);
      list.forEach(([x, y, z, w, h, d, c, ry, rx], i) => {
        m.compose(pos.set(x, y, z), q.setFromEuler(e.set(rx, ry, 0, "YXZ")), scl.set(w, h, d));
        mesh.setMatrixAt(i, m); mesh.setColorAt(i, col.set(c));
      });
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
    }
    const plane = new PlaneGeometry(1, 1), n = this.windows.length, info = new Float32Array(n * 4);
    const mesh = new InstancedMesh(plane, new ShaderMaterial({
      uniforms, side: DoubleSide,
      vertexShader: `attribute vec4 info; varying vec2 vUv; varying vec4 vI; varying float vD; varying vec2 vS; varying vec3 vN; varying vec3 vW;
        void main(){ vUv=uv; vI=info; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(instanceMatrix)*normal);
        vS=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)); vec4 mv=viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform float uWave,uOwn,uRooms,uDay,uTime,uFog,uFlash; uniform vec3 uFogC,uTop,uHor; varying vec2 vUv; varying vec4 vI; varying float vD; varying vec2 vS; varying vec3 vN,vW;
        void main(){
          vec2 m=vUv*vS; float own=step(-.5,vI.x);
          float on=own>.5 ? uOwn*(1.-smoothstep(vI.x-.5,vI.x+.5,uRooms)*.985) : step(.3,vI.y)*step(uWave,length(vW.xz-vec2(-14.,17.))/150.+vI.y*.12);
          float candle=(1.-own)*step(.93,vI.y)*(1.-on)*step(.01,uWave)*(.10+.03*sin(uTime*7.+vI.y*90.));
          float fold=.86+.14*sin(m.x*15.+vI.y*40.); float curtain=smoothstep(.34,.5,abs(vUv.x-.5));
          vec3 warm=mix(vec3(1.,.63,.27),vec3(1.,.78,.5),vI.y); warm=mix(warm,vec3(.74,.9,1.),vI.z);
          float g=mix(.62,1.18,vUv.y)*mix(1.,.62*fold,curtain);
          g*=1.-.22*smoothstep(.0,.5,.32-vUv.y)*step(.4,fract(vUv.x*2.3+vI.y*7.));
          vec3 lit=warm*g*1.15;
          if(own>.5){ // look into a box-shaped room behind the pane
            vec3 up=vec3(0.,1.,0.), rt=normalize(cross(up,vN)), ray=normalize(vW-cameraPosition); vec3 d=vec3(dot(ray,rt),ray.y,-dot(ray,vN)); d.z=max(d.z,.02);
            vec3 o=vec3(m.x+.5,m.y+(vS.y>2.4?.12:.75),0.), sz=vec3(vS.x+1.,3.1,4.2);
            float tx=(d.x>0.?sz.x-o.x:-o.x)/(abs(d.x)<1e-4?1e-4:d.x), ty=(d.y>0.?sz.y-o.y:-o.y)/(abs(d.y)<1e-4?1e-4:d.y), tz=sz.z/d.z, tt=min(tx,min(ty,tz)); vec3 h=o+d*tt;
            vec3 lampP=vec3(sz.x*.5,2.75,2.1); float li=1.7/(1.+.32*dot(h-lampP,h-lampP));
            vec3 alb=vec3(.93,.80,.62);
            if(tt==ty){ alb=d.y<0.?vec3(.42,.25,.14):vec3(1.,.93,.82); if(d.y>0.) li+=2.2*smoothstep(.75,.0,length(h.xz-lampP.xz)); }
            else if(tt==tz){ vec2 q=h.xy-vec2(sz.x*(.3+.4*vI.y),0.); // sofa, picture, shelf
              if(abs(q.x)<1.15&&q.y<.85) alb=mix(vec3(.16,.27,.36),vec3(.36,.16,.12),step(.5,fract(vI.y*7.))); else if(abs(q.x)<.55&&abs(q.y-1.75)<.36) alb=vec3(.2,.33,.38); }
            else alb*=.84;
            float cu=smoothstep(vS.x*.5-.62,vS.x*.5-.5,abs(m.x-vS.x*.5)); vec3 cloth=vec3(.98,.86,.68)*(.62+.2*sin(m.x*26.))*.8;
            lit=mix(alb*li*vec3(1.05,.74,.42),cloth*vec3(1.,.76,.46),cu*.92); }
          vec3 r=reflect(normalize(vW-cameraPosition),vN); vec3 glass=mix(uHor,uTop,clamp(r.y*1.6+.25,0.,1.))*mix(.16,.42,uDay);
          vec3 c=glass+lit*(on*mix(1.,.28,uDay)+candle)+uFlash*vec3(.3,.36,.5);
          vec2 e=min(m,vS-m); float bar=min(min(e.x,e.y),abs(m.x-vS.x*.5)); c*=mix(.1,1.,smoothstep(.035,.06,bar));
          c=mix(c,uFogC,(1.-exp(-uFog*uFog*vD*vD))*mix(1.,.55,on));
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }), n);
    this.windows.forEach(([x, y, z, w, h, ry, room, s, cool], i) => {
      m.compose(pos.set(x, y, z), q.setFromEuler(e.set(0, ry, 0)), scl.set(w, h, 1)); mesh.setMatrixAt(i, m);
      info.set([room, s, cool, 0], i * 4);
    });
    plane.setAttribute("info", new InstancedBufferAttribute(info, 4)); mesh.frustumCulled = false; scene.add(mesh);
  }
}

function neighbour(k, x, z, front) {
  // front: 0 faces the road in front (+z), Math.PI faces away
  const w = mix(9, 13, rnd()), d = mix(8, 11, rnd()), floors = rnd() < .68 ? 2 : 1, h = floors * 3.1, s = front ? -1 : 1;
  const wall = pick(["#d9cdb8", "#e6dfd0", "#c9b79a", "#dcd6cc", "#cfc3b4", "#d8b99a"]), roof = pick(["#6b2f27", "#37424a", "#7a3a2c", "#2f4a3c", "#54423a", "#3d3f49"]);
  k.box(x, h / 2, z, w, h, d, wall);
  k.box(x, h + .1, z, w + 1.3, .22, d + 1.3, "#efeae0");
  k.add("hip", x, h + .2, z, w + 1.4, mix(2, 3, rnd()), d + 1.4, roof);
  if (floors > 1) k.box(x, 3.1, z + s * (d / 2 + .5), w * .5, .2, 1.4, "#efeae0");
  const cols = Math.floor(w / 2.7);
  for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) {
    const wx = x + (i - (cols - 1) / 2) * (w / cols), cool = rnd() < .3 ? 1 : 0;
    k.win(wx, f * 3.1 + 1.65, z + s * (d / 2 + .03), 1.45, 1.35, front, -1, cool);
    if (i < 3) for (const side of [-1, 1]) k.win(x + side * (w / 2 + .03), f * 3.1 + 1.65, z + (i - 1) * (d / 3.2), 1.2, 1.2, side * Math.PI / 2, -1, cool);
  }
  // compound wall, water tank, a tree or two
  const cw = 17.4, cd = 18, c = "#bfb09a";
  k.box(x, 1, z + s * cd / 2, cw, 2, .22, c); k.box(x, 1, z - s * cd / 2, cw, 2, .22, c);
  k.box(x - cw / 2, 1, z, .22, 2, cd, c); k.box(x + cw / 2, 1, z, .22, 2, cd, c);
  k.box(x + cw * .22, 1.05, z + s * (cd / 2 + .06), 3.6, 2.1, .18, pick(["#2b2f36", "#5b2a22", "#23413a"]));
  if (rnd() < .75) {
    const tx = x - w / 2 - 1.4, tz = z - s * 3, th = mix(4.5, 7, rnd());
    for (const [a, b] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) k.add("cyl", tx + a, th / 2, tz + b, .12, th, .12, "#4a4d52");
    k.box(tx, th, tz, 1.7, .12, 1.7, "#4a4d52"); k.add("cyl", tx, th + .85, tz, 1.5, 1.6, 1.5, "#20242b");
  }
  for (let i = 0; i < 2; i++) if (rnd() < .75 && !(z > 0 && z < 10 && Math.abs(x) < 34)) tree(k, x + mix(-7, 7, rnd()), z + s * mix(6.4, 8, rnd()) * (rnd() < .5 ? 1 : -1), mix(.7, 1.15, rnd()));
}

function tree(k, x, z, s = 1) {
  k.add("cyl", x, 1.5 * s, z, .34 * s, 3 * s, .34 * s, "#4b382c");
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + rnd(), r = i ? 1.25 * s : 0, w = mix(2, 3, rnd()) * s; k.add("leaf", x + Math.cos(a) * r, (3.5 + rnd() * 1.4) * s, z + Math.sin(a) * r, w, w * .8, w, pick(["#2c4a30", "#35563a", "#27422d", "#43603a"])); }
}

function palm(k, x, z, h = 6) {
  k.add("cyl", x, h / 2, z, .3, h, .3, "#6a5442");
  for (let i = 0; i < 17; i++) { const a = i / 17 * Math.PI * 2 + rnd() * .25, up = i % 2 ? .75 : .2; let r = .1, y = h; for (let j = 0; j < 6; j++) { const tilt = -up + j * (.24 + up * .16), l = .56; r += Math.cos(tilt) * l * .5; y -= Math.sin(tilt) * l * .5; k.box(x + Math.sin(a) * r, y, z + Math.cos(a) * r, .5 - Math.abs(j - 2) * .1, .03, l * 1.06, i % 2 ? "#3f6640" : "#335536", a, tilt); r += Math.cos(tilt) * l * .5; y -= Math.sin(tilt) * l * .5; } }
}

// A small hatchback, nose towards +x. Its side view is drawn once and given a width.
function vehicle(color) {
  const g = new Group(), solid = (draw, depth, bevel, mat) => {
    const shape = new Shape(); draw(shape);
    const geo = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 16 }); geo.translate(0, 0, -depth / 2);
    const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  const paint = new MeshStandardMaterial({ color, roughness: .32, metalness: .3 }), glass = new MeshStandardMaterial({ color: "#0d131b", roughness: .12, metalness: .5 }), dark = new MeshStandardMaterial({ color: "#14171c", roughness: .8 }), rim = new MeshStandardMaterial({ color: "#c3c9cf", roughness: .35, metalness: .6 });
  solid(q => { q.moveTo(-2.02, .36); q.quadraticCurveTo(-2.12, .7, -1.98, .93); q.quadraticCurveTo(-1.5, 1.0, .9, .95); q.quadraticCurveTo(1.7, .88, 1.98, .7); q.quadraticCurveTo(2.08, .55, 2.02, .36); q.lineTo(1.75, .3); q.absarc(1.32, .32, .4, 0, Math.PI, false); q.lineTo(-.9, .28); q.absarc(-1.32, .32, .4, 0, Math.PI, false); q.lineTo(-2.02, .36); }, 1.54, .1, paint);
  solid(q => { q.moveTo(-1.8, .98); q.quadraticCurveTo(-1.62, 1.36, -1.2, 1.5); q.quadraticCurveTo(-.5, 1.58, .05, 1.5); q.quadraticCurveTo(.6, 1.32, 1.12, .98); q.lineTo(-1.8, .98); }, 1.32, .07, glass);
  solid(q => { q.moveTo(-1.42, 1.47); q.quadraticCurveTo(-.6, 1.63, .1, 1.53); q.lineTo(.1, 1.57); q.quadraticCurveTo(-.6, 1.68, -1.42, 1.52); q.lineTo(-1.42, 1.47); }, 1.24, .05, paint);
  const box = (w, h, d, x, y, z, mat, rz = 0) => { const m = new Mesh(new BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; };
  for (const side of [-1, 1]) {
    box(.07, .56, .03, -.42, 1.24, side * .735, paint); box(.16, .13, .2, .72, 1.06, side * .92, paint);
    box(3.0, .05, .03, -.1, .36, side * .875, dark); for (const x of [-.05, -.95]) box(.2, .03, .03, x, .84, side * .88, rim);
    for (const x of [-1.32, 1.32]) { const w = new Mesh(new CylinderGeometry(.335, .335, .22, 28), dark); w.rotation.x = Math.PI / 2; w.position.set(x, .335, side * .76); w.castShadow = true; g.add(w); const h = new Mesh(new CylinderGeometry(.21, .21, .235, 20), rim); h.rotation.x = Math.PI / 2; h.position.copy(w.position); g.add(h); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; box(.05, .17, .245, x + Math.sin(a) * .1, .335 + Math.cos(a) * .1, side * .76, dark, -a); } }
    box(.06, .1, .4, 2.09, .66, side * .56, new MeshBasicMaterial({ color: "#fff1d4" })); box(.06, .09, .38, -2.11, .8, side * .56, new MeshBasicMaterial({ color: "#c9281a" }));
  }
  box(.05, .13, 1.0, 2.115, .46, 0, dark);
  return g;
}

function yourHouse(k) {
  const white = "#eee7da", dark = "#2a3038", wood = "#8a5a37", slab = "#f6f1e7";
  k.box(0, .1, 0, 27, .2, 24, "#a9a297");                       // paved compound
  k.box(-5.5, .16, 8.2, 11, .14, 6.4, "#41683c"); k.box(11, .16, 8.8, 4.4, .14, 5, "#41683c");
  // ground floor and upper floor, slightly offset, with deep slabs
  k.box(0, 1.9, -1, 15, 3.4, 11, white); k.box(0, 3.72, -.3, 16.4, .36, 13.2, slab);
  k.box(-1.2, 5.5, -1, 12.6, 3.3, 11, white); k.box(-1.2, 7.3, -.6, 14.4, .34, 13, slab);
  k.box(-1.2, 7.7, -1, 13, .5, 11.4, white);
  k.box(4.6, 5.6, 1.2, 1.1, 7.6, 7.2, dark);                    // stair wall
  k.box(6.6, 6.9, -3.6, 3, 5.8, 4.4, white); k.box(6.6, 9.9, -3.6, 3.4, .2, 4.8, slab);
  k.add("cyl", 6.6, 10.9, -3.6, 2, 1.9, 2, "#1d222a");          // water tank
  for (let i = 0; i < 9; i++) k.box(-7.2 + i * .32, 5.5, 4.72, .1, 3.2, .34, wood);
  // rooms: the number is the order in which automation turns them down
  k.win(-4.8, 2, 4.54, 4.6, 2.8, 0, 9); k.win(-.1, 2, 4.54, 3.6, 2.8, 0, 9); k.box(2.95, 1.45, 4.56, 1.5, 2.6, .12, wood); k.win(6.2, 2.1, 4.54, 1.9, 2.1, 0, 8);
  k.win(-2.5, 5.5, 4.54, 3.4, 2.5, 0, 2); k.win(1.9, 5.5, 4.54, 3.6, 2.5, 0, 9); k.win(-6, 5.5, 4.54, 2.7, 2.5, 0, 3);
  k.win(7.54, 2.2, 1.4, 3, 2, Math.PI / 2, 1); k.win(7.54, 2.2, -4.2, 2.2, 1.6, Math.PI / 2, 4); k.win(8.13, 7.4, -3.6, 1.2, 3.4, Math.PI / 2, 9);
  k.win(-7.54, 5.5, 1, 3.4, 2, -Math.PI / 2, 3); k.win(-7.54, 5.5, -3.6, 2.6, 2, -Math.PI / 2, 2);
  k.win(6.6, 7.6, -1.37, 1.8, 2.6, 0, 9);
  // balcony rail and furniture-scale detail
  for (let i = 0; i <= 14; i++) k.add("metal", -4.6 + i * .6, 4.4, 6.1, .05, 1, .05, "#cfd3d6"); k.add("metal", -.4, 4.92, 6.1, 8.7, .07, .07, "#e4e6e8");
  k.box(2.95, .28, 5.6, 2.6, .18, 2, slab);
  // solar array on the roof
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const px = -5.9 + c * 2.2, pz = -4.6 + r * 2.7;
    k.add("metal", px, 8.62, pz, 2.08, .07, 2.3, "#142a5c", 0, .24); k.add("metal", px, 8.665, pz, .035, .05, 2.3, "#9fb2cf", 0, .24);
    for (let g = -1; g <= 1; g++) k.add("metal", px, 8.665 - g * .175, pz + g * .73, 2.08, .045, .03, "#5f79a8", 0, .24);
    k.box(px, 8.25, pz - .9, 1.7, .8, .06, "#8d9196");
  }
  // carport, battery wall and car
  k.box(-10.4, 3.35, -1, 5.4, .24, 8, slab); k.box(-13, 1.7, -1, .24, 3.2, 8, white); k.box(-10.4, 1.7, -4.9, 5.4, 3.2, .24, white);
  for (const z of [2.8]) k.add("cyl", -7.95, 1.7, z, .18, 3.2, .18, dark);
  for (let i = 0; i < 3; i++) { k.box(-12.72, 1.65, -3.7 + i * 1.05, .34, 1.7, .86, "#f4f6f7"); k.box(-12.52, 2.2, -3.7 + i * 1.05, .04, .06, .4, "#5dffa9"); }
  // inverter and cable trunking beside the batteries
  k.box(-12.74, 1.95, -.35, .28, 1.05, .72, "#f4f6f7"); k.box(-12.59, 2.2, -.35, .03, .24, .42, "#11151b"); k.box(-12.585, 2.2, -.44, .035, .05, .14, "#5dffa9"); for (let i = 0; i < 6; i++) k.box(-12.59, 1.52 + i * .05, -.35, .03, .02, .5, "#aeb6bd");
  k.box(-12.82, 2.86, -2.02, .12, .14, 4.1, "#dfe3e4"); for (const z of [-3.7, -2.65, -1.6, -.35]) k.box(-12.82, z < -1 ? 2.66 : 2.64, z, .09, .34, .09, "#dfe3e4"); k.box(-12.6, 1.95, -1.02, .2, .5, .3, "#c9ced1"); k.box(-12.49, 1.98, -1.02, .04, .14, .1, "#b3261a");
  // generator yard on the right
  k.box(10.6, .3, -1.5, 3.4, .24, 5.6, "#8f8a80"); k.box(10.6, 1.35, -1.5, 1.9, 1.75, 4, "#e2b21c"); k.box(10.6, 2.27, -1.5, 2, .12, 4.1, "#23272d"); k.box(10.6, .52, -1.5, 2, .22, 4.1, "#23272d");
  for (let i = 0; i < 9; i++) k.box(11.57, 1.45, -2.9 + i * .2, .05, 1.05, .1, "#23272d"); k.box(11.57, 1.5, -.35, .05, .8, .9, "#30363e");
  for (let i = 0; i < 8; i++) k.box(10.6 - .7 + i * .2, 1.4, .52, .1, 1.1, .05, "#23272d");
  k.add("cyl", 10.2, 2.9, -2.8, .2, 1.3, .2, "#5a5f66");
  k.box(7.7, 1.75, .02 - 1.2, .3, 1.5, 1, "#cdd2d6"); k.box(7.87, 2.05, -1.2, .04, .2, .5, "#23272d");  // changeover panel
  // walls, gate, lightning conductor, earth pit
  const cw = "#e3dbcb"; k.box(-13.6, 1.1, 0, .26, 2.2, 24, cw); k.box(13.6, 1.1, 0, .26, 2.2, 24, cw); k.box(0, 1.1, -12, 27.4, 2.2, .26, cw);
  k.box(-9, .65, 12, 9.4, 1.3, .26, cw); k.box(9.2, .65, 12, 9, 1.3, .26, cw);
  for (const x of [-4.3, 4.7]) { k.box(x, 1.3, 12, .6, 2.6, .6, dark); k.box(x, 2.68, 12, .75, .16, .75, slab); }
  for (let i = 0; i < 20; i++) k.box(-3.9 + i * .43, .85, 12, .09, 1.6, .08, dark);
  k.add("metal", -7.3, 10.6, 3.9, .07, 5.6, .07, "#e8c79a"); k.add("metal", -7.66, 3.8, 4.3, .08, 7.6, .08, "#c98a4e");
  k.box(-8.6, .3, 6.4, 1.2, .16, 1.2, "#6a6f74"); k.box(-8.6, .4, 6.4, .9, .06, .9, "#2f8a4a");
  k.add("metal", -8.1, .3, 5.3, .08, .06, 2.2, "#c98a4e", -.45);
  palm(k, -5.4, 10.4, 5.6); tree(k, -11.8, -9.6, 1.1); tree(k, 11.4, -9.6, 1);
  for (let i = 0; i < 9; i++) k.add("leaf", -12.4 + i * 1.1, .7, 11, 1.2, 1, .9, i % 2 ? "#35563a" : "#43683f");
}

// What a scene in assets/scenes.js may build with
const three = { BoxGeometry, CanvasTexture, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Quaternion, Euler, Vector3 };

export function createNight(canvas, { lite = false, still = false, shot = null } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: lite, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new Scene(); scene.fog = new FogExp2("#000", .0062);
  const camera = new PerspectiveCamera(38, 1, .5, 2600);
  const U = { uWave: { value: 0 }, uOwn: { value: 1 }, uRooms: { value: 0 }, uDay: { value: 0 }, uTime: { value: 0 }, uFog: { value: .0062 }, uFlash: { value: 0 }, uFogC: { value: new Color() }, uTop: { value: new Color() }, uHor: { value: new Color() }, uMid: { value: new Color() }, uSun: { value: new Vector3() }, uSunC: { value: new Color() }, uStars: { value: 0 }, uCloud: { value: 0 } };

  scene.add(new Mesh(new SphereGeometry(1500, 40, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: U,
    vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform vec3 uTop,uMid,uHor,uSun,uSunC,uFogC; uniform float uStars,uCloud,uTime,uFlash,uDay; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
        vec3 c=mix(uFogC,uHor,smoothstep(-.01,.045,v.y)); c=mix(c,uMid,smoothstep(.03,.19,y)); c=mix(c,uTop,smoothstep(.1,.55,y));
        float s=max(dot(v,normalize(uSun)),0.); c+=uSunC*(pow(s,6.)*.18+pow(s,90.)*.5)*(.35+uDay); c+=uSunC*smoothstep(.99935,.9996,s)*7.*uDay;
        vec2 p=v.xz/(v.y+.16); float cl=smoothstep(.46,.86,fbm(p*vec2(1.1,2.)+uTime*.006)); vec3 cc=mix(uTop*.7+uMid*.35,uHor*1.15,smoothstep(.5,.0,y)*.8);
        c=mix(c,cc,cl*uCloud*smoothstep(.0,.12,y)*.8); c+=uFlash*vec3(.55,.62,.85)*(.35+cl);
        vec2 g=vec2(atan(v.z,v.x)*150.,asin(v.y)*150.); vec2 id=floor(g); float r=h(id); vec2 q=fract(g)-.5-.3*(vec2(h(id+3.),h(id+9.))-.5);
        c+=uStars*step(.972,r)*smoothstep(.13,.0,length(q))*(.5+.5*sin(uTime*1.3+r*900.))*smoothstep(.06,.3,y)*(1.-cl*uCloud)*vec3(.85,.92,1.)*1.6;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })));

  const hemi = new HemisphereLight("#fff", "#6b4636", 1); scene.add(hemi);
  const sun = new DirectionalLight("#fff", 1); sun.castShadow = true; sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
  Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 46, bottom: -40, near: 1, far: 260 }); scene.add(sun, sun.target);

  /* ground: red laterite soil, two roads */
  const flat = (w, d, x, z, y, color) => { const m = new Mesh(new PlaneGeometry(w, d), new MeshStandardMaterial({ color, roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  flat(1600, 1600, 0, 0, 0, "#7d4a35"); flat(460, 7.4, 0, 17.4, .03, "#3a3c42"); flat(460, 7, 0, -31, .03, "#3a3c42"); flat(460, 7, 0, 62, .03, "#3a3c42"); flat(460, 7, 0, -80, .03, "#3a3c42"); flat(7, 420, -47, -60, .035, "#3a3c42");
  const k = new Kit(); yourHouse(k);
  const parked = vehicle("#8c1f2b"); parked.position.set(-10.3, 0, -.4); parked.rotation.y = -Math.PI / 2; scene.add(parked);
  for (const z of [13.4, 21.4]) k.box(0, .1, z, 230, .2, .35, "#b9b3a6");
  for (let i = -22; i < 23; i++) k.box(i * 5, .05, 17.4, 1.8, .02, .13, "#d8d4c8");
  const xs = []; for (let i = -7; i <= 7; i++) xs.push(i * 19.2 + 5);
  const skip = x => Math.abs(x + 47) < 12;
  for (const x of xs) {
    const gx = x > 0 && x < 20 ? 24 : x; // rows are laid out around the main house
    if (!skip(x)) {
      if (Math.abs(x) > 16) neighbour(k, x > 0 ? x + 1.6 : x - 1.2, 1.5, 0);
      neighbour(k, gx - 3, -20.5, Math.PI); neighbour(k, x + 2, -44.5, 0); neighbour(k, x - 5, -66, Math.PI); neighbour(k, x, -94, 0); neighbour(k, x + 6, -116, Math.PI);
      if (x < 12 || x > 60) { if (x < -26 || x > 60) neighbour(k, x, 33.5, Math.PI); }
    }
  }
  for (let i = 0; i < 46; i++) { const x = mix(-150, 150, rnd()), z = pick([13, -26.5, -35.5, -76, -84.5]); if (Math.abs(x) > 17 || z < 0) tree(k, x, z, mix(.7, 1.2, rnd())); }
  /* poles, wires, street lights, transformer */
  const wire = [], lampAt = [];
  for (const [z, y0] of [[22.6, 8.6], [-26.3, 8.6]]) for (let i = -6; i <= 6; i++) {
    const x = i * 24 - 24; k.add("cyl", x, y0 / 2, z, .24, y0, .24, "#77706a"); k.box(x, y0 - .4, z, .12, .12, 2, "#5a544e");
    k.box(x, 6.9, z - Math.sign(z) * .9, .08, .08, 1.8, "#77706a"); lampAt.push([x, 6.75, z - Math.sign(z) * 1.8]);
    if (i < 6) for (const o of [-.85, 0, .85]) for (let s = 0; s < 10; s++) for (const t of [s / 10, (s + 1) / 10]) wire.push(x + t * 24, y0 - .3 - 1.1 * 4 * t * (1 - t) * .8, z + o);
  }
  const wires = new BufferGeometry(); wires.setAttribute("position", new BufferAttribute(new Float32Array(wire), 3));
  scene.add(new LineSegments(wires, new LineBasicMaterial({ color: "#15171c", transparent: true, opacity: .8 })));
  k.box(-31, 4.6, 23.4, 2.2, .16, 1.6, "#5a544e"); k.box(-31, 5.6, 23.4, 1.7, 1.8, 1.2, "#8b9298"); k.add("cyl", -32, 2.4, 23.4, .24, 4.8, .24, "#77706a"); k.add("cyl", -30, 2.4, 23.4, .24, 4.8, .24, "#77706a");
  shot?.build?.(k, scene, three); // extra objects for the inner pages, see assets/scenes.js
  k.build(scene, U, lite);

  /* the rock on the horizon */
  const rockG = new SphereGeometry(1, 96, 48), rp = rockG.attributes.position, wob = (x, y, z) => Math.sin(x * 5 + y * 3) * .05 + Math.sin(z * 9 + x * 4) * .035 + Math.sin(x * 23 + z * 17) * .012;
  for (let i = 0; i < rp.count; i++) { let x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i); const f = 1 + wob(x, y, z); y = Math.sign(y) * Math.pow(Math.abs(y), .62); rp.setXYZ(i, x * f, y * f, z * f); }
  rockG.computeVertexNormals();
  const rockM = new MeshStandardMaterial({ color: "#5d5560", roughness: 1, fog: false }); rockM.onBeforeCompile = sh => { sh.uniforms.hz = U.uFogC;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float hy;").replace("#include <begin_vertex>", "#include <begin_vertex>\nhy=(modelMatrix*vec4(position,1.)).y;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float hy; uniform vec3 hz;").replace("#include <opaque_fragment>", "outgoingLight=mix(hz,outgoingLight,smoothstep(2.,70.,hy)*.9);\n#include <opaque_fragment>"); };
  const rocks = new Group(); scene.add(rocks);
  for (const [x, z, w, h, d] of [[-165, -470, 118, 118, 60], [-20, -560, 110, 52, 60], [120, -600, 190, 40, 70], [300, -520, 120, 66, 60], [-400, -560, 160, 46, 70]]) { const m = new Mesh(rockG, rockM); m.position.set(x, -8, z); m.scale.set(w, h, d); m.rotation.y = x; rocks.add(m); }

  /* glows */
  const tex = glowTexture(), glows = [];
  const glow = (x, y, z, size, color, kind, base = 1) => { const s = new Sprite(new SpriteMaterial({ map: tex, color, blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); const g = { s, kind, base, d: Math.hypot(x + 14, z - 17) / 150 }; glows.push(g); return g; };
  const pool = (x, z, size, color, kind, base) => { const m = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map: tex, color, blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .24, z); scene.add(m); glows.push({ s: m, kind, base, d: Math.hypot(x + 14, z - 17) / 150 }); };
  for (const [x, y, z] of lampAt) { glow(x, y, z, 3.4, "#ffb35c", "street", .95); pool(x, z - Math.sign(z) * .6, 15, "#ff9d45", "street", .42); }
  for (const x of [-4.3, 4.7]) { glow(x, 2.95, 12, 1.8, "#ffd08a", "own", .9); }
  pool(-2.4, 8, 14, "#ffb060", "own", .34); pool(0, 14.4, 17, "#ffa850", "own", .3);
  glow(-12.4, 1.8, -2.6, 2.6, "#4dffa0", "battery", .55);
  const spark = glow(-31, 6.6, 23.4, 11, "#bfe0ff", "manual"), rodGlow = glow(-7.3, 13.4, 3.9, 13, "#cfe0ff", "manual"), pitGlow = glow(-8.6, .6, 6.4, 8, "#9ff0c0", "manual"), genGlow = glow(12, 2.1, -.3, 2, "#ffb03a", "gen", .7);
  const far = []; const fc = []; const c1 = new Color("#ffbf73"), c2 = new Color("#dfeaff");
  for (let i = 0; i < 1500; i++) { const a = mix(-1.15, 1.15, rnd()), r = mix(150, 520, Math.pow(rnd(), .7)); far.push(Math.sin(a) * r, mix(1, 7, rnd()), -Math.cos(a) * r); const c = rnd() < .75 ? c1 : c2, b = mix(.35, 1, rnd()); fc.push(c.r * b, c.g * b, c.b * b); }
  const farG = new BufferGeometry(); farG.setAttribute("position", new BufferAttribute(new Float32Array(far), 3)); farG.setAttribute("color", new BufferAttribute(new Float32Array(fc), 3));
  const farM = new PointsMaterial({ map: tex, size: 4.2, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false }); scene.add(new Points(farG, farM));

  const inside = [[-3, 2.6, 8, 34, 17], [1, 6.2, 8, 15, 13], [9.8, 3, 2.4, 13, 10], [-10.4, 2.9, -.6, 13, 8]].map(([x, y, z, i, d]) => { const l = new PointLight("#ffb163", i, d, 1.7); l.position.set(x, y, z); scene.add(l); return { l, i }; });
  const genLight = new PointLight("#ffd9a0", 0, 12, 1.6); genLight.position.set(12.3, 2.7, 2.2); scene.add(genLight);

  /* two cars, so the dark street still has life in it */
  const beam = new SpotLight("#fff0d2", 0, 42, .5, .7, 1.3); scene.add(beam, beam.target);
  const cars = [[15.7, 1, 11.5, "#c9ccd1", 30], [19.2, -1, 10, "#33475f", 118]].map(([z, dir, speed, color, start]) => {
    const g = new Group(), body = vehicle(color); body.rotation.y = dir < 0 ? Math.PI : 0; g.add(body);
    const lights = [];
    for (const sz of [-.62, .62]) for (const [x, c, size] of [[2.18, "#fff1d4", 2.1], [-2.18, "#ff3a26", 1.1]]) { const s = new Sprite(new SpriteMaterial({ map: tex, color: c, blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(x * dir, .74, sz); s.scale.setScalar(size); g.add(s); lights.push(s); }
    const throwM = new Mesh(new PlaneGeometry(17, 7), new MeshBasicMaterial({ map: tex, color: "#ffe2ae", blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false })); throwM.rotation.x = -Math.PI / 2; throwM.position.set(9 * dir, .1, 0); g.add(throwM);
    g.position.z = z; g.visible = false; scene.add(g); return { g, dir, speed, start, lights, throwM };
  });

  /* rain, exhaust, lightning */
  const N = lite ? 900 : 2200, rain = new Float32Array(N * 6), drops = [];
  for (let i = 0; i < N; i++) drops.push([mix(-46, 34, rnd()), rnd() * 34, mix(-34, 34, rnd()), mix(26, 38, rnd())]);
  const rainG = new BufferGeometry(); rainG.setAttribute("position", new BufferAttribute(rain, 3));
  const rainM = new LineBasicMaterial({ color: "#a9bfe6", transparent: true, opacity: 0, fog: false }), rainL = new LineSegments(rainG, rainM); rainL.frustumCulled = false; scene.add(rainL);
  const puffs = Array.from({ length: 10 }, (_, i) => { const g = glow(10.2, 3.6, -2.8, 1, "#8d95a8", "manual"); g.o = i / 10; return g; });
  const boltM = new MeshBasicMaterial({ color: new Color(5, 6, 9), transparent: true, opacity: 0, fog: false }), bolt = new Group(); scene.add(bolt);
  { let p = new Vector3(-26, 92, -34); const end = new Vector3(-7.3, 13.4, 3.9), n = 26, from = p.clone();
    const seg = (a, b, w) => { const m = new Mesh(new CylinderGeometry(w, w, 1, 5), boltM), dir = b.clone().sub(a); m.position.copy(a).addScaledVector(dir, .5); m.scale.y = dir.length() * 1.04; m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()); bolt.add(m); };
    for (let i = 1; i <= n; i++) { const t = i / n, q = from.clone().lerp(end, t), j = i === n ? 0 : 3.2 * (1 - t * .6); q.x += mix(-j, j, rnd()); q.z += mix(-j, j, rnd()); seg(p, q, .13); if (i % 6 === 3) { let a = q.clone(); for (let s = 0; s < 5; s++) { const b = a.clone().add(new Vector3(mix(-5, 5, rnd()), -4.4, mix(-3, 3, rnd()))); seg(a, b, .05); a = b; } } p = q; } }
  // the way down: rod, conductor, earth pit
  const pathM = new MeshBasicMaterial({ color: new Color(2.4, 3.4, 4.6), transparent: true, opacity: 0, fog: false, blending: AdditiveBlending }), path = new Group(); scene.add(path);
  for (const [x, y, z, w, h, d, ry] of [[-7.3, 10.6, 3.9, .16, 5.6, .16, 0], [-7.66, 3.9, 4.3, .17, 7.8, .17, 0], [-8.1, .36, 5.3, .16, .08, 2.3, -.45]]) { const m = new Mesh(new BoxGeometry(w, h, d), pathM); m.position.set(x, y, z); m.rotation.y = ry; path.add(m); }
  const rings = [0, 1, 2].map(() => { const m = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { a: { value: 0 } }, vertexShader: "varying vec2 u; void main(){ u=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform float a; varying vec2 u; void main(){ float r=length(u); gl_FragColor=vec4(vec3(.45,1.,.7),a*smoothstep(.4,.48,r)*smoothstep(.5,.485,r)); }" })); m.rotation.x = -Math.PI / 2; m.position.set(-8.6, .32, 6.4); scene.add(m); return m; });

  const halo = (x, y, z, size, color) => { const s = new Sprite(new SpriteMaterial({ map: tex, color, blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); return s; };
  shot?.setup?.(scene, { ...three, halo, castShadows: () => { renderer.shadowMap.needsUpdate = true; } });

  let strikeSeen = 0, onStrike = () => {};
  let composer, bloom;
  if (!lite) {
    composer = new EffectComposer(renderer, new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new Vector2(4, 4), .26, .6, .9); composer.addPass(bloom); composer.addPass(new OutputPass());
  }

  let W = 1, H = 1, ratio = 1, chapter = 0, cut = false, wave = 0, own = 1, dip = -9, last = 0, sparkT = -9, stormT = 0, shadowKey = "", mx = 0, my = 0, px = 0, py = 0;
  const P = new Vector3(), T = new Vector3(), tmp = new Color();
  const resize = (w, h, dpr) => { W = w; H = h; ratio = dpr; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); } };

  let yaw = 0, pitch = 0, yawTo = 0, pitchTo = 0, begun = 0;
  const frame = (now, dt) => {
    if (shot) { begun ||= now; if (shot.chapterAt && !still) chapter = shot.chapterAt(now - begun); shot.tick?.(now, dt, still); }
    // power: the street follows the grid, your house does not
    const off = cut || chapter > .55, goal = off ? 1.35 : 0;
    if (still) wave = goal; else wave = off ? Math.min(goal, wave + dt * .95) : Math.max(0, wave - dt * 2.6);
    // losing the street lights makes the dusk itself look darker
    const sky = Math.max(chapter, .74 * smooth(0, 1.2, wave)), i = Math.min(4, Math.floor(sky)), t = sky - i, a = SKY[i], b = SKY[i + 1], time = still ? 3 : now;
    U.uTop.value.copy(a.top).lerp(b.top, t); U.uMid.value.copy(a.mid).lerp(b.mid, t); U.uHor.value.copy(a.hor).lerp(b.hor, t); U.uFogC.value.copy(a.fog).lerp(b.fog, t);
    U.uSunC.value.copy(a.sun).lerp(b.sun, t); U.uStars.value = mix(a.stars, b.stars, t); U.uCloud.value = mix(a.cloud, b.cloud, t); U.uTime.value = time; U.uDay.value = smooth(4.2, 5, chapter);
    const day = U.uDay.value, storm = smooth(3.45, 3.9, chapter) * (1 - smooth(4.2, 4.6, chapter));
    // sun drops below the horizon, the moon takes over, the sun returns
    U.uSun.value.copy(a.dir).lerp(b.dir, t); sun.position.copy(U.uSun.value).multiplyScalar(1.4); const dipSun = i === 0 ? Math.abs(1 - 2 * smooth(0, .8, t)) : i === 4 ? Math.abs(1 - 2 * t) : 1;
    sun.color.copy(U.uSunC.value); sun.intensity = mix(a.sunI, b.sunI, t) * dipSun; hemi.intensity = mix(a.hemi, b.hemi, t); hemi.color.copy(U.uMid.value).lerp(tmp.set("#dfe6ff"), .35);
    scene.fog.color.copy(U.uFogC.value); renderer.toneMappingExposure = mix(a.exp, b.exp, t);
    rockM.color.set("#675b66").lerp(U.uFogC.value, .62); rockM.emissive.copy(U.uFogC.value).multiplyScalar(.18);

    U.uWave.value = wave; const since = now - dip; own = !still && since < .32 ? (since < .07 ? .15 : since < .13 ? .8 : since < .2 ? .35 : .9) : 1; U.uOwn.value = own;
    U.uRooms.value = mix(0, 5, smooth(1.55, 2.05, chapter)) * (1 - smooth(4.6, 5, chapter));
    const gen = smooth(2.6, 2.95, chapter) * (1 - smooth(4.1, 4.5, chapter));

    let flash = 0, strike = 0;
    if (storm > .5 && !still) { stormT += dt; const c = stormT % 7.5, turn = Math.floor(stormT / 7.5) + 1; if (c > .5 && c < 1 && strikeSeen !== turn) { strikeSeen = turn; onStrike(); } strike = c > .5 && c < 2.6 ? 1 : 0; flash = c > .5 ? Math.exp(-(c - .5) * 5.5) : 0; boltM.opacity = c > .5 && c < .95 ? Math.exp(-(c - .5) * 5) : 0; pathM.opacity = strike * Math.exp(-(c - .5) * 1.5);
      rings.forEach((r, j) => { const q = (c - .75 - j * .28) / 1.5; r.scale.setScalar(1 + clamp(q) * 11); r.material.uniforms.a.value = q > 0 && q < 1 ? (1 - q) * .95 : 0; }); rodGlow.s.material.opacity = flash * .95; pitGlow.s.material.opacity = strike * Math.exp(-Math.max(0, c - .7) * 1.6) * .85;
    } else { stormT = still ? 0 : stormT * (storm > .1 ? 1 : 0); boltM.opacity = still && storm > .5 ? .8 : 0; pathM.opacity = still && storm > .5 ? .9 : 0; rodGlow.s.material.opacity = still && storm > .5 ? .7 : 0; pitGlow.s.material.opacity = still && storm > .5 ? .7 : 0; rings.forEach((r, j) => { r.scale.setScalar(4 + j * 3); r.material.uniforms.a.value = still && storm > .5 ? .5 : 0; }); }
    U.uFlash.value = flash * storm * .5; hemi.intensity += flash * 1.4 * storm;
    rainM.opacity = storm * .34; rainL.visible = storm > .02;
    if (rainL.visible) { drops.forEach((d, j) => { const y = ((d[1] - time * d[3]) % 34 + 34) % 34; rain.set([d[0], y, d[2], d[0] + .08, y + .7, d[2]], j * 6); }); rainG.attributes.position.needsUpdate = true; }

    for (const g of glows) if (g.kind !== "manual") { const night = 1 - day * .96; g.s.material.opacity = g.base * night * (g.kind === "street" ? (wave < g.d ? 1 : 0) : g.kind === "own" ? own : g.kind === "gen" ? gen * (still ? 1 : .8 + .2 * Math.sin(now * 9)) : off ? .8 + .2 * Math.sin(time * 2) : .35); }
    spark.s.material.opacity = still ? 0 : Math.max(0, 1 - (now - sparkT) * 3.2) * (Math.sin(now * 70) > -.2 ? 1 : .2);
    puffs.forEach(g => { const q = (time * .22 + g.o) % 1; g.s.position.set(10.2 + q * 1.8, 3.6 + q * 4.6, -2.8 - q * 1.2); g.s.scale.setScalar(.7 + q * 3.4); g.s.material.opacity = gen * (1 - q) * .13; });
    inside.forEach(({ l, i: base }, j) => { l.intensity = base * own * (1 - day * .85) * (j === 1 ? 1 - .3 * U.uRooms.value / 5 : 1) * (j === 2 ? 1 - .8 * U.uRooms.value / 5 : 1); }); genLight.intensity = gen * 20;
    farM.opacity = (1 - day) * (off ? mix(1, .13, smooth(.75, 1.3, wave)) : 1) * mix(1, .5, storm);

    beam.intensity = 0;
    if (!still) cars.forEach((c, j) => { const x = (now * c.speed + c.start) % 260 - 130; c.g.visible = Math.abs(x) < 128; c.g.position.x = x * c.dir; const glow = 1 - day * .9; c.lights.forEach(l => { l.material.opacity = glow; }); c.throwM.material.opacity = .34 * glow; if (!j) { beam.position.set(x + 2.6, 1, 15.7); beam.target.position.set(x + 22, .4, 14.4); beam.intensity = 260 * glow; } });

    // camera
    const c = Math.min(4, Math.floor(chapter)), u = chapter - c, V = W / H < .9 ? VIEW.tall : VIEW.wide, v0 = V[c], v1 = V[c + 1];
    P.set(mix(v0.p[0], v1.p[0], u), mix(v0.p[1], v1.p[1], u) + Math.sin(Math.PI * u) * 1.2, mix(v0.p[2], v1.p[2], u)); T.set(mix(v0.t[0], v1.t[0], u), mix(v0.t[1], v1.t[1], u), mix(v0.t[2], v1.t[2], u));
    if (c === 3) { P.z += Math.sin(Math.PI * u) * 26; P.y += Math.sin(Math.PI * u) * 5; } if (c === 4) { P.z += Math.sin(Math.PI * u) * 16; }
    if (!still) { px += (mx - px) * Math.min(1, dt * 2.5); py += (my - py) * Math.min(1, dt * 2.5); P.x += px * 1.6 + Math.sin(now * .12) * .35; P.y -= py * .8; }
    camera.position.copy(P); camera.fov = mix(v0.f, v1.f, u); camera.aspect = W / H;
    camera.setViewOffset(W, H, -mix(v0.s[0], v1.s[0], u) * W, -mix(v0.s[1], v1.s[1], u) * H, W, H); camera.lookAt(T);
    if (shot) {
      // drag to look around: the camera circles what it is looking at
      const ease = still ? 1 : Math.min(1, dt * 5), sway = still ? 0 : Math.sin(now * .21) * .035, wide = W / H > 1.5 ? 1 : 0;
      yaw += (yawTo - yaw) * ease; pitch += (pitchTo - pitch) * ease; T.set(...shot.t); P.set(...shot.p).sub(T);
      const flat = Math.hypot(P.x, P.z), turn = Math.atan2(P.x, P.z) + yaw + sway, far = Math.hypot(flat, P.y) * Math.max(1, (shot.room || 0) / (W / H)), rise = Math.atan2(P.y, flat) + pitch;
      camera.position.set(T.x + Math.sin(turn) * Math.cos(rise) * far, T.y + Math.sin(rise) * far, T.z + Math.cos(turn) * Math.cos(rise) * far);
      camera.fov = shot.f; camera.setViewOffset(W, H, -(shot.s?.[0] || 0) * W * wide, -(shot.s?.[1] || 0) * H * wide, W, H); camera.lookAt(T);
      if (shot.at) { sun.target.position.set(...shot.at); sun.position.add(sun.target.position); }
    }
    const key = sky.toFixed(2); if (key !== shadowKey) { shadowKey = key; renderer.shadowMap.needsUpdate = true; }
    composer ? composer.render(dt) : renderer.render(scene, camera);
  };

  return {
    resize, renderer,
    setChapter(x) { const was = chapter > .55; chapter = clamp(x, 0, 5); if (!was && chapter > .55 && !cut) { dip = sparkT = last; } },
    setCut(v) { if (v !== cut) { cut = v; if (v && chapter <= .55) dip = sparkT = last; } },
    set onStrike(f) { onStrike = f; },
    point(x, y) { mx = x; my = y; },
    look(dx, dy) { const [a, b, c, d] = shot.turn || [-.4, .4, -.06, .22]; yawTo = clamp(yawTo + dx, a, b); pitchTo = clamp(pitchTo + dy, c, d); },
    render(now) { const dt = Math.min(.05, now - last || .016); last = now; frame(now, dt); },
    get dark() { return cut || chapter > .55; }
  };
}
