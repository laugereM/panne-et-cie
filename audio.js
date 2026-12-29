'use strict';
/* Panne & Cie — sons. Tout est synthétisé par Web Audio : aucun fichier à charger. */

const SFX = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  const VOL = 0.6;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  let ctx = null, bus = null, out = null, ana = null, noise = null, on = true, cur = null;

  function init() {
    if (ctx) return ctx;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; return null; }
    bus = ctx.createGain();
    ana = ctx.createAnalyser(); ana.fftSize = 2048;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.005; comp.release.value = 0.2;
    out = ctx.createGain(); out.gain.value = on ? VOL : 0;
    bus.connect(ana); ana.connect(comp); comp.connect(out); out.connect(ctx.destination);
    const n = ctx.sampleRate * 2;
    noise = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  /* Les navigateurs n'autorisent le son qu'après un geste de l'utilisateur. */
  function unlock() { if (init() && ctx.state === 'suspended' && !document.hidden) ctx.resume(); }
  function setOn(v) { on = !!v; if (out) out.gain.setTargetAtTime(on ? VOL : 0, ctx.currentTime, 0.03); }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
  const now = () => ctx.currentTime + 0.012;

  /* ───────── bruits brefs ───────── */
  function click(t, f, q, vol, dur) {
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.loop = true;
    bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp); bp.connect(g); g.connect(bus);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  }
  function tone(t, f, dur, vol, type, f2) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function swish(t, f, q, vol, dur, f2) {
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.loop = true;
    bp.type = 'bandpass'; bp.frequency.setValueAtTime(f, t); bp.Q.value = q;
    if (f2) bp.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05);
    g.gain.setValueAtTime(vol, t + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp); bp.connect(g); g.connect(bus);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.03);
  }
  /* étincelle qui part à la masse : claquement très bref et très aigu */
  function spark(t) { click(t, 5200, 0.8, 1.5, 0.022); click(t, 2300, 2.5, 1.1, 0.03); }
  function thump(t, vol) { tone(t, 150, 0.2, vol, 'sine', 55); click(t, 420, 1, vol * 0.8, 0.07); }
  function solenoid(t) { click(t, 1500, 2, 0.9, 0.05); tone(t, 180, 0.07, 0.35, 'square', 95); }
  function starter(t, dur, dying) {
    solenoid(t);
    const o = ctx.createOscillator(), lfo = ctx.createOscillator(), dep = ctx.createGain(), am = ctx.createGain();
    const bp = ctx.createBiquadFilter(), g = ctx.createGain(), nz = ctx.createBufferSource(), ng = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(dying ? 125 : 168, t);
    lfo.frequency.setValueAtTime(dying ? 8 : 13, t);
    if (dying) { o.frequency.exponentialRampToValueAtTime(40, t + dur); lfo.frequency.exponentialRampToValueAtTime(2.5, t + dur); }
    dep.gain.value = 0.45; am.gain.value = 0.55; lfo.connect(dep); dep.connect(am.gain);
    nz.buffer = noise; nz.loop = true; ng.gain.value = 0.22; nz.connect(ng); ng.connect(am);
    bp.type = 'bandpass'; bp.frequency.value = 850; bp.Q.value = 0.9;
    o.connect(am); am.connect(bp); bp.connect(g); g.connect(bus);
    const vol = dying ? 0.3 : 0.4;
    g.gain.setValueAtTime(0, t + 0.04); g.gain.linearRampToValueAtTime(vol, t + 0.09);
    if (!dying) g.gain.setValueAtTime(vol, t + dur - 0.06);
    g.gain.linearRampToValueAtTime(0, t + dur);
    [o, lfo, nz].forEach(n => { n.start(t); n.stop(t + dur + 0.05); });
  }

  const ONE = {
    start: d => starter(now(), d || 0.55),
    nostart: mode => {
      const t = now();
      if (mode === 'dim') starter(t, 0.75, true);
      else if (mode === 'bright') solenoid(t);
      else starter(t, 2.3);
    },
    tick: () => click(now(), 2600, 3, 0.3, 0.03),
    ratchet: () => { const t = now(); for (let i = 0; i < 7; i++) click(t + i * 0.05, 3400 - i * 40, 3, 0.9, 0.03); },
    beep: () => tone(now(), 1760, 0.09, 0.1, 'square'),
    hood: () => { const t = now(); tone(t, 130, 0.16, 0.35, 'sine', 55); click(t, 700, 1.5, 0.45, 0.05); },
    cash: () => { const t = now(); tone(t, 1319, 0.25, 0.13, 'triangle'); tone(t + 0.09, 1976, 0.45, 0.13, 'triangle'); },
    stars: n => {
      const t = now();
      [784, 988, 1175].slice(0, n).forEach((f, i) => { tone(t + i * 0.22, f, 0.6, 0.15, 'triangle'); tone(t + i * 0.22, f * 2, 0.4, 0.045, 'sine'); });
    },
    back: () => { const t = now(); tone(t, 392, 0.3, 0.13, 'triangle'); tone(t + 0.24, 311, 0.5, 0.13, 'triangle'); },
    cardan: () => {
      const t = now();
      for (let i = 0; i < 7; i++) { click(t + 0.1 + i * 0.15, 1100, 4, 1.8, 0.05); tone(t + 0.1 + i * 0.15, 240, 0.05, 0.22, 'square', 120); }
    },
    chain: () => { const t = now(); [0, 0.07, 0.17].forEach((d, i) => click(t + d, 2500 + i * 300, 6, 2 - i * 0.4, 0.07)); },
    /* support moteur : le moteur vient buter */
    clunk: () => { const t = now(); tone(t, 96, 0.26, 0.42, 'sine', 46); click(t, 300, 2, 0.95, 0.07); tone(t + 0.012, 430, 0.07, 0.08, 'triangle', 290); },
    /* jeu dans la direction : claquement sec, plus grave sur une colonne de moto */
    knock: o => {
      const t = now() + (o && o.delay || 0), k = o && o.low ? 0.62 : 1;
      click(t, 1750 * k, 5, 2.2, 0.035); tone(t, 540 * k, 0.05, 0.24, 'square', 300 * k);
      click(t + 0.07, 1500 * k, 5, 0.9, 0.03);
    },
    /* pneus qui ripent en braquant */
    scrub: () => { const t = now() + 0.05; swish(t, 950, 2.5, 0.55, 0.75, 700); tone(t + 0.05, 1320, 0.5, 0.035, 'sawtooth', 1040); },
    /* circuit de refroidissement qui bout */
    steam: () => {
      const t = now(); swish(t, 5600, 0.7, 0.3, 2.4, 4200);
      for (let i = 0; i < 9; i++) tone(t + 0.15 + i * 0.2 + Math.random() * 0.08, 150 + Math.random() * 130, 0.1, 0.09, 'sine', 80);
    },
    bump: o => {
      const t = now(), soft = o && o.soft;
      thump(t, soft ? 0.25 : 0.45);
      if (o && o.bounce && !soft) [0.42, 0.84, 1.26].forEach((d, i) => { thump(t + d, 0.4 - i * 0.1); tone(t + d - 0.2, 620, 0.18, 0.045, 'sawtooth', 380); });
    }
  };
  function play(name, arg) {
    if (!init() || ctx.state === 'closed' || document.hidden) return;
    if (ctx.state === 'suspended') ctx.resume();
    try { ONE[name](arg); } catch (e) { console.warn('Son « ' + name + ' » :', e); }
  }

  /* ───────── moteur ─────────
     Une boucle contient les explosions de quelques cycles moteur à 1 000 tr/min ;
     on la lit plus ou moins vite selon le régime. Un cylindre mort ou des ratés
     sont simplement des explosions absentes de la boucle. */
  /* Architectures particulières : fire = instants des explosions sur un cycle de deux tours,
     amp = force relative de chacune (le glouglou d'un V8), f0 / tau = hauteur et longueur de chaque explosion.
     Un rotatif ou un deux-temps donnent deux fois plus d'explosions par tour qu'un quatre-temps. */
  const even = n => Array.from({ length: n }, (_, i) => i / n);
  const ARCH = {
    flat4: { fire: [0, 0.2, 0.5, 0.7], f0: 92, tau: 0.017, grit: 0.4 },
    v8: { fire: even(8), amp: [1, 0.5, 0.55, 1, 0.5, 1, 1, 0.55], f0: 76, tau: 0.021, grit: 0.5 },
    rotary: { fire: even(4), f0: 150, tau: 0.007, grit: 0.75, vol: 1.45 },
    flat6: { fire: even(6), f0: 130, tau: 0.0095, grit: 0.5 },
    flat2: { fire: [0, 0.5], f0: 80, tau: 0.023, grit: 0.5 },
    i3: { fire: even(3), f0: 138, tau: 0.012, grit: 0.3 },
    v4: { fire: [0, 0.25, 0.625, 0.875], f0: 118, tau: 0.012, grit: 0.3 },
    t3: { fire: even(6), amp: [1, 0.75, 0.9, 0.8, 1, 0.7], f0: 185, tau: 0.0065, grit: 0.85, vol: 1.5 }
  };
  function spec(v) {
    if (ARCH[v.arch]) return { n: v.cyl, ...ARCH[v.arch] };
    const fire = v.fire || even(v.cyl), moto = v.type === 'moto', n = v.cyl;
    if (v.cyl >= 4) return { n, fire, f0: moto ? 125 : 110, tau: 0.011, grit: v.inj ? 0.22 : 0.4 };
    if (v.cyl === 2) return { n, fire, f0: moto ? 95 : 90, tau: 0.019, grit: v.inj ? 0.3 : 0.5 };
    return { n, fire, f0: 85, tau: 0.026, grit: 0.5 };
  }
  function engineBuf(sp, cycles, drop, dead, puff) {
    const sr = ctx.sampleRate, cyc = Math.round(sr * 0.12), N = cyc * cycles;
    const buf = ctx.createBuffer(1, N, sr), d = buf.getChannelData(0);
    const tau = sp.tau * sr, w = 2 * Math.PI * sp.f0 / sr, len = Math.min(N, Math.round(tau * 6));
    let seed = 11;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, puffs = [];
    for (let c = 0; c < cycles; c++) sp.fire.forEach((ph, k) => {
      const skip = rnd() < drop, a = (sp.amp ? sp.amp[k] : 1) * (1 - 0.14 * rnd());
      const p0 = Math.round((c + ph) * cyc);
      if (k % sp.n === dead) { if (puff) puffs.push(p0); return; }
      if (skip) return;
      let lp = 0;
      for (let n = 0; n < len; n++) {
        lp += 0.25 * (Math.random() * 2 - 1 - lp);
        const env = Math.exp(-n / tau) * Math.min(1, n / 24);
        d[(p0 + n) % N] += a * env * (Math.sin(w * n) + 0.45 * Math.sin(2.02 * w * n + 0.7) + 0.22 * Math.sin(3.1 * w * n) + 0.1 * Math.sin(4.3 * w * n) + sp.grit * lp);
      }
    });
    let m = 0;
    for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(d[i]));
    if (m > 0) for (let i = 0; i < N; i++) d[i] *= 0.9 / m;
    /* soupape qui ne ferme plus : à la place de l'explosion, un « pof » sourd */
    const tp = tau * 2.2, lenP = Math.min(N, Math.round(tp * 5)), gp = m > 0 ? 0.5 / m : 0.3;
    puffs.forEach(p0 => {
      let q = 0;
      for (let n = 0; n < lenP; n++) {
        q += 0.07 * (Math.random() * 2 - 1 - q);
        d[(p0 + n) % N] += gp * Math.exp(-n / tp) * Math.min(1, n / 50) * (q * 6 + 0.9 * Math.sin(0.5 * w * n));
      }
    });
    return buf;
  }
  function curve(k) {
    const n = 1024, c = new Float32Array(n), t = Math.tanh(k);
    for (let i = 0; i < n; i++) c[i] = Math.tanh(k * (i / (n - 1) * 2 - 1)) / t;
    return c;
  }
  const STUB = { update() { }, stop() { } };

  /* o : delay, dead (cylindre qui ne pousse plus), puff (ce cylindre souffle : soupape), leak (échappement),
         hiss (durite de turbo), muffled (catalyseur), squeal (plaquettes), judder (disques), hum (roulement),
         snap (fils de bougie), whistle (prise d'air), belt (courroie), drag (étrier grippé), shimmy (roue déséquilibrée) */
  function engine(v, o) {
    o = o || {};
    if (!init()) return STUB;
    if (cur) cur.stop();
    const t0 = ctx.currentTime + 0.02 + (o.delay || 0), sp = spec(v), moto = v.type === 'moto';
    const dead = o.dead == null ? -1 : o.dead % sp.n;
    const live = [];
    const gain = (val, dest) => { const g = ctx.createGain(); g.gain.value = val; g.connect(dest); return g; };
    const filt = (type, f, q, dest) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(dest); return b; };
    const loop = (buf, dest, rate) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.connect(dest); s.start(t0); live.push(s); return s; };
    const osc = (type, f, dest) => { const s = ctx.createOscillator(); s.type = type; s.frequency.value = f; s.connect(dest); s.start(t0); live.push(s); return s; };
    const nz = dest => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(dest); s.start(t0, Math.random()); live.push(s); return s; };

    const eg = ctx.createGain();
    eg.gain.setValueAtTime(0, ctx.currentTime); eg.gain.setValueAtTime(0, t0); eg.gain.linearRampToValueAtTime(1, t0 + 0.3);
    eg.connect(bus);

    /* explosions → saturation → filtre d'échappement */
    const eGain = gain(0.2, eg), lp = filt('lowpass', 500, 0.8, eGain);
    const sh = ctx.createWaveShaper(); sh.curve = curve(o.leak ? 8 : 1.8); sh.connect(lp);
    const pre = gain(o.leak ? 0.9 : 0.6, sh), gC = gain(1, pre), gR = gain(0, pre);
    const idle = v.rpmMax * 0.14 / 1000, np = sp.fire.length, cylK = np === 1 ? 1.6 : np === 2 ? 1.15 : np === 3 ? 1.05 : (sp.vol || 1) * (np >= 8 ? 0.85 : np >= 6 ? 0.92 : 1);   /* moins d'explosions : on compense */
    const clean = loop(engineBuf(sp, 4, 0, dead, o.puff), gC, idle), rough = loop(engineBuf(sp, 16, 0.4, dead, o.puff), gR, idle);
    /* souffle d'admission, vent et roulement des pneus */
    const inG = gain(0, eg); nz(filt('bandpass', moto ? 700 : 520, 0.8, inG));
    const windG = gain(0, eg); nz(filt('lowpass', 420, 0.5, windG));
    /* turbo : léger sifflement de turbine, ou fuite d'air si la durite est fendue */
    let whG, whO, hissG;
    if (v.turbo && !o.hiss) { whG = gain(0, eg); whO = osc('sine', 3000, whG); }
    if (o.hiss) { hissG = gain(0, eg); nz(filt('bandpass', 3600, 1.6, hissG)); }
    /* roulement de roue : suit la vitesse, pas le régime */
    let humG, hum1, hum2;
    if (o.hum) { humG = gain(0, eg); const f = filt('lowpass', 650, 0.7, humG); hum1 = osc('sawtooth', 80, f); hum2 = osc('sawtooth', 121, f); }
    /* freins : couinement du témoin d'usure, broutement d'un disque voilé */
    let sqG;
    if (o.squeal) { sqG = gain(0, eg); const f = filt('bandpass', 2950, 6, sqG); osc('sawtooth', 2900, f); osc('square', 2936, f); }
    let jG, jD, jL;
    if (o.judder) { jG = gain(0, eg); nz(filt('bandpass', 240, 0.6, jG)); jD = ctx.createGain(); jD.gain.value = 0; jD.connect(jG.gain); jL = osc('sine', 8, jD); }

    /* prise d'air : sifflement d'aspiration, fort gaz fermés, couvert dès qu'on ouvre */
    let wsG;
    if (o.whistle) { wsG = gain(0, eg); nz(filt('bandpass', 5300, 16, wsG)); osc('sine', 5300, gain(0.012, wsG)); }
    /* courroie qui patine : couinement chevrotant au démarrage, puis à chaque remise des gaz */
    let beG, beO, beE = 0, beT = 0, gasWas = false;
    if (o.belt) {
      const f = filt('bandpass', 2350, 4, eg), boot = gain(0, f);
      beG = gain(0, f);
      beO = osc('sawtooth', 2250, boot); beO.connect(beG);
      osc('sine', 31, gain(90, beO.frequency));
      boot.gain.setValueAtTime(0.085, t0); boot.gain.setTargetAtTime(0, t0 + 0.5, 0.9);
    }
    /* étrier grippé : la plaquette lèche le disque, frottement cadencé par la roue */
    let drG, drD, drL;
    if (o.drag) { drG = gain(0, eg); nz(filt('bandpass', 1900, 1.6, drG)); drD = gain(0, drG.gain); drL = osc('sine', 4, drD); }
    /* roue déséquilibrée : tremblement sourd et vibrations de tableau de bord, à partir d'une certaine vitesse */
    let shG, shD, shL;
    if (o.shimmy) { shG = gain(0, eg); nz(filt('bandpass', 150, 0.8, shG)); nz(filt('bandpass', 1150, 4, gain(0.3, shG))); shD = gain(0, shG.gain); shL = osc('sine', 12, shD); }
    let snapT = 0;

    let stopped = false;
    const set = (p, val, tc) => p.setTargetAtTime(val, ctx.currentTime, tc || 0.04);
    const api = {
      /* p : rpm, thr (le moteur pousse : vrai, faux, ou une fraction s'il hésite), gas (la commande de gaz, si elle
             diffère de thr : au rupteur, par exemple), rough (0 à 1, ratés), speed (km/h), brake,
             glide (inertie du régime), free (à vide, au point mort) */
      update(p) {
        if (stopped) return;
        const gas = p.gas == null ? !!p.thr : !!p.gas, thr = p.thr === true ? 1 : clamp(+p.thr || 0, 0, 1), tn = ctx.currentTime;
        const x = clamp(p.rpm / v.rpmMax, 0.05, 1.1), rate = Math.max(0.2, p.rpm / 1000);
        const r = clamp(p.rough || 0, 0, 1), sv = p.speed || 0, load = p.free ? 0.55 : 1;
        set(clean.playbackRate, rate, p.glide); set(rough.playbackRate, rate, p.glide);
        set(gC.gain, 1 - 0.85 * r); set(gR.gain, r);
        let cut = 240 + 2200 * x + thr * (350 + 1500 * x);
        if (moto) cut *= 1.25;
        if (o.leak) cut *= 1.6;
        if (o.muffled && x > 0.45) cut *= Math.max(0.25, 1 - 1.6 * (x - 0.45));
        set(lp.frequency, cut, 0.06);
        set(eGain.gain, (0.2 + 0.14 * x + 0.34 * thr * load) * (o.leak ? 0.55 : 1) * (moto ? 1.1 : 1) * cylK, 0.07);
        set(inG.gain, thr * (0.02 + 0.07 * x), 0.08);
        set(windG.gain, 0.6 * Math.pow(clamp(sv / 160, 0, 1.2), 2), 0.2);
        const boost = p.free ? 0 : thr * clamp((x - 0.25) / 0.25, 0, 1);
        if (whG) { set(whO.frequency, 2600 + 4200 * x, 0.15); set(whG.gain, 0.01 * boost, 0.25); }
        if (hissG) set(hissG.gain, 0.4 * boost, 0.08);
        if (humG) { const f = 62 + sv * 1.35; set(hum1.frequency, f, 0.1); set(hum2.frequency, f * 1.503, 0.1); set(humG.gain, 0.14 * clamp((sv - 30) / 70, 0, 1), 0.2); }
        if (wsG) set(wsG.gain, gas ? 0.06 : 0.45, 0.12);
        if (beG) {
          if (gas && !gasWas) beE = 1;
          beE *= Math.exp(-Math.min(0.25, tn - beT) / 0.4); beT = tn;
          set(beO.frequency, 2050 + 900 * x, 0.12); set(beG.gain, 0.16 * beE, 0.03);
        }
        gasWas = gas;
        if (o.snap && gas && !p.free && x > 0.45 && tn >= snapT) { spark(tn + 0.012); snapT = tn + 0.06 + Math.random() * 0.24; }
        if (drG) { const a = sv > 3 ? 0.16 * clamp(sv / 35, 0.25, 1) : 0; set(drG.gain, a, 0.12); set(drD.gain, a * 0.85, 0.12); set(drL.frequency, Math.max(1.5, sv / 3.6 / 1.95), 0.1); }
        if (shG) { const a = 3 * clamp((sv / (v.vmax || 160) - 0.42) / 0.12, 0, 1); set(shG.gain, a, 0.15); set(shD.gain, a, 0.15); set(shL.frequency, Math.max(4, sv / 3.6 / 1.95), 0.1); }
        const braking = p.brake && sv > 4;
        if (sqG) set(sqG.gain, braking ? 0.045 * clamp(sv / 30, 0.4, 1) : 0, braking ? 0.03 : 0.06);
        if (jG) { const a = braking && sv > 12 ? 1 : 0; set(jG.gain, a, 0.05); set(jD.gain, a, 0.05); set(jL.frequency, Math.max(3, sv / 3.6 / 1.95), 0.1); }
      },
      stop() {
        if (stopped) return;
        stopped = true; if (cur === api) cur = null;
        const t = ctx.currentTime;
        eg.gain.cancelScheduledValues(t); eg.gain.setTargetAtTime(0, t, 0.05);
        live.forEach(s => { try { s.stop(t + 0.4); } catch (e) { } });
        setTimeout(() => { try { eg.disconnect(); } catch (e) { } }, 700);
      }
    };
    cur = api;
    return api;
  }

  /* Niveau sonore instantané avant le réglage de volume, global ou dans une bande
     de fréquences (sert à contrôler les sons sans avoir à les écouter). */
  function level(lo, hi) {
    if (!ana) return 0;
    let s = 0;
    if (lo == null) {
      const a = new Float32Array(ana.fftSize); ana.getFloatTimeDomainData(a);
      for (let i = 0; i < a.length; i++) s += a[i] * a[i];
      return Math.sqrt(s / a.length);
    }
    const f = new Float32Array(ana.frequencyBinCount), bw = ctx.sampleRate / ana.fftSize; ana.getFloatFrequencyData(f);
    for (let i = Math.floor(lo / bw); i <= Math.min(f.length - 1, Math.ceil(hi / bw)); i++) s += Math.pow(10, f[i] / 10);
    return Math.sqrt(s);
  }

  return { unlock, setOn, play, engine, level };
})();
