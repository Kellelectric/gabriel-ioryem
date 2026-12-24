// The 3D scenes on the inner pages. They use the homepage's street (assets/night.js) with a camera position,
// extra objects (build), moving parts (setup and tick) and how far a visitor may turn (turn: left, right, down, up).

const PI = Math.PI;
const lamp = (scene, { PointLight }, x, y, z, i, d, color = "#ffc98a") => { const l = new PointLight(color, i, d, 1.6); l.position.set(x, y, z); scene.add(l); };

const part = (three, parent, geometry, color, basic) => { const m = new three.Mesh(geometry, basic ? new three.MeshBasicMaterial({ color }) : new three.MeshStandardMaterial({ color, roughness: .6 })); m.castShadow = !basic; parent.add(m); return m; };
const cable = t => [-12.6 + 1.42 * t, 1.45 - .5 * t - Math.sin(PI * t) * .72, 2 - .75 * t]; // charger to car

/* A bullet camera on a bracket. a: the way it looks, 0 is towards the road */
function cctv(k, x, y, z, a) {
  const sx = Math.sin(a), sz = Math.cos(a);
  k.box(x, y - .02, z, .16, .3, .16, "#e9ecee");
  k.box(x + sx * .34, y + .16, z + sz * .34, .2, .2, .62, "#f4f6f7", a, .16);
  k.box(x + sx * .36, y + .3, z + sz * .36, .27, .03, .78, "#dfe3e6", a, .16);
  k.box(x + sx * .655, y + .108, z + sz * .655, .15, .15, .03, "#0b0d11", a, .16);
}

/* 300 m from the street: two indoor sets with their own floor and walls */
const X = 420, Z = 300;
function room(k, w, h, d, wall, floor) {
  k.box(X, -.1, Z, w, .2, d, floor); k.box(X, h / 2, Z - d / 2, w, h, .3, wall); k.box(X - w / 2, h / 2, Z, .3, h, d, wall); k.box(X + w / 2, h / 2, Z, .3, h, d, wall);
  k.box(X, h + .15, Z, w + 1, .3, d + 1, "#8f959b"); k.box(X, h / 2, Z + d / 2, w, h, .3, wall);
}

function motor(k, x, z, s = 1) {
  const blue = "#2d5fa8", steel = "#a9b0b7", y = 1.25 * s;
  k.box(x + .9 * s, .28 * s, z, 5.6 * s, .32 * s, 1.7 * s, "#5d646b"); k.box(x + .9 * s, .09, z, 6.2 * s, .2, 2.2 * s, "#b7b2a8");
  k.add("cyl", x, y, z, 1.5 * s, 2.3 * s, 1.5 * s, blue, PI / 2, PI / 2);
  for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; if (Math.sin(a) > -.8) k.box(x, y + Math.sin(a) * .8 * s, z + Math.cos(a) * .8 * s, 2.1 * s, .05 * s, .16 * s, "#3a70bd", 0, -a); }
  k.add("cyl", x - 1.36 * s, y, z, 1.62 * s, .5 * s, 1.62 * s, "#27528f", PI / 2, PI / 2); k.box(x + .1, y + .98 * s, z + .1, .8 * s, .46 * s, .7 * s, "#24497f");
  k.add("cyl", x + 1.55 * s, y, z, .3 * s, 1.1 * s, .3 * s, steel, PI / 2, PI / 2); 
  k.add("cyl", x + 2.75 * s, y, z, 1.35 * s, .8 * s, 1.35 * s, "#7c868f", PI / 2, PI / 2); k.add("cyl", x + 2.75 * s, y + 1.5 * s, z, .5 * s, 2 * s, .5 * s, "#7c868f"); k.add("cyl", x + 2.75 * s, y + 1 * s, z, .8 * s, .12 * s, .8 * s, "#9aa3ab");
  k.box(x - .5 * s, .55 * s, z + .5 * s, .3 * s, .5 * s, .3 * s, blue); k.box(x + .6 * s, .55 * s, z + .5 * s, .3 * s, .5 * s, .3 * s, blue); k.box(x + 2.75 * s, .62 * s, z, .7 * s, .6 * s, .9 * s, "#6b747c");
}

