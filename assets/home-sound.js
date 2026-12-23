// The sound of the night, made in the browser. There are no audio files, and nothing plays until the visitor asks.
export function createSound() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), now = () => ctx.currentTime;
  const master = ctx.createGain(); master.gain.value = 0;
  const limit = ctx.createDynamicsCompressor(); master.connect(limit).connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const gain = (v = 0, to = master) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const osc = (type, f, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o; };
  const filter = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const hiss = to => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(); return s; };

  // street supply: transformer hum and its harmonics
  const grid = gain(); const gridTone = filter("lowpass", 420, .7, grid); osc("sawtooth", 50, gain(.5, gridTone)); osc("sine", 100, gain(.9, gridTone)); osc("sine", 200, gain(.35, gridTone));
  // crickets: high tones chopped into chirps
  const crickets = gain();
  for (const [f, rate, gate, level] of [[4350, 31, 1.7, .5], [4720, 27, 1.15, .4], [3980, 35, .83, .3]]) {
    const out = gain(0, gain(level, crickets)), chop = gain(0, out); osc("sine", f, chop); osc("square", rate, gain(.5, chop.gain)); osc("sine", gate, gain(.6, out.gain));
  }
  // generator: a low engine beat with some rattle
  const gen = gain(), beat = gain(.6, filter("lowpass", 260, 1, gen)); osc("sawtooth", 37.5, beat); osc("square", 75, gain(.35, beat)); osc("sine", 12.5, gain(.35, beat.gain)); hiss(filter("bandpass", 520, 1.2, gain(.35, gen)));
  // rain
  const rain = gain(); hiss(filter("highpass", 900, .4, filter("lowpass", 6800, .4, rain)));

  const ease = (g, v, t = .8) => g.gain.setTargetAtTime(v, now(), t);
  const near = (p, at, width) => Math.max(0, 1 - Math.abs(p - at) / width);
  let on = false, here = true, place = 0, cut = false, bird = 0;
  const burst = (type, f, level, length, attack = .005) => { if (!on || !here) return; const g = gain(0), s = ctx.createBufferSource(); s.buffer = noise; s.connect(filter(type, f, .8, g)); g.gain.setValueAtTime(0, now()); g.gain.linearRampToValueAtTime(level, now() + attack); g.gain.exponentialRampToValueAtTime(.0008, now() + length); s.start(0, Math.random() * 2); s.stop(now() + length); };
  const chirp = () => { bird = setTimeout(chirp, 500 + Math.random() * 1500); if (!on || !here || place < 4.55) return; const g = gain(0), o = osc("sine", 2600, g), t = now(), n = 2 + Math.floor(Math.random() * 3), base = 2300 + Math.random() * 1300; for (let i = 0; i < n; i++) { const a = t + i * .13; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.05, a + .02); g.gain.linearRampToValueAtTime(0, a + .1); o.frequency.setValueAtTime(base, a); o.frequency.linearRampToValueAtTime(base * 1.35, a + .09); } o.stop(t + n * .13 + .1); };
  const level = () => ease(master, on && here ? .8 : 0, .25);
  return {
    toggle() { on = !on; ctx.resume(); level(); if (on && !bird) chirp(); return on; },
    present(v) { if (v !== here) { here = v; level(); } },
    update(p, off) {
      if (off !== cut) { cut = off; burst("lowpass", 900, .9, .12); burst("lowpass", 140, .8, .3); }
      place = p; const dark = off ? 1 : 0, storm = near(p, 4, .55), day = p > 4.5 ? 1 : 0;
      ease(grid, dark ? 0 : .05, dark ? .05 : .2); ease(crickets, (dark ? .05 : .012) * (1 - storm) * (1 - day)); ease(gen, near(p, 3, .75) * .2 + storm * .03); ease(rain, storm * .2);
    },
    thunder() { setTimeout(() => { burst("lowpass", 190, 1.5, 3.6, .05); burst("lowpass", 700, .5, 1.1, .02); }, 260); },
    get level() { return master.gain.value; }, context: ctx, output: limit
  };
}
