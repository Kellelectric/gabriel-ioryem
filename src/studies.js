// Camera positions and extra objects for the pictures on the study pages.
// They use the same street as the homepage. Rendered to assets/studies/, see README.
import { createNight } from "./night.js";

const PI = Math.PI;
const lamp = (scene, { PointLight }, x, y, z, i, d, color = "#ffc98a") => { const l = new PointLight(color, i, d, 1.6); l.position.set(x, y, z); scene.add(l); };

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
  k.add("cyl", x + 1.55 * s, y, z, .3 * s, 1.1 * s, .3 * s, steel, PI / 2, PI / 2); k.add("cyl", x + 1.62 * s, y, z, .72 * s, .3 * s, .72 * s, "#e0a21c", PI / 2, PI / 2);
  k.add("cyl", x + 2.75 * s, y, z, 1.35 * s, .8 * s, 1.35 * s, "#7c868f", PI / 2, PI / 2); k.add("cyl", x + 2.75 * s, y + 1.5 * s, z, .5 * s, 2 * s, .5 * s, "#7c868f"); k.add("cyl", x + 2.75 * s, y + 1 * s, z, .8 * s, .12 * s, .8 * s, "#9aa3ab");
  k.box(x - .5 * s, .55 * s, z + .5 * s, .3 * s, .5 * s, .3 * s, blue); k.box(x + .6 * s, .55 * s, z + .5 * s, .3 * s, .5 * s, .3 * s, blue); k.box(x + 2.75 * s, .62 * s, z, .7 * s, .6 * s, .9 * s, "#6b747c");
}