export const SHOTS = {
  "residential-electrical-installation": { chapter: .15, p: [15, 3.4, 23], t: [.4, 4.2, 0], f: 40, s: [.17, .02] },
  "hybrid-solar-battery-storage": { chapter: 5, chapterAt: t => Math.min(5, 4.66 + t * .05), p: [6.5, 13.4, 9.5], t: [-2.6, 8, -3.4], f: 44, s: [.16, .02] },
  "commercial-electrical-upgrade": { chapter: .1, at: [172, 0, -4], p: [193, 3.4, 37], t: [172, 9.6, -4], f: 46, s: [.17, 0],
    build(k, scene, three) {
      lamp(scene, three, 193, 4.6, 11, 60, 16, "#ffd2a0");
      const x = 172, z = -4, w = 26, d = 16, n = 6, f = 3.5;
      k.box(x, .1, z + 3, 44, .2, 27, "#a9a297");
      for (let i = 0; i < n; i++) {
        k.box(x, i * f + 1.75, z, w, f, d, i ? "#d9d5cb" : "#39424d"); k.box(x, (i + 1) * f, z, w + .9, .34, d + .9, "#f3efe6");
        for (let c = 0; c < 9; c++) k.win(x - w / 2 + 1.45 + c * 2.89, i * f + 1.78, z + d / 2 + .04, 2.55, i ? 2.4 : 2.9, 0, -1, (c + i) % 3 ? 1 : 0);
        for (let c = 0; c < 5; c++) k.win(x + w / 2 + .04, i * f + 1.78, z - d / 2 + 1.7 + c * 3.1, 2.6, 2.3, PI / 2, -1, (c + i) % 2);
      }
      k.box(x - 9.5, n * f / 2 + .8, z + 1, 4.4, n * f + 1.6, d + .8, "#8c3d2a");
      k.box(x, n * f + .5, z + d / 2, w, .9, .2, "#f3efe6"); k.box(x + 6, n * f + 1.5, z - 2, 6, 2.2, 4, "#c9c6be"); for (const i of [0, 1, 2]) k.add("cyl", x - 2 + i * 2.4, n * f + 1, z - 3, 1.7, 1.4, 1.7, "#7d858c");
      k.box(x, 3.5, z + d / 2 + 2, 9, .3, 4, "#f3efe6"); for (const o of [-4, 4]) k.add("cyl", x + o, 1.7, z + d / 2 + 3.6, .3, 3.4, .3, "#39424d");
      // the supply: transformer and feeder pillar beside the building
      k.box(x + 17, .35, z + 8, 5, .5, 4, "#8f8a80"); k.box(x + 16.4, 1.7, z + 8, 2.2, 2.2, 1.7, "#7f8b94"); for (let i = 0; i < 7; i++) k.box(x + 15.6 + i * .27, 1.6, z + 9, .07, 1.7, .4, "#8f9ba4");
      for (const o of [-.6, 0, .6]) k.add("cyl", x + 16.4 + o, 3.05, z + 8, .16, .6, .16, "#6a3324"); k.box(x + 18.6, 1.4, z + 8, 1, 1.7, 1.4, "#e7e4da");
    } },
  "industrial-machinery-power": { chapter: 2, at: [X, 0, Z], p: [X + 5.6, 3.3, Z + 6.2], t: [X + .4, 1.5, Z - 1], f: 44, s: [.15, .03],
    build(k, scene, three) {
      room(k, 26, 7, 18, "#77818c", "#6f7378");
      motor(k, X - .6, Z, 1.15); motor(k, X - 8, Z - 4.6, .9);
      for (let i = 0; i < 5; i++) { const x = X + 1.4 + i * 1.32; k.box(x, 1.7, Z - 8.4, 1.28, 3.1, .9, "#dfe3e4"); k.box(x, 1.7, Z - 7.93, 1.16, 2.9, .04, "#ccd2d5"); k.box(x + .42, 1.7, Z - 7.88, .06, .4, .06, "#30363e"); for (const [j, c] of ["#ff5b43", "#ffc14d", "#57e08a"].entries()) k.box(x - .3 + j * .2, 2.75, Z - 7.88, .1, .1, .05, c); k.box(x - .1, 2.2, Z - 7.89, .44, .3, .04, "#1c2229"); }
      k.box(X, 5.3, Z - 7.6, 25, .12, .9, "#a9b0b7"); for (const o of [-.4, .4]) k.box(X, 5.45, Z - 7.6 + o, 25, .3, .05, "#a9b0b7"); for (let i = 0; i < 6; i++) k.box(X, 5.42, Z - 7.9 + i * .12, 25, .08, .08, ["#1d2127", "#8c2a20", "#d8a11d", "#23508f", "#1d2127", "#2c7a48"][i]);
      k.box(X - 1.3, 4.2, Z - 2.6, .1, 2.2, .1, "#a9b0b7"); for (let i = 0; i < 6; i++) k.box(X - 11 + i * 4.4, 3.5, Z - 8.7, .5, 7, .5, "#5f6872");
      for (const o of [-1.75, 1.75]) k.box(X + .5, .012, Z + o, 11, .02, .14, "#e8b422"); for (const o of [-5, 6]) k.box(X + o, .012, Z, .14, .02, 3.6, "#e8b422");
      this.spin = new three.Group(); this.spin.position.set(X - .6 + 1.62 * 1.15, 1.25 * 1.15, Z); scene.add(this.spin);
      const hub = part(three, this.spin, new three.CylinderGeometry(.41, .41, .34, 28), "#e0a21c"); hub.rotation.z = PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, b = part(three, this.spin, new three.BoxGeometry(.44, .1, .1), "#30363e"); b.position.set(0, Math.sin(a) * .29, Math.cos(a) * .29); }
      part(three, this.spin, new three.BoxGeometry(.36, .06, .84), "#8a5f0c");
      lamp(scene, three, X + 1, 6, Z + 2.5, 95, 26, "#ffdcae"); lamp(scene, three, X - 7, 5.6, Z - 3, 55, 18, "#ffcf95"); lamp(scene, three, X + 5, 4.6, Z - 4.4, 15, 12, "#ffe2bd");
    },
    tick(now, dt, still) { if (!still) this.spin.rotation.x += dt * 7; } },
  "cctv-access-control": { chapter: 2, p: [7.3, 2.75, 15.2], t: [4.5, 2.75, 11.4], f: 40, s: [.13, .02],
    build(k, scene, three) {
      cctv(k, -4.3, 2.9, 12, -.6); cctv(k, 13.4, 2.4, 11.9, .9); cctv(k, 7.2, 6.2, 4.9, .6);
      k.box(4.7, 1.5, 12.33, .3, .5, .06, "#11151b"); k.box(4.7, 1.62, 12.37, .2, .16, .02, "#8fd0ff"); k.box(4.7, 1.38, 12.37, .1, .1, .02, "#ffc878");
      k.box(4.7, 2.88, 12, .16, .3, .16, "#e9ecee");
      const g = this.head = new three.Group(); g.position.set(4.7, 3.06, 12); g.rotation.set(.16, .75, 0, "YXZ"); scene.add(g);
      const add = (w, h, d, y, z, c, basic) => { const m = part(three, g, new three.BoxGeometry(w, h, d), c, basic); m.position.set(0, y, z); return m; };
      add(.2, .2, .62, 0, .16, "#f4f6f7"); add(.27, .03, .78, .14, .18, "#dfe3e6"); add(.15, .15, .03, 0, .485, "#0b0d11");
      this.led = add(.035, .035, .02, .05, .505, "#ff3b2a", true); this.led.position.x = .05;
      lamp(scene, three, 6.6, 3.6, 14.6, 9, 9, "#ffd9a6");
    },
    tick(now, dt, still) { if (still) return; this.head.rotation.y = .5 + Math.sin(now * .55) * .62; this.led.visible = now % 1.6 < .9; } },
  "electrical-fault-power-quality": { chapter: 2, at: [X, 0, Z], p: [X + 1.5, 2.1, Z + .1], t: [X + .1, 1.86, Z - 2.85], f: 40, s: [.17, 0],
    build(k, scene, three) {
      room(k, 9, 3.4, 6, "#d8d0c1", "#8d7b68"); const z = Z - 2.8, y = 1.86;
      k.box(X, y, z, 1.7, 2.1, .1, "#eef0f0"); for (const o of [-.87, .87]) k.box(X + o, y, z + .09, .06, 2.16, .26, "#dfe3e4"); for (const o of [-1.07, 1.07]) k.box(X, y + o, z + .09, 1.8, .06, .26, "#dfe3e4");
      k.box(X - 1.62, y, z + .42, 1.6, 2.1, .04, "#e6e9e9", .42);
      const c = Math.cos(.42), n = Math.sin(.42), door = (a, h, w, t, col, o = .045) => k.box(X - 1.62 + a * c + o * n, y + h, z + .42 - a * n + o * c, w, t, .012, col, .42);
      door(0, .2, .95, 1.15, "#fdfcf6", .028); door(0, .68, .8, .06, "#3b5195"); for (let i = 0; i < 9; i++) { door(-.36, .54 - i * .1, .08, .035, "#20262d"); door(.08, .54 - i * .1, [.6, .5, .66, .44, .58, .4, .62, .52, .46][i], .022, "#a4abb5"); }
      for (let r = 0; r < 3; r++) { const ry = y + .52 - r * .6; k.box(X, ry, z + .08, 1.5, .05, .04, "#a9b0b7");
        for (let i = 0; i < 9; i++) { const x = X - .64 + i * .16, main = r === 0 && i < 2; k.box(x, ry, z + .14, .148, .36, .14, main ? "#d5dade" : "#fbfbf8"); if (r !== 1 || i !== 5) { k.box(x, ry + .04, z + .235, .06, .09, .07, main ? "#b3261a" : "#20262d", 0, -.5); k.box(x, ry + .12, z + .213, .09, .03, .005, "#3b8f57"); }
          if (!main) { k.box(x, ry - .24, z + .11, .025, .16, .025, ["#8c2a20", "#d8a11d", "#23508f"][i % 3]); k.box(x - .03, ry - .27, z + .1, .02, .2, .02, "#1d2127"); } }
        k.box(X, ry - .345, z + .1, 1.46, .03, .05, "#c98a4e"); }
      k.box(X, y - .93, z + .1, 1.2, .07, .06, "#c98a4e"); for (let i = 0; i < 9; i++) k.box(X - .5 + i * .125, y - .86, z + .12, .03, .16, .03, "#3f9a4c");
      k.box(X, 3.15, z + .06, .3, .7, .12, "#e6e2d8"); 
      lamp(scene, three, X + .9, 2.9, Z - .9, 5.5, 7, "#ffd9ab"); lamp(scene, three, X - .3, 1.6, Z - 1.7, .8, 3, "#cfe2ff");
      const at = (w, h, d, dy, dz) => { const m = part(three, scene, new three.BoxGeometry(w, h, d), "#e2321c"); m.position.set(X + .16, y - .08 + dy, z + dz); return m; };
      this.lever = at(.06, .09, .07, -.05, .235); this.flag = at(.09, .03, .005, .12, .213);
    },
    setup(scene, { halo }) { this.flash = halo(X + .16, 1.76, Z - 2.5, .5, "#cfe4ff"); this.flash.material.opacity = 0; },
    // one breaker is reset, holds for a moment, then trips again: that's the fault worth tracing
    tick(now, dt, still) { const c = still ? 0 : now % 7, on = c > 4.2; this.lever.rotation.x = on ? -.5 : .5; this.lever.position.y = 1.78 + (on ? .04 : -.05); this.lever.material.color.set(on ? "#20262d" : "#e2321c"); this.flag.material.color.set(on ? "#3b8f57" : "#e2321c"); this.flash.material.opacity = still ? 0 : Math.max(0, 1 - c * 5) * .9; } },
  "smart-building-automation": { chapter: 1.86, chapterAt: t => 1.8 - .24 * Math.cos(t * .4), p: [-13.5, 5.2, 20.5], t: [-1.4, 4.6, 1], f: 44, s: [.16, .02] },
  "generator-automatic-transfer": { chapter: 3, p: [13.3, 3.1, 6.2], t: [9.3, 1.75, -1.6], f: 46, s: [.15, .02] },
  "earthing-surge-protection": { chapter: 4, p: [-17, 2.8, 22.5], t: [-5.4, 7.6, 2], f: 48, s: [.16, 0] },
  "ev-charging-infrastructure": { chapter: 2, p: [-9.3, 2.05, 7.4], t: [-11.1, 1.35, -.4], f: 42, s: [.16, .02],
    build(k, scene, three) {
      k.box(-12.78, 1.75, 2, .22, .95, .6, "#f4f6f7"); k.box(-12.66, 1.95, 2, .03, .3, .4, "#11151b"); 
      let a = cable(0); for (let i = 1; i <= 16; i++) { const b = cable(i / 16), m = a.map((v, j) => (v + b[j]) / 2), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); k.box(m[0], m[1], m[2], .07, .07, l + .05, "#1c2128", Math.atan2(b[0] - a[0], b[2] - a[2]), -Math.asin((b[1] - a[1]) / l)); a = b; }
      k.box(-11.2, .95, 1.22, .14, .16, .16, "#1c2128");
      lamp(scene, three, -8.8, 3, 3.6, 12, 9, "#ffd9ab");
      this.bars = [0, 1, 2, 3, 4].map(i => { const m = part(three, scene, new three.BoxGeometry(.02, .05, .055), "#5dffa9", true); m.position.set(-12.63, 1.68, 2.15 - i * .075); return m; });
    },
    setup(scene, { halo }) { this.beads = [0, 1, 2, 3].map(() => halo(0, 0, 0, .34, "#5dffa9")); },
    tick(now, dt, still) { this.beads.forEach((b, i) => { const t = still ? (i + .5) / 4 : (now * .35 + i / 4) % 1; b.position.set(...cable(t)); b.material.opacity = .85 * Math.sin(PI * t); }); this.bars.forEach((b, i) => { b.visible = still || i <= now * 1.6 % 6; }); } },
  // the whole neighbourhood from the air, for the studies page
  studies: { chapter: 1.35, p: [44, 25, 52], t: [-2, 3, -8], f: 36, s: [.15, .05], turn: [-1.1, .5, -.2, .4] },
  // the street from the junction, above the CV
  cv: { chapter: .2, p: [15, 2.5, 22], t: [-1.5, 6.4, -2], f: 46, s: [.12, .02], turn: [-.7, .3, -.03, .3] },
  // a dark street with one house lit, for a page that isn't there
  lost: { chapter: 2.2, p: [-20.5, 2.6, 21.4], t: [-2.5, 5.2, 0], f: 46, s: [.17, .03], turn: [-.25, .6, -.05, .25] }
};
SHOTS["residential-electrical-installation"].turn = [-.7, .35, -.04, .3];
SHOTS["hybrid-solar-battery-storage"].turn = [-.6, .6, -.1, .4];
SHOTS["commercial-electrical-upgrade"].turn = [-.6, .4, -.01, .3];
SHOTS["industrial-machinery-power"].turn = [-.6, .25, -.12, .22];
SHOTS["electrical-fault-power-quality"].turn = [-.3, .45, -.15, .2];
SHOTS["generator-automatic-transfer"].turn = [-.3, .02, -.04, .3];
SHOTS["ev-charging-infrastructure"].turn = [-.12, .28, -.1, .12];

