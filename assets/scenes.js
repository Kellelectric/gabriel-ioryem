// The calculators' bench in 3D. It uses the street in assets/night.js with a camera position, extra objects (build), moving parts
// (setup and tick) and how far a visitor may turn (turn: left, right, down, up).

const PI = Math.PI;
const lamp = (scene, { PointLight }, x, y, z, i, d, color = "#ffc98a") => { const l = new PointLight(color, i, d, 1.6); l.position.set(x, y, z); scene.add(l); };
const part = (three, parent, geometry, color, basic) => { const m = new three.Mesh(geometry, basic ? new three.MeshBasicMaterial({ color }) : new three.MeshStandardMaterial({ color, roughness: .6 })); m.castShadow = !basic; parent.add(m); return m; };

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