export const SHOTS = {
  "residential-electrical-installation": { chapter: .15, p: [15, 3.4, 23], t: [.4, 4.2, 0], f: 40, s: [.17, .02] },
  "hybrid-solar-battery-storage": { chapter: 5, p: [6.5, 13.4, 9.5], t: [-2.6, 8, -3.4], f: 44, s: [.16, .02] },
  "commercial-electrical-upgrade": { chapter: .1, at: [172, 0, -4], p: [193, 3.4, 37], t: [172, 9.6, -4], f: 46, s: [.17, 0],
    build(k) {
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
      lamp(scene, three, X + 1, 6, Z + 2.5, 95, 26, "#ffdcae"); lamp(scene, three, X - 7, 5.6, Z - 3, 55, 18, "#ffcf95"); lamp(scene, three, X + 5, 4.4, Z - 5.2, 34, 12, "#ffe2bd");
    } },
  "cctv-access-control": { chapter: 2, p: [7.3, 2.75, 15.2], t: [4.5, 2.75, 11.4], f: 40, s: [.13, .02],
    build(k, scene, three) {
      cctv(k, 4.7, 2.9, 12, .75); cctv(k, -4.3, 2.9, 12, -.6); cctv(k, 13.4, 2.4, 11.9, .9); cctv(k, 7.2, 6.2, 4.9, .6);
      k.box(4.7, 1.5, 12.33, .3, .5, .06, "#11151b"); k.box(4.7, 1.62, 12.37, .2, .16, .02, "#8fd0ff"); k.box(4.7, 1.38, 12.37, .1, .1, .02, "#ffc878");
      lamp(scene, three, 6.6, 3.6, 14.6, 9, 9, "#ffd9a6");
    } },
  "electrical-fault-power-quality": { chapter: 2, at: [X, 0, Z], p: [X + 1.5, 2.1, Z + .1], t: [X + .1, 1.86, Z - 2.85], f: 40, s: [.17, 0],
    build(k, scene, three) {
      room(k, 9, 3.4, 6, "#d8d0c1", "#8d7b68"); const z = Z - 2.8, y = 1.86;
      k.box(X, y, z, 1.7, 2.1, .1, "#eef0f0"); for (const o of [-.87, .87]) k.box(X + o, y, z + .09, .06, 2.16, .26, "#dfe3e4"); for (const o of [-1.07, 1.07]) k.box(X, y + o, z + .09, 1.8, .06, .26, "#dfe3e4");
      k.box(X - 1.62, y, z + .42, 1.6, 2.1, .04, "#e6e9e9", .42);
      const c = Math.cos(.42), n = Math.sin(.42), door = (a, h, w, t, col, o = .045) => k.box(X - 1.62 + a * c + o * n, y + h, z + .42 - a * n + o * c, w, t, .012, col, .42);
      door(0, .2, .95, 1.15, "#fdfcf6", .028); door(0, .68, .8, .06, "#3b5195"); for (let i = 0; i < 9; i++) { door(-.36, .54 - i * .1, .08, .035, "#20262d"); door(.08, .54 - i * .1, [.6, .5, .66, .44, .58, .4, .62, .52, .46][i], .022, "#a4abb5"); }
      for (let r = 0; r < 3; r++) { const ry = y + .52 - r * .6; k.box(X, ry, z + .08, 1.5, .05, .04, "#a9b0b7");
        for (let i = 0; i < 9; i++) { const x = X - .64 + i * .16, main = r === 0 && i < 2, trip = r === 1 && i === 5; k.box(x, ry, z + .14, .148, .36, .14, main ? "#d5dade" : "#fbfbf8"); k.box(x, ry + (trip ? -.05 : .04), z + .235, .06, .09, .07, trip ? "#e2321c" : main ? "#b3261a" : "#20262d", 0, trip ? .5 : -.5); k.box(x, ry + .12, z + .213, .09, .03, .005, trip ? "#e2321c" : "#3b8f57");
          if (!main) { k.box(x, ry - .24, z + .11, .025, .16, .025, ["#8c2a20", "#d8a11d", "#23508f"][i % 3]); k.box(x - .03, ry - .27, z + .1, .02, .2, .02, "#1d2127"); } }
        k.box(X, ry - .345, z + .1, 1.46, .03, .05, "#c98a4e"); }
      k.box(X, y - .93, z + .1, 1.2, .07, .06, "#c98a4e"); for (let i = 0; i < 9; i++) k.box(X - .5 + i * .125, y - .86, z + .12, .03, .16, .03, "#3f9a4c");
      k.box(X, 3.15, z + .06, .3, .7, .12, "#e6e2d8"); 
      lamp(scene, three, X + .9, 2.9, Z - .9, 5.5, 7, "#ffd9ab"); lamp(scene, three, X - .3, 1.6, Z - 1.7, .8, 3, "#cfe2ff");
    } },
  "smart-building-automation": { chapter: 1.86, p: [-13.5, 5.2, 20.5], t: [-1.4, 4.6, 1], f: 44, s: [.16, .02] },
  "generator-automatic-transfer": { chapter: 3, p: [13.3, 3.1, 6.2], t: [9.3, 1.75, -1.6], f: 46, s: [.15, .02] },
  "earthing-surge-protection": { chapter: 4, p: [-17, 2.8, 22.5], t: [-5.4, 7.6, 2], f: 48, s: [.16, 0] },
  "ev-charging-infrastructure": { chapter: 2, p: [-9.3, 2.05, 7.4], t: [-11.1, 1.35, -.4], f: 42, s: [.16, .02],
    build(k, scene, three) {
      k.box(-12.78, 1.75, 2, .22, .95, .6, "#f4f6f7"); k.box(-12.66, 1.95, 2, .03, .3, .4, "#11151b"); k.box(-12.64, 1.68, 2, .02, .05, .36, "#5dffa9");
      let a = [-12.6, 1.45, 2]; for (let i = 1; i <= 16; i++) { const t = i / 16, b = [-12.6 + 1.42 * t, 1.45 - .5 * t - Math.sin(PI * t) * .72, 2 - .75 * t], m = a.map((v, j) => (v + b[j]) / 2), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); k.box(m[0], m[1], m[2], .07, .07, l + .05, "#1c2128", Math.atan2(b[0] - a[0], b[2] - a[2]), -Math.asin((b[1] - a[1]) / l)); a = b; }
      k.box(-11.2, .95, 1.22, .14, .16, .16, "#1c2128"); for (const o of [-.62, .62]) k.box(-10.3 + o, .86, 1.76, .34, .14, .04, "#fff3d8");
      lamp(scene, three, -8.8, 3, 3.6, 12, 9, "#ffd9ab");
    } }
};

export function drawStudy(canvas, name, w, h, dpr = 1) {
  const { chapter, ...shot } = SHOTS[name], night = createNight(canvas, { still: true, shot });
  night.resize(w, h, dpr); night.setChapter(chapter); for (let i = 0; i < 3; i++) night.render(10 + i * .05);
}