/* A second, closer look for the middle of each study. The pictures in assets/studies/*-close.webp are made from these. */
export const CLOSE = {
  "residential-electrical-installation": { chapter: .3, p: [1.2, 2.5, 11.4], t: [-1.6, 2.3, 4.5], f: 42 },
  "hybrid-solar-battery-storage": { chapter: 2, p: [-11.05, 2.2, 1.5], t: [-13.2, 1.9, -1.9], f: 38 },
  "commercial-electrical-upgrade": { p: [195, 3.1, 12.5], t: [189, 2, 4], f: 38 },
  "industrial-machinery-power": { p: [X + 6.6, 2.5, Z - 4.4], t: [X + 3.2, 1.9, Z - 8.2], f: 46 },
  "cctv-access-control": { p: [3.3, 3.5, 14.3], t: [4.8, 3.1, 12.1], f: 38 },
  "electrical-fault-power-quality": { p: [X + .62, 1.96, Z - 1.75], t: [X + .1, 1.82, Z - 2.7], f: 40 },
  "smart-building-automation": { chapter: 1.95, p: [4.5, 6.6, 14.5], t: [-2, 5.4, 4.6], f: 42 },
  "generator-automatic-transfer": { p: [9.7, 2.5, 4.4], t: [9, 1.7, -.9], f: 46 },
  "earthing-surge-protection": { p: [-11.4, 1.9, 9.8], t: [-8.2, .8, 5.8], f: 42 },
  "ev-charging-infrastructure": { p: [-9, 1.75, 4.9], t: [-11.2, 1.05, 1.5], f: 42 }
};

/* The calculators' bench: four stations in a row, each showing the answer beside it */
const BX = 420, BZ = 300, AT = [BX - 36, BX - 12, BX + 12, BX + 36], PER_ROW = 10, MOST = 60, STACK = 8, SHELVES = 64;
export const bench = {
  chapter: .3, at: [BX, 0, BZ], p: [AT[0] + 3.4, 2.7, BZ + 7.4], t: [AT[0], 1.7, BZ], f: 40, turn: [-.6, .6, -.15, .35], room: 1.34, // step back when the picture is narrower than this
  now: { amps: 24.15, drop: 5.52, volts: 230, length: 30, area: 6, kwp: 4, kwh: 11.11 }, station: 0,
  panels() { return Math.max(1, Math.ceil(this.now.kwp / .45 - 1e-9)); }, modules() { return Math.max(1, Math.ceil(this.now.kwh / 5 - 1e-9)); },
  view() {
    const x = AT[this.station];
    if (this.station === 0) return [[x + 3, 2.7, BZ + 7.2], [x + .1, 1.75, BZ]];
    if (this.station === 1) { const d = this.run(); return [[x + d * .55 - 1, 2.9 + d * .12, BZ + 7 + d * .72], [x - 3 + d * .52, 1.75, BZ]]; }
    if (this.station === 2) { const rows = Math.ceil(Math.min(MOST, this.panels()) / PER_ROW), w = Math.min(PER_ROW, this.panels()); return [[x + 3 + w * .25, 3.2 + rows * .8, BZ + 5 + w * .55 + rows * .9], [x, .8, BZ - rows * 1.1 + .6]]; }
    const c = Math.ceil(Math.min(SHELVES, this.modules()) / STACK); return [[x + 1.4 + c * .3, 1.7 + this.modules() * .03 + c * .1, BZ + 3.9 + c * 1.05], [x, .7 + Math.min(STACK, this.modules()) * .1, BZ]];
  },
  run() { return 2.6 + 7.4 * Math.min(1, Math.log10(1 + Math.max(0, this.now.length)) / 3); },
  build(k) {
    k.box(BX, .06, BZ - 2, 104, .12, 26, "#a9a297"); k.box(BX, 1.2, BZ - 15, 104, 2.4, .26, "#d9cdb8");
    const x = AT[0]; // supply board on a frame, and the meter's stand
    k.box(x - 3.1, 1.75, BZ - .2, 1.7, 2.3, .4, "#eef0f0"); k.box(x - 3.1, 1.75, BZ + .02, 1.5, 2.1, .03, "#d9dee0"); k.box(x - 2.5, 1.75, BZ + .06, .07, .4, .05, "#30363e"); for (const o of [-.6, .6]) k.box(x - 3.1 + o, .35, BZ - .2, .12, .6, .12, "#30363e"); k.box(x + 3.1, 1.75, BZ - .2, 1.3, 1.6, .4, "#2d5fa8"); for (const o of [-.4, .4]) k.box(x + 3.1 + o, .5, BZ - .2, .12, .95, .12, "#30363e");
    const y = AT[1] - 3; k.box(y - .9, 1.2, BZ, 1, 2.1, .6, "#e7e4da"); k.box(y - .9, 1.5, BZ + .31, .7, .9, .03, "#c9ced1");
    for (const o of [-1, 1]) k.box(AT[2], .3, BZ + 1.9 + o * .01, 13, .05, .05, "#8f969c");
    k.box(AT[3], .16, BZ, 12, .12, 2.4, "#8f8a80");
  },
  setup(scene, three) {
    const { Mesh, MeshBasicMaterial, MeshStandardMaterial, BoxGeometry, CylinderGeometry, PlaneGeometry, InstancedMesh, Group, CanvasTexture, PointLight, halo } = three;
    this.three = three; const box = (g, w, h, d, x, y, z, c, basic) => { const m = part(three, g, new BoxGeometry(w, h, d), c, basic); m.position.set(x, y, z); return m; };
    const readout = (w, h) => { const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const map = new CanvasTexture(c); map.colorSpace = "srgb"; const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map })); scene.add(m);
      return { m, say(main, unit) { const g = c.getContext("2d"), H = c.height; g.fillStyle = "#a9bd8c"; g.fillRect(0, 0, 512, H); g.fillStyle = "#10190a"; let size = H * .62; do { g.font = `600 ${size}px Archivo, sans-serif`; size *= .94; } while (g.measureText(main).width > 370); g.textBaseline = "middle"; g.fillText(main, 26, H * .54); g.font = `500 ${H * .28}px Archivo, sans-serif`; g.textAlign = "right"; g.fillText(unit, 492, H * .72); g.textAlign = "left"; map.needsUpdate = true; } }; };
    const picture = c => { const t = new CanvasTexture(c); t.colorSpace = "srgb"; return t; };
    // 1: clamp meter round a live cable
    const x = AT[0]; this.wire = part(three, scene, new CylinderGeometry(1, 1, 5, 24), "#a02a1c"); this.wire.rotation.z = PI / 2; this.wire.position.set(x + .1, 2.55, BZ);
    const meter = new Group(); scene.add(meter); meter.position.set(x, 0, BZ + .02);
    for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, m = box(meter, .2, .28, .34, Math.cos(a) * .62, 2.55 + Math.sin(a) * .62, 0, i === 6 || i === 7 ? "#15181d" : "#d23b22"); m.rotation.z = a; }
    box(meter, 1.25, 1.75, .5, 0, .98, 0, "#24282f"); box(meter, 1.35, .5, .54, 0, 1.74, 0, "#d23b22"); const dial = part(three, meter, new CylinderGeometry(.24, .24, .1, 28), "#d6dade"); dial.rotation.x = PI / 2; dial.position.set(0, .52, .28); box(meter, .06, .34, .04, 0, .55, .35, "#d23b22");
    this.ammeter = readout(1.02, .5); this.ammeter.m.position.set(x, 1.16, BZ + .28);
    this.flow = Array.from({ length: 7 }, () => halo(x, 2.55, BZ, .7, "#ffcf7a"));
    // 2: a lamp at the end of the run
    this.lead = part(three, scene, new BoxGeometry(1, 1, 1), "#20252c"); const post = this.post = new Group(); scene.add(post);
    const pole = part(three, post, new CylinderGeometry(.07, .09, 3.6, 16), "#c3c9cd"); pole.position.y = 1.9; box(post, .7, .1, .5, 0, 3.72, 0, "#30363e"); box(post, 1.05, .62, .16, 0, 1.55, .16, "#24282f"); this.bulbM = new MeshBasicMaterial({ color: "#fff" }); const bulb = new Mesh(new CylinderGeometry(.2, .26, .3, 24), this.bulbM); bulb.position.y = 3.5; post.add(bulb);
    this.voltmeter = readout(.94, .5); this.glow = halo(0, 3.45, BZ, 4, "#ffc878"); this.lampLight = new PointLight("#ffbf73", 30, 16, 1.6); scene.add(this.lampLight);
    // 3: panels, 450 W each
    const face = document.createElement("canvas"); face.width = 128; face.height = 224; const g = face.getContext("2d"); g.fillStyle = "#c9d3e2"; g.fillRect(0, 0, 128, 224); for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) { g.fillStyle = "#132a63"; g.fillRect(5 + c * 20, 5 + r * 18, 18.5, 16.5); }
    this.panelMesh = new InstancedMesh(new BoxGeometry(1.12, .05, 1.95), new MeshStandardMaterial({ map: picture(face), roughness: .3, metalness: .3 }), MOST); this.legs = new InstancedMesh(new BoxGeometry(.07, 1, .07), new MeshStandardMaterial({ color: "#9aa1a7" }), MOST);
    // 4: battery modules, 5 kWh each
    const front = document.createElement("canvas"); front.width = 256; front.height = 96; const f = front.getContext("2d"); f.fillStyle = "#eef1f2"; f.fillRect(0, 0, 256, 96); f.fillStyle = "#c3c9cd"; f.fillRect(0, 88, 256, 8); f.fillStyle = "#24282f"; f.fillRect(20, 34, 60, 24); f.fillStyle = "#35d584"; for (let i = 0; i < 4; i++) f.fillRect(176 + i * 16, 40, 10, 12);
    this.moduleMesh = new InstancedMesh(new BoxGeometry(1.1, .32, .8), new MeshStandardMaterial({ map: picture(front), roughness: .55 }), SHELVES); this.racks = new InstancedMesh(new BoxGeometry(1.22, .1, .92), new MeshStandardMaterial({ color: "#24282f" }), SHELVES / STACK * 2);
    for (const m of [this.panelMesh, this.legs, this.moduleMesh, this.racks]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = true; scene.add(m); }
    for (const [i, x] of AT.entries()) { const l = new PointLight("#ffdcae", i === 1 ? 6 : 34, 17, 1.5); l.position.set(x + 2.5, 5.2, BZ + 4.5); scene.add(l); }
    this.shown = {}; this.apply();
  },
  /* Put the current numbers into the objects */
  apply() {
    if (!this.three) return;
    const n = this.now, { Matrix4, Quaternion, Euler, Vector3 } = this.three, m = new Matrix4(), q = new Quaternion(), one = new Vector3(1, 1, 1);
    const short = v => v >= 1000 ? Math.round(v).toLocaleString("en") : v >= 100 ? v.toFixed(1) : v.toFixed(2);
    const r = .05 + .3 * Math.min(1, Math.sqrt(n.amps / 1200)); this.wire.scale.set(r, 1, r); this.ammeter.say(short(n.amps), "A");
    const d = this.run(), x0 = AT[1] - 3.4, end = x0 + d + .6, thick = .05 + .26 * Math.min(1, Math.sqrt(n.area / 300)), left = Math.max(0, n.volts - n.drop), share = left / n.volts;
    this.lead.scale.set(end - x0, thick, thick); this.lead.position.set((end + x0) / 2, .14 + thick / 2, BZ); this.post.position.set(end, 0, BZ); this.voltmeter.m.position.set(end, 1.55, BZ + .25); this.voltmeter.say(short(left), "V");
    this.bright = Math.pow(share, 3.4); this.glow.position.x = this.lampLight.position.x = end; this.lampLight.position.set(end, 3.2, BZ + .8); this.bulbM.color.setRGB(.25 + 2.6 * this.bright, .12 + 1.9 * this.bright, .05 + 1.1 * this.bright);
    const p = Math.min(MOST, this.panels()), tilt = q.setFromEuler(new Euler(.3, 0, 0)).clone(), none = new Quaternion(), pos = new Vector3(), scl = new Vector3();
    for (let i = 0; i < p; i++) { const row = Math.floor(i / PER_ROW), inRow = Math.min(PER_ROW, p - row * PER_ROW), px = AT[2] + (i % PER_ROW - (inRow - 1) / 2) * 1.17, pz = BZ + 1 - row * 2.7; this.panelMesh.setMatrixAt(i, m.compose(pos.set(px, .95, pz), tilt, one)); this.legs.setMatrixAt(i, m.compose(pos.set(px, .62, pz - .7), none, scl.set(1, 1.05, 1))); }
    const b = Math.min(SHELVES, this.modules()), cols = Math.ceil(b / STACK);
    for (let i = 0; i < b; i++) { const c = Math.floor(i / STACK); this.moduleMesh.setMatrixAt(i, m.compose(pos.set(AT[3] + (c - (cols - 1) / 2) * 1.32, .48 + (i % STACK) * .34, BZ), none, one)); }
    for (let c = 0; c < cols; c++) { const x = AT[3] + (c - (cols - 1) / 2) * 1.32, high = Math.min(STACK, b - c * STACK); this.racks.setMatrixAt(c * 2, m.compose(pos.set(x, .26, BZ), none, one)); this.racks.setMatrixAt(c * 2 + 1, m.compose(pos.set(x, .37 + high * .34, BZ), none, one)); }
    this.panelMesh.count = this.legs.count = p; this.moduleMesh.count = b; this.racks.count = cols * 2;
    for (const i of [this.panelMesh, this.legs, this.moduleMesh, this.racks]) i.instanceMatrix.needsUpdate = true;
    this.three.castShadows();
  },
  tick(now, dt, still) {
    const [p, t] = this.view(), e = still ? 1 : Math.min(1, dt * 2.6); for (let i = 0; i < 3; i++) { this.p[i] += (p[i] - this.p[i]) * e; this.t[i] += (t[i] - this.t[i]) * e; }
    const speed = .06 + .5 * Math.min(1, Math.sqrt(this.now.amps / 400)); this.flow.forEach((s, i) => { const u = still ? (i + .5) / 7 : (now * speed + i / 7) % 1; s.position.x = AT[0] - 2.3 + u * 4.8; s.material.opacity = Math.sin(PI * u) * .5; });
    this.glow.material.opacity = Math.min(1, this.bright); this.lampLight.intensity = 34 * this.bright;
  }
};
