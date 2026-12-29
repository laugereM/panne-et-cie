(() => {
  'use strict';

  /* ───────── utilitaires ───────── */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), modal = $('#modal'), sheet = $('#sheet');
  const KEY = 'panne-cie-v1';
  const PAR = [0, 10, 10, 16];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const eur = n => Math.round(n).toLocaleString('fr-FR') + ' €';
  const nf = (n, d = 1) => n.toFixed(d).replace('.', ',');
  const th = n => Math.round(n).toLocaleString('fr-FR');
  const hash = (s, k) => { const x = Math.sin(s * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const val = (x, v) => typeof x === 'function' ? x(v) : Array.isArray(x) ? x[v.type === 'auto' ? 0 : 1] : x;
  const V = j => VEHICLES.find(v => v.id === j.v);
  const P = id => PARTS.find(p => p.id === id);
  const pname = (p, v) => val(p.name, v);
  const pprice = (p, v) => val(p.price, v);
  const pact = (p, v) => val(p.act || 'Remplacer', v);
  const partsFor = v => PARTS.filter(p => !p.only || p.only(v));
  const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    run: '<circle cx="8" cy="8" r="4.5"/><path d="M11.2 11.2 20.5 20.5M16 16l2.6-2.6M19 19l2-2"/>',
    road: '<path d="M8 3 4 21M16 3l4 18M12 5v3M12 11v3M12 17v3"/>',
    dyno: '<path d="M3 18a9 9 0 1 1 18 0"/><path d="M12 18l4-7"/>',
    multi: '<rect x="6" y="2" width="12" height="20" rx="2"/><rect x="8.5" y="5" width="7" height="4"/><circle cx="12" cy="15" r="2.5"/>',
    obd: '<path d="M4 8h16l-2 9H6z"/><path d="M8.5 12.5h.01M12 12.5h.01M15.5 12.5h.01M9 4v4M15 4v4"/>',
    mano: '<circle cx="12" cy="10" r="7"/><path d="M12 10l3-3M12 17v5"/>',
    compr: '<circle cx="11" cy="9" r="6"/><path d="M11 9 9 6M11 15v3q0 3 4 3h5"/>'
  };

  /* ───────── état & sauvegarde ───────── */
  const fresh = () => ({ money: 0, stars: 0, jobs: 0, n: 41, tools: { obd: false, mano: false, compr: false }, waiting: [], cur: null, intro: false, sound: true, book: {}, recent: [], folk: [] });
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.tools && Array.isArray(s.waiting)) return s; } catch (e) { } return null; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  let S = load() || fresh();
  if (S.sound === undefined) S.sound = true;
  S.book = S.book || {}; S.recent = S.recent || []; S.folk = S.folk || [];
  SFX.setOn(S.sound);
  const ui = { sys: null, open: false, anim: null };
  const INSIDE = ['allumage', 'alim', 'moteur', 'elec', 'refroid'];
  const sysName = id => SYSTEMS.find(s => s[0] === id)[1];
  const soundLabel = () => `Son : ${S.sound ? 'oui' : 'non'}`;

  const rankIdx = () => { let r = 0; RANKS.forEach((x, i) => { if (S.stars >= x[1]) r = i; }); return r; };
  const maxTier = () => Math.min(3, rankIdx() + 1);
  const owns = t => !TOOLS[t].price || S.tools[t];

  /* ───────── génération des dossiers ───────── */
  function genJob(tier, avoid) {
    /* on évite de resservir une panne ou un client vus tout récemment */
    const novel = a => { const f = a.filter(p => !S.recent.includes(p.id)); return f.length ? f : a; };
    for (let k = 0; k < 200; k++) {
      /* les raretés passent environ une fois sur cinq */
      const pool = VEHICLES.filter(x => !avoid.includes(x.id)), tot = pool.reduce((a, x) => a + (x.rare ? 0.3 : 1), 0);
      let roll = Math.random() * tot; const v = pool.find(x => (roll -= x.rare ? 0.3 : 1) < 0) || pool[0];
      const parts = partsFor(v), can = p => !p.needs || S.tools[p.needs];
      let faults;
      if (tier === 1) faults = [pick(novel(parts.filter(p => p.lvl === 1))).id];
      else {
        const hidden = parts.filter(p => p.lvl === 2 && can(p));
        if (!hidden.length) continue;
        const f1 = pick(novel(hidden));
        faults = [f1.id];
        if (tier === 3) {
          const rest = parts.filter(p => p.sys !== f1.sys && can(p));
          if (!rest.length) continue;
          faults.push(pick(novel(rest)).id);
        }
      }
      const story = CASES.build({
        v, faults: faults.map(P), easy: S.jobs + S.waiting.length < 3, book: S.book,
        avoid: [...S.waiting.map(j => j.client), ...(S.cur ? [S.cur.client] : []), ...S.folk]
      });
      const watchable = parts.filter(p => p.insp && typeof p.insp === 'object' && p.insp.watch || p.id === 'bougies' || p.id === 'huile').filter(p => !faults.includes(p.id) && !story.pre.includes(p.id));
      const watch = [];
      for (let i = 0; i < (tier === 1 ? 1 : 2) && watchable.length; i++) watch.push(watchable.splice(Math.floor(Math.random() * watchable.length), 1)[0].id);
      const age = 2026 - v.year;
      S.recent = [...faults, ...S.recent].slice(0, 6);
      S.folk = [story.client, ...S.folk].slice(0, 10);
      return {
        n: S.n++, tier, v: v.id, client: story.client, who: story.who, km: Math.round((age * (v.type === 'auto' ? 9000 : 3500) * (0.6 + Math.random() * 0.8) + 4000) / 100) * 100,
        complaint: story.complaint, cause: story.cause, pre: story.pre, faults, fixed: [], watch, done: [], seen: {}, log: [], actions: 0, warm: false, comeback: false,
        coilCyl: 1 + Math.floor(Math.random() * v.cyl), seed: Math.floor(Math.random() * 1000) + 1
      };
    }
    return genJob(1, []);
  }
  function fillWaiting() {
    const mt = maxTier();
    while (S.waiting.length < 3) {
      const need = !S.waiting.some(j => j.tier === mt);
      const t = need ? mt : Math.max(1, mt - (Math.random() < 0.6 ? 1 : 0));
      S.waiting.push(genJob(t, S.waiting.map(j => j.v)));
    }
  }

  /* ───────── simulation ───────── */
  const act = j => j.faults.filter(f => !j.fixed.includes(f));
  function sim(j) {
    const v = V(j), A = act(j), h = id => A.includes(id), did = id => j.done.some(d => d.id === id);
    const start = h('batterie') ? 'dim' : h('demarreur') ? 'bright' : (h('bobine') && v.cyl === 1) ? 'nospark' : 'ok';
    const vRest = h('batterie') ? 11.3 : (h('charge') && !did('batterie')) ? 12.0 : 12.6;
    const vCrank = h('batterie') ? 6.8 : h('demarreur') ? vRest - 0.1 : vRest - 2.0;
    const vRun = start !== 'ok' ? null : h('charge') ? vRest - 0.1 : 14.2;
    const comp = [...Array(v.cyl)].map((_, i) => 12 + (hash(j.seed, i) - 0.5) * 0.6);
    if (h('soupape')) comp[v.cyl > 1 ? j.coilCyl - 1 : 0] = 3.8;
    if (h('joint_culasse')) { const k = Math.min(j.coilCyl - 1, Math.max(0, v.cyl - 2)); comp[k] = 6.4; if (v.cyl > 1) comp[k + 1] = 7.1; }
    const ref = v.inj ? 3.0 : 0.30;
    const fIdle = ref * (h('pompe_essence') ? 0.58 : h('filtre_essence') ? 0.96 : 1);
    const fLoad = ref * (h('pompe_essence') ? 0.45 : h('filtre_essence') ? 0.5 : 0.97);
    const codes = [];
    A.forEach(id => {
      if ((id === 'bobine' || id === 'soupape') && v.cyl > 1 && !codes.includes('P030' + j.coilCyl)) codes.push('P030' + j.coilCyl);
      (P(id).obd || []).forEach(c => { if (!codes.includes(c)) codes.push(c); });
    });
    const lame = h('bobine') || h('soupape');   /* un cylindre ne pousse plus */
    return { start, vRest, vCrank, vRun, comp, fIdle, fLoad, codes, h, lame, dead: lame && v.cyl > 1 ? j.coilCyl - 1 : null };
  }
  function refTq(v) {
    const f = v.turbo
      ? x => x < 0.32 ? 0.55 + (x - 0.2) / 0.12 * 0.45 : x < 0.7 ? 1 : 1 - (x - 0.7)
      : x => 1 - 1.5 * (x - 0.62) ** 2;
    let m = 0, tm = 0;
    for (let x = 0.2; x <= 1.0001; x += 0.01) { m = Math.max(m, f(x) * x * v.rpmMax / 7023); tm = Math.max(tm, f(x)); }
    const K = v.power / m;
    const fn = x => f(x) * K;
    fn.peak = tm * K;
    return fn;
  }
  function measTq(j) {
    const v = V(j), ref = refTq(v), parts = act(j).map(P);
    const clip = parts.find(p => p.clip);
    return x => {
      let t = ref(x);
      parts.forEach(p => { if (p.tq) t *= p.tq(x, v); });
      if (clip) t = Math.min(t, clip.clip * ref.peak);
      return t;
    };
  }
  const jitAmp = (j, x) => Math.max(0, ...act(j).map(P).map(p => p.jit ? p.jit(x) : 0));
  const afrAt = (j, x) => 13 + act(j).map(P).reduce((s, p) => s + (p.afr ? p.afr(x) : 0), 0);

  /* ───────── dessins des véhicules ───────── */
  const vehInner = VEHART.inner;
  const vehSVG = v => `<svg class="vsvg" viewBox="0 0 400 180" aria-hidden="true">${vehInner(v)}</svg>`;

  /* Le véhicule sur le pont : chaque zone cliquable mène aux pièces d'un système.
     Capot (auto) ou réservoir (moto) s'ouvrent sur une vue rapprochée du moteur. */
  function baySVG(j, v, sysIds, anim) {
    const auto = v.type === 'auto', K = 1.15, TX = 20, TY = 88, parts = partsFor(v);
    const bx = x => +(x * K + TX).toFixed(1), by = y => +(y * K + TY).toFixed(1);
    const has = id => sysIds.includes(id);
    const all = id => parts.filter(p => p.sys === id).every(p => j.seen[p.id] || j.done.some(d => d.id === p.id));
    const tf = `transform="translate(${TX} ${TY}) scale(${K})"`;
    const chk = (x, y) => `<g class="chk"><circle cx="${x}" cy="${y}" r="6.5"/><path d="M${x - 3.2},${y + 0.2} l2.3,2.4 l4,-4.8"/></g>`;
    const circ = (x, y, r) => `<circle class="hit" cx="${bx(x)}" cy="${by(y)}" r="${(r * K).toFixed(1)}"/>`;
    const rect = (x, y, w, h) => `<rect class="hit" x="${bx(x)}" y="${by(y)}" width="${(w * K).toFixed(1)}" height="${(h * K).toFixed(1)}" rx="7"/>`;
    const line = d => `<path class="hit line" ${tf} d="${d}"/>`;
    const zone = (act, label, aria, hits, anchor, tag, cls, done) => {
      let extra = '';
      if (label) {
        const ax = bx(anchor[0]), ay = by(anchor[1]), [tx, ty] = tag, w = label.length * 6.3 + 22, h = 22, dx = ax - tx, dy = ay - ty;
        const vert = Math.abs(dy) * w > Math.abs(dx) * h;
        const sx = vert ? tx + clamp(dx * 0.3, -w / 2 + 11, w / 2 - 11) : tx + Math.sign(dx) * w / 2, sy = vert ? ty + Math.sign(dy) * h / 2 : ty;
        extra = `<line class="lead" x1="${sx.toFixed(1)}" y1="${sy}" x2="${ax}" y2="${ay}"/><circle class="dot" cx="${ax}" cy="${ay}" r="3.2"/>
          <rect class="tag" x="${(tx - w / 2).toFixed(1)}" y="${ty - h / 2}" width="${w.toFixed(1)}" height="${h}" rx="11"/>
          <text class="tagt" x="${tx}" y="${ty + 4.5}" text-anchor="middle">${label}</text>${done ? chk(tx + w / 2 - 3, ty - h / 2 + 1) : ''}`;
      }
      return `<g class="zone ${cls || ''}" data-act="${act}" tabindex="0" role="button" aria-label="${aria}">${hits}${extra}</g>`;
    };
    const sysZone = (sys, hits, anchor, tag) => !has(sys) ? '' : zone('sys:' + sys, sysName(sys), sysName(sys) + (all(sys) ? ' (tout est contrôlé)' : ''), hits, anchor, tag, ui.sys === sys ? 'on' : '', all(sys));
    const opener = (label, hits, anchor, tag) => zone('hood', ui.open ? '' : label, ui.open ? 'Refermer' : label + ' : ouvrir', hits, anchor, tag, 'opener');
    const g = VEHART.geo(v), hub = 17 / 30 * g.r, rwd = v.drive === 'rwd';
    const zones = auto ? [
      opener(g.rear ? 'Capot moteur' : 'Capot', `<path class="hit" ${tf} d="${g.hoodHit}"/>`, g.hoodA, g.rear ? [bx(g.hoodA[0]) - 2, 138] : [bx(g.hoodA[0]) + 8, 148]),
      sysZone('chassis', circ(g.wr, g.cy, g.r + 3) + circ(g.wf, g.cy, g.r + 3), [g.wr + g.r * 0.74, g.cy + g.r * 0.74], [bx((g.wr + g.wf) / 2) + (rwd ? 12 : -6), 308]),
      sysZone('echap', rect(g.pipe[0] - 8, g.pipe[1] - 9, 36, 24), [g.pipe[0] + 6, g.pipe[1] + 3], [56, 308]),
      sysZone(rwd ? 'trans' : 'frein', circ(g.wr, g.cy, hub), [g.wr, g.cy], [rwd ? 158 : 150, 308]),
      sysZone(rwd ? 'frein' : 'trans', circ(g.wf, g.cy, hub), [g.wf, g.cy], [bx(g.wf), 308])
    ] : [
      opener('Moteur', rect(172, 50, 90, 84), [206, 128], [bx(206), 308]),
      sysZone('chassis', circ(g.wr, g.cy, g.r + 1) + circ(g.wf, g.cy, g.r + 1) + line(`M${g.head[0]},${g.head[1]} L${g.wf},${g.cy}`), [g.wf + g.r - 3, g.cy - 12], [482, 222]),
      sysZone('trans', circ(g.wr, g.cy, 13) + line(`M${g.wr},${g.cy} L190,125`), [(g.wr + 190) / 2, (g.cy + 125) / 2], [168, 308]),
      sysZone('echap', line(g.ex.hit), g.ex.a, g.ex.tag),
      sysZone('frein', circ(g.wf, g.cy, 16), [g.wf, g.cy], [bx(g.wf), 308])
    ];
    let inset = '';
    if (ui.open) {
      const box = (sys, x, y, w, h, art) => !has(sys) ? '' : `<g class="zone box${ui.sys === sys ? ' on' : ''}" data-act="sys:${sys}" tabindex="0" role="button" aria-label="${sysName(sys)}${all(sys) ? ' (tout est contrôlé)' : ''}">
          <rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>${art}
          <text class="tagt" x="${x + w / 2}" y="${y + h / 2 + 4.5}" text-anchor="middle">${sysName(sys)}</text>${all(sys) ? chk(x + w - 10, y + 10) : ''}</g>`;
      const cool = has('refroid'), ya = cool ? 66 : 38, ha = !has('moteur') ? 142 - ya : cool ? 26 : 30, ym = ya + ha + 6, hm = 142 - ym, cm = ym + hm / 2;
      const fins = [0, 1, 2, 3].map(i => `M${463 + i * 6},43 v12 M${619 - i * 6},43 v12`).join(' ');
      const nc = Math.min(8, v.cyl), per = nc > 4 ? Math.ceil(nc / 2) : nc;
      const coils = [...Array(nc)].map((_, i) => `<circle cx="${468 + (i % per) * 11}" cy="${ya + ha / 2 + (nc > 4 ? (i < per ? -4.5 : 4.5) : 0)}" r="${nc > 4 ? 3 : 3.6}"/>`).join('');
      inset = `<g class="inset${anim === 'open' ? ' a-in' : ''}">
        ${auto && !g.rear ? `<path class="callout" d="M448,180 L${bx(g.bayC[0])},${by(g.bayC[1])}"/>` : ''}
        <rect class="inset-bg" x="448" y="10" width="186" height="180" rx="8"/>
        <text class="inset-t" x="458" y="28">${auto ? 'Sous le capot' : 'Côté moteur'}</text>
        <g class="zone xbtn" data-act="hood" tabindex="0" role="button" aria-label="Refermer"><rect class="hit" x="564" y="15" width="64" height="18" rx="9"/><text class="tagt" x="596" y="28" text-anchor="middle">Refermer</text></g>
        ${box('refroid', 456, 38, 170, 22, `<path class="art" d="${fins}"/>`)}
        ${box('allumage', 456, ya, 170, ha, `<g class="art solid">${coils}</g>`)}
        ${box('moteur', 456, ym, 170, hm, `<path class="art" d="M486,${cm} a8,8 0 1 0 -16,0 a8,8 0 1 0 16,0 M474,${cm} h8 M606,${cm - 2} v10 M609.5,${cm - 5.5} a3.5,3.5 0 1 0 -7,0 a3.5,3.5 0 1 0 7,0"/>`)}
        ${box('elec', 456, 148, 82, 34, '<g class="art solid"><rect x="466" y="144" width="10" height="4" rx="1"/><rect x="518" y="144" width="10" height="4" rx="1"/></g>')}
        ${box('alim', 544, 148, 82, 34, '<path class="art" d="M585,148 v-6"/>')}
      </g>`;
    }
    const hint = ui.open ? '' : `<text class="wallhint" text-anchor="middle"><tspan x="541" y="76">${g.rear ? 'Le moteur est à l’arrière :' : auto ? 'Soulevez le capot pour' : 'Cliquez sur le moteur pour'}</tspan><tspan x="541" y="94">${g.rear ? 'soulevez son capot.' : auto ? 'accéder au moteur.' : 'voir ce qui l’entoure.'}</tspan></text>`;
    return `<svg class="bay-svg" viewBox="0 0 640 330" role="group" aria-label="Zones du véhicule">
      <g ${tf}>${vehInner(v, { bay: true, open: ui.open, anim })}</g>
      ${hint}${zones.join('')}${inset}</svg>`;
  }
  const spin = (el, deg) => el.setAttribute('transform', `rotate(${deg.toFixed(1)} ${el.dataset.cx} ${el.dataset.cy})`);

  /* ───────── fenêtres & messages ───────── */
  let modalCleanup = null, modalLocked = false;
  function openModal(html, cls, opts = {}) {
    closeModal(true);
    sheet.className = 'sheet ' + (cls || '');
    sheet.innerHTML = html;
    modalCleanup = opts.cleanup || null; modalLocked = !!opts.locked;
    modal.hidden = false;
    const f = $('[data-focus]', sheet) || $('button', sheet); if (f) f.focus();
  }
  function closeModal(silent) {
    if (modal.hidden) return;
    const c = modalCleanup; modalCleanup = null; modal.hidden = true; sheet.innerHTML = '';
    if (c) c();
    if (!silent) render();
  }
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

  function log(src, lines) {
    const j = S.cur, last = j.log[j.log.length - 1];
    if (last && last.src === src && src === 'Inspection') last.lines.push(...lines);
    else j.log.push({ src, lines });
    save();
  }

  /* ───────── rendu ───────── */
  function renderStats() {
    const r = rankIdx(), next = RANKS[r + 1];
    $('#stats').innerHTML = `<span class="chip rank">${RANKS[r][0]}</span>
      <span class="chip" title="Étoiles gagnées">★ ${S.stars}${next ? `<small> / ${next[1]}</small>` : ''}</span>
      <span class="chip" title="Caisse du garage">${eur(S.money)}</span>
      <button class="ghost" data-act="sound" aria-pressed="${S.sound}">${soundLabel()}</button>
      <button class="ghost" data-act="manual">Manuel d’atelier</button>`;
  }
  const TIER = ['', 'Panne franche', 'Panne cachée', 'Pannes multiples'];
  const dots = t => `<span class="dots" aria-hidden="true">${'●'.repeat(t)}${'○'.repeat(3 - t)}</span>`;

  function renderLobby() {
    const r = rankIdx(), next = RANKS[r + 1];
    app.innerHTML = `<section class="lobby">
      <div class="lobby-head">
        <h1>Salle d’attente</h1>
        <p>Trois clients patientent. Choisissez un dossier : rien ne presse, le café est chaud.</p>
        ${next ? `<p class="next">Encore ${next[1] - S.stars} ★ pour passer <b>${next[0]}</b> et recevoir des pannes plus retorses.</p>` : '<p class="next">Vous êtes au sommet du métier. Les cas les plus tordus sont pour vous.</p>'}
      </div>
      <div class="cards">${S.waiting.map((j, i) => {
        const v = V(j);
        return `<article class="paper card">
          <div class="card-veh">${v.rare ? '<span class="rare">Rareté</span>' : ''}${vehSVG(v)}</div>
          <div class="card-tier">${dots(j.tier)} ${TIER[j.tier]}</div>
          <h2>${j.client}</h2>
          ${j.who ? `<p class="who">${j.who}</p>` : ''}
          <p class="veh-name">${v.name} · ${v.year} · ${th(j.km)} km</p>
          <p class="veh-eng">Moteur : ${v.eng}</p>
          <blockquote>« ${j.complaint} »</blockquote>
          <button class="primary" data-act="take:${i}">Prendre en charge</button>
        </article>`;
      }).join('')}</div>
      <h2 class="sec">Outillage</h2>
      <div class="tools-shop">${Object.entries(TOOLS).map(([id, t]) => `<div class="tool-card ${owns(id) ? 'own' : ''}">
          ${icon(ICONS[id])}
          <div><b>${t.name}</b><p>${t.desc}</p></div>
          ${owns(id) ? '<span class="tag">Dans l’atelier</span>' : `<button class="primary small" data-act="buy:${id}" ${S.money < t.price ? 'disabled' : ''}>Acheter · ${eur(t.price)}</button>`}
        </div>`).join('')}</div>
      <p class="foot">${S.jobs} dossier${S.jobs > 1 ? 's' : ''} bouclé${S.jobs > 1 ? 's' : ''} · ${th(Object.keys(S.book).length)} cas différent${Object.keys(S.book).length > 1 ? 's' : ''} résolu${Object.keys(S.book).length > 1 ? 's' : ''} sur ${th(CASES.total)} · <button class="link" data-act="reset">Recommencer à zéro</button></p>
    </section>`;
  }

  function renderShop() {
    const j = S.cur, v = V(j), parts = partsFor(v);
    const systems = SYSTEMS.filter(([id]) => parts.some(p => p.sys === id));
    const sysIds = systems.map(x => x[0]);
    if (!sysIds.includes(ui.sys)) ui.sys = null;
    const anim = ui.anim; ui.anim = null;
    const shown = parts.filter(p => p.sys === ui.sys);
    const paid = j.done.filter(d => d.price > 0);
    app.innerHTML = `<section class="shop">
      <aside class="paper order">
        <div class="order-head">Ordre de réparation <span>N° ${String(j.n).padStart(4, '0')}</span></div>
        <h2>${j.client}</h2>
        ${j.who ? `<p class="who">${j.who}</p>` : ''}
        <p class="veh-name">${v.name} · ${v.year} · ${th(j.km)} km</p>
        <div class="card-tier">${dots(j.tier)} ${TIER[j.tier]}</div>
        <blockquote>« ${j.complaint} »</blockquote>
        <h3>Interventions</h3>
        ${j.done.length ? `<ul class="interv">${j.done.map(d => `<li><span>${pname(P(d.id), v)}</span><span>${d.price ? eur(d.price) : 'offert'}</span></li>`).join('')}</ul>` : '<p class="empty">Aucune pour l’instant.</p>'}
        ${paid.length ? `<p class="sum"><span>Pièces engagées</span><span>${eur(paid.reduce((s, d) => s + d.price, 0))}</span></p>` : ''}
        <p class="count">Contrôles effectués : <b>${j.actions}</b> <small>(étoile « flair » jusqu’à ${PAR[j.tier]})</small></p>
        <button class="primary" data-act="deliver">Rendre le véhicule</button>
        <button class="link" data-act="giveup">Envoyer chez un confrère</button>
      </aside>
      <div class="center">
        <div class="bay">${baySVG(j, v, sysIds, anim)}
          <div class="bay-tag">${v.type === 'auto' ? 'Auto' : 'Moto'} · ${v.eng} · ${v.power} ch · ${v.inj ? 'injection' : 'carburateur'}${v.turbo ? ' · turbo' : ''} · refroidissement ${v.cool === 'eau' ? 'liquide' : 'par air'}</div>
        </div>
        <div class="tray">${Object.entries(TOOLS).map(([id, t]) => owns(id)
          ? `<button class="tool" data-act="tool:${id}">${icon(ICONS[id])}<span>${t.name}</span></button>`
          : `<button class="tool locked" data-act="buy:${id}" title="${t.desc}">${icon(ICONS[id])}<span>${t.name}<small>${eur(t.price)}</small></span></button>`).join('')}</div>
        <div class="parts">
          <div class="tabs" role="tablist">${systems.map(([id, n]) => `<button role="tab" aria-selected="${id === ui.sys}" class="${id === ui.sys ? 'on' : ''}" data-act="sys:${id}">${n}</button>`).join('')}</div>
          ${ui.sys ? `<div class="parts-head"><h3>${sysName(ui.sys)}</h3><span>${shown.length} pièce${shown.length > 1 ? 's' : ''} à contrôler</span></div>`
            : `<p class="parts-hint">Cliquez sur une zone du véhicule pour voir ses pièces : ${v.type === 'auto' ? 'le capot, une roue, l’échappement' : `le moteur, une roue, ${v.final === 'shaft' ? 'le cardan' : 'la chaîne'}, l’échappement`}…</p>`}
          ${shown.map(p => {
            const done = j.done.some(d => d.id === p.id), pr = pprice(p, v);
            return `<div class="part">
              <div class="part-main"><b>${pname(p, v)}</b>${j.seen[p.id] ? `<p>${j.seen[p.id]}</p>` : '<p class="unseen">Pas encore inspecté.</p>'}</div>
              <div class="part-btns">
                <button data-act="insp:${p.id}">Inspecter</button>
                <button class="fix" data-act="fix:${p.id}" ${done ? 'disabled' : ''}>${done ? 'Fait' : `${pact(p, v)} · ${pr ? eur(pr) : 'offert'}`}</button>
              </div></div>`;
          }).join('')}
        </div>
      </div>
      <aside class="paper carnet">
        <div class="order-head">Carnet d’atelier</div>
        <div class="carnet-body" id="carnet">${j.log.length ? j.log.map(g => `<div class="entry"><h4>${g.src}</h4>${g.lines.map(l => `<p>${l}</p>`).join('')}</div>`).join('') : '<p class="empty">Vos observations s’inscriront ici au fil des contrôles. Commencez par un essai, ou par une inspection de la zone suspecte.</p>'}</div>
      </aside>
    </section>`;
    const c = $('#carnet'); c.scrollTop = c.scrollHeight;
  }

  function render() {
    const fa = document.activeElement, keep = fa && app.contains(fa) ? fa.getAttribute('data-act') : null;
    renderStats();
    if (S.cur) renderShop(); else { fillWaiting(); renderLobby(); }
    save();
    if (keep) { const el = app.querySelector(`[data-act="${keep}"]`); if (el && !el.disabled) el.focus({ preventScroll: true }); }
  }

  /* ───────── actions d'atelier ───────── */
  function inspect(id) {
    const j = S.cur, v = V(j), p = P(id), A = act(j);
    const mine = j.done.some(d => d.id === id), theirs = (j.pre || []).includes(id), cz = CASES.cause(j, id);
    let st = A.includes(id) ? 'bad' : mine || theirs ? 'new' : j.watch.includes(id) ? 'watch' : 'ok';
    const bad = st === 'bad' && cz && cz.bad ? val(cz.bad, v) : null;   /* ce que la cause laisse voir */
    let text;
    if (st === 'new' && !p.inspNew) text = mine ? 'Intervention toute fraîche : rien à signaler.' : 'Pièce toute récente, posée par le client : rien à signaler.';
    else if (typeof p.insp === 'function') text = p.insp({ st, v, warm: j.warm, cyl: j.coilCyl, has: x => A.includes(x), bad });
    else text = bad || val(p.insp[st] || p.insp.ok, v);
    j.actions++; j.seen[id] = text;
    log('Inspection', [`<b>${pname(p, v)}</b> — ${text}`]);
    SFX.play('tick');
    render();
  }
  function fix(id) {
    const j = S.cur, v = V(j), p = P(id);
    if (j.done.some(d => d.id === id)) return;
    const useful = act(j).includes(id);
    j.done.push({ id, useful, price: pprice(p, v) });
    if (useful) j.fixed.push(id);
    delete j.seen[id];
    log('Intervention', [`<b>${pname(p, v)}</b> — ${pact(p, v).toLowerCase()} : c’est fait.`]);
    SFX.play('ratchet');
    toast(`${pname(p, v)} : intervention terminée.`);
    render();
  }
  function startCheck(src) {
    const j = S.cur, s = sim(j);
    if (s.start === 'ok') return true;
    j.actions++;
    SFX.play('nostart', s.start);
    log(src, [NOSTART[s.start]]);
    openModal(`<p class="kicker">${src} impossible</p><h2>Elle ne démarre pas</h2><p class="big">${NOSTART[s.start]}</p><div class="row"><button class="primary" data-act="close">Retour à l’atelier</button></div>`);
    return false;
  }
  function instrument(title, rows, note) {
    openModal(`<p class="kicker">Mesure</p><h2>${title}</h2><div class="lcd">${rows.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b><i>${r[2] || ''}</i></div>`).join('')}</div>${note ? `<p class="hint">${note}</p>` : ''}<div class="row"><button class="primary" data-act="close">Noter et fermer</button></div>`);
    S.cur.actions++;
    SFX.play('beep');
    log(title, rows.map(r => `${r[0]} : <b>${r[1]}</b>${r[2] ? ` <i>(${r[2]})</i>` : ''}`));
  }
  function useTool(id) {
    const j = S.cur, v = V(j), s = sim(j);
    if (id === 'run') return openRun();
    if (id === 'road') return openRoad();
    if (id === 'dyno') return openDyno();
    if (id === 'multi') {
      const coils = [...Array(v.cyl)].map((_, i) => (s.h('bobine') && i === j.coilCyl - 1) ? '∞' : nf(11.6 + hash(j.seed, 20 + i) * 1.4)).map((r, i) => v.cyl > 1 ? `${v.rot ? 'rotor' : 'cyl.'} ${i + 1} : ${r}` : r).join(' · ');
      return instrument('Multimètre', [
        ['Batterie au repos', nf(s.vRest) + ' V', 'réf. 12,4 V et plus'],
        ['Pendant l’action du démarreur', nf(s.vCrank) + ' V', 'réf. 9,6 V et plus'],
        ['Moteur tournant', s.vRun == null ? 'impossible' : nf(s.vRun) + ' V', s.vRun == null ? 'le moteur ne démarre pas' : 'réf. 13,8 à 14,6 V'],
        [v.cyl > 1 ? 'Bobines (kΩ)' : 'Bobine (kΩ)', coils, 'réf. 10 à 15 kΩ']
      ]);
    }
    if (id === 'obd') {
      if (!v.obd) return openModal(`<p class="kicker">Valise diagnostic</p><h2>Pas de prise sur celle-ci</h2><p class="big">Ce modèle de ${v.year} n’a ni calculateur ni prise diagnostic. Il va falloir faire à l’ancienne.</p><div class="row"><button class="primary" data-act="close">Ranger la valise</button></div>`);
      const rows = s.codes.length ? s.codes.map(c => [c, OBD_TEXT[c] || `Ratés d’allumage, ${unit(v)} ${c.slice(-1)}`]) : [['—', 'Aucun code défaut en mémoire']];
      return instrument('Valise diagnostic', rows, 'Un code désigne un symptôme vu par le calculateur, pas forcément la pièce coupable.');
    }
    if (id === 'compr') {
      if (s.start === 'dim' || s.start === 'bright') return instrument('Compressiomètre', [['Mesure', 'impossible', 'le démarreur n’entraîne pas le moteur']]);
      return instrument('Compressiomètre', s.comp.map((c, i) => [`${v.rot ? 'Rotor' : 'Cylindre'} ${i + 1}`, nf(c) + ' bar', i === 0 ? 'réf. 11 à 13 bar' : '']));
    }
    if (id === 'mano') {
      const d = v.inj ? 1 : 2, ref = v.inj ? 'réf. 3,0 bar' : 'réf. 0,30 bar';
      return instrument('Manomètre d’essence', [
        [s.start === 'ok' ? 'Au ralenti' : 'Contact mis, pompe en marche', nf(s.fIdle, d) + ' bar', ref],
        ['En charge, plein gaz', s.start === 'ok' ? nf(s.fLoad, d) + ' bar' : 'impossible', s.start === 'ok' ? ref : 'le moteur ne démarre pas']
      ]);
    }
  }
  function buy(id) {
    const t = TOOLS[id];
    if (S.money < t.price) return toast(`Il manque ${eur(t.price - S.money)} pour : ${t.name}.`);
    S.money -= t.price; S.tools[id] = true;
    SFX.play('cash');
    toast(`${t.name} : acheté. Il vous attend dans l’atelier.`);
    render();
  }

  /* ───────── restitution & bilan ───────── */
  function deliver() {
    const j = S.cur, v = V(j), left = act(j);
    if (left.length) {
      j.comeback = true;
      SFX.play('back');
      const p = P(left[0]);
      log('Retour client', ['Le véhicule est revenu : la panne n’est pas résolue.']);
      return openModal(`<p class="kicker">Le lendemain matin</p><h2>${j.client} est de retour</h2>
        <blockquote class="big">« Je n’ai pas fait dix kilomètres. ${val(pick(p.say), v)} »</blockquote>
        <p>Ce n’est pas grave : le véhicule retourne sur le pont. ${j.done.length ? 'Ce que vous avez changé n’a pas suffi.' : 'Vous n’aviez encore rien réparé.'}</p>
        <div class="row"><button class="primary" data-act="close">Reprendre le diagnostic</button></div>`);
    }
    const useless = j.done.filter(d => !d.useful && d.price > 0), useful = j.done.filter(d => d.useful);
    const s2 = !useless.length, s3 = !j.comeback && j.actions <= PAR[j.tier];
    const stars = 1 + (s2 ? 1 : 0) + (s3 ? 1 : 0);
    const forfait = 60 * j.tier + 20 * stars;
    const marge = useful.reduce((s, d) => s + d.price * 0.3, 0);
    const perte = useless.reduce((s, d) => s + d.price, 0);
    const gain = Math.round(forfait + marge - perte);
    const before = rankIdx();
    j.faults.forEach(id => { if (j.cause && j.cause[id] != null) S.book[CASES.key(v, id, j.cause[id])] = 1; });
    S.stars += stars; S.money = Math.max(0, S.money + gain); S.jobs++; S.cur = null;
    const up = rankIdx() > before;
    if (up && S.waiting.length) S.waiting.pop();
    save();
    SFX.play('stars', stars);
    const quote = pick(MERCI[stars]);
    openModal(`<p class="kicker">Dossier N° ${String(j.n).padStart(4, '0')} clos</p>
      <h2>${j.client} repart au volant${v.type === 'moto' ? ' — enfin, au guidon' : ''}</h2>
      <div class="stars" aria-label="${stars} étoiles sur 3">${'★'.repeat(stars)}<span>${'★'.repeat(3 - stars)}</span></div>
      <blockquote>« ${quote} »</blockquote>
      <ul class="starlist">
        <li class="on">Réparé</li>
        <li class="${s2 ? 'on' : ''}">Sans pièce inutile${s2 ? '' : ` — remplacé pour rien : ${useless.map(d => pname(P(d.id), v).toLowerCase()).join(', ')}`}</li>
        <li class="${s3 ? 'on' : ''}">Flair${s3 ? ` — ${j.actions} contrôles` : j.comeback ? ' — le client a dû revenir' : ` — ${j.actions} contrôles, l’objectif était ${PAR[j.tier]}`}</li>
      </ul>
      <h3>Ce qui clochait</h3>
      ${j.faults.map(id => { const cz = CASES.cause(j, id); return `<p class="why"><b>${pname(P(id), v)}.</b> ${cz && cz.cause ? `<i>${val(cz.cause, v)}</i> ` : ''}${val(cz && cz.why || P(id).why, v)}</p>`; }).join('')}
      <table class="facture">
        <tr><td>Forfait diagnostic et main-d’œuvre</td><td>${eur(forfait)}</td></tr>
        ${marge ? `<tr><td>Marge sur les pièces utiles</td><td>${eur(marge)}</td></tr>` : ''}
        ${perte ? `<tr><td>Pièces inutiles, à votre charge</td><td>− ${eur(perte)}</td></tr>` : ''}
        <tr class="tot"><td>Pour la caisse du garage</td><td>${gain < 0 ? '− ' + eur(-gain) : eur(gain)}</td></tr>
      </table>
      ${up ? `<p class="rankup">Vous passez <b>${RANKS[rankIdx()][0]}</b>. Des pannes plus retorses arrivent en salle d’attente.</p>` : ''}
      <div class="row"><button class="primary" data-act="close" data-focus>Client suivant</button></div>`, 'bilan', { locked: true });
  }

  /* Ce que le moteur de sons doit faire entendre pour ce dossier ; road : les bruits qui demandent de rouler. */
  const sndOf = (s, crank, road) => Object.assign({
    delay: crank, dead: s.dead, puff: s.h('soupape'), leak: s.h('echappement'), hiss: s.h('durite_turbo'), muffled: s.h('catalyseur'),
    snap: s.h('faisceau'), whistle: s.h('prise_air'), belt: s.h('courroie')
  }, road ? { squeal: s.h('plaquettes'), judder: s.h('disques'), hum: s.h('roulement'), drag: s.h('etrier'), shimmy: s.h('equilibrage') } : null);

  /* ───────── mise en route à l'atelier ───────── */
  const RUNC = [['start', 'Démarrage'], ['idle', 'Ralenti'], ['rev', 'Coups de gaz à vide']];
  const RUNOK = { start: 'Part au quart de tour.', idle: OKNOTE.idle, rev: 'Prend ses tours franchement, retombe proprement au ralenti.' };
  function openRun() {
    const j = S.cur, v = V(j), s = sim(j), parts = act(j).map(P), moto = v.type === 'moto';
    const heat = parts.map(p => p.heat).filter(Boolean);
    const crank = s.h('pompe_essence') ? 1.7 : 0.55, idle = v.rpmMax * 0.14, choked = s.h('catalyseur'), top = v.rpmMax * (choked ? 0.58 : 0.97);
    const rj = x => Math.max(0, ...parts.filter(p => p.id !== 'bobine').map(p => p.jit ? p.jit(x) : 0));
    const loose = s.h('support_moteur');
    const st = { on: false, t: 0, run: 0, rpm: 0, thr: false, pthr: false, bog: 0, cut: 0, stick: 0, T: j.warm ? 88 : 62, maxT: 0, red: false, tm: {}, seen: {}, notes: [], raf: 0, last: 0 };
    const lights = { moteur: false, batterie: false, huile: false, temp: false };
    let snd = null;

    /* compte-tours : 270° de course, zone rouge au-delà du régime maxi */
    const kmax = Math.ceil(v.rpmMax / 1000) + 1, ang = r => 135 + 270 * r / (kmax * 1000);
    const pol = (a, r) => { const t = a * Math.PI / 180; return `${(100 + r * Math.cos(t)).toFixed(1)},${(100 + r * Math.sin(t)).toFixed(1)}`; };
    const arcD = (a0, a1, r) => `M${pol(a0, r)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pol(a1, r)}`;
    const ticks = [...Array(kmax + 1)].map((_, i) => `<path d="M${pol(ang(i * 1000), 70)} L${pol(ang(i * 1000), 80)}"/><text x="${pol(ang(i * 1000), 58).split(',')[0]}" y="${(+pol(ang(i * 1000), 58).split(',')[1] + 4.5).toFixed(1)}" text-anchor="middle">${i}</text>`).join('');
    const tach = `<svg class="tach" viewBox="0 0 200 172" role="img" aria-label="Compte-tours">
      <path class="tach-arc" d="${arcD(135, 405, 80)}"/><path class="tach-red" d="${arcD(ang(v.rpmMax), 405, 80)}"/>
      <g class="tach-ticks">${ticks}</g>
      <text class="tach-unit" x="100" y="78" text-anchor="middle">× 1000 tr/min</text>
      <line id="k-needle" class="tach-needle" x1="88" y1="100" x2="166" y2="100" transform="rotate(135 100 100)"/><circle class="tach-hub" cx="100" cy="100" r="7"/>
      <text class="tach-num" id="k-rpm" x="100" y="150" text-anchor="middle">0</text>
    </svg>`;

    openModal(`<div class="run">
      <div><p class="kicker">Sur place, au point mort</p><h2>${v.name}</h2></div>
      <div class="run-top">
        <div class="run-veh" id="rveh">${vehSVG(v)}</div>
        <div class="run-dash">${tach}
          ${v.cool === 'eau' ? '<div class="gauge"><label>Température d’eau <i id="h-t">60</i> °C</label><div class="bar temp"><span id="h-tb"></span></div></div>' : '<div class="gauge"><label>Refroidi par air : pas de jauge</label></div>'}
          <div class="lights"><span id="l-moteur">Moteur</span><span id="l-batterie">Batterie</span><span id="l-huile">Huile</span><span id="l-temp">Temp.</span></div>
        </div>
      </div>
      <div class="controls">
        <button id="k-key" data-focus>Démarrer</button>
        <button class="hold gas" id="k-gas" disabled>Coup de gaz <kbd>↑</kbd></button>
        <button class="snd" data-act="sound" aria-pressed="${S.sound}">${soundLabel()}</button>
        <button class="primary" data-act="close">Retour à l’atelier</button>
      </div>
      <div class="road-side">
        <h3>Ce qu’on peut juger sur place</h3>
        <ul id="rlist">${RUNC.map(([k, n]) => `<li id="c-${k}"><b>${n}</b><span></span></li>`).join('')}</ul>
        <ul id="rextra"></ul>
        <p class="hint">À vide, tout ne s’entend pas : ratés en charge, patinage, freins et tenue de route demandent un essai routier ou le banc.</p>
      </div>
    </div>`, 'mid', { cleanup });

    const el = id => document.getElementById(id), svg = $('#rveh svg'), bKey = el('k-key'), bGas = el('k-gas');
    function fire(k, extra) {
      if (st.seen[k]) return; st.seen[k] = true;
      const cond = RUNC.find(c => c[0] === k);
      const txt = extra ? [extra] : parts.filter(p => p.road && p.road[k]).map(p => val(p.road[k], v));
      if (!txt.length) { if (!cond) return; txt.push(RUNOK[k]); }
      const label = cond ? cond[1] : 'Constat';
      txt.forEach(t => st.notes.push(`${label} : ${t}`));
      if (cond) { const li = el('c-' + k); li.classList.add('done'); li.querySelector('span').textContent = txt.join(' '); }
      else { const li = document.createElement('li'); li.className = 'done'; li.innerHTML = `<b>${label}</b><span>${txt.join(' ')}</span>`; el('rextra').appendChild(li); }
    }
    function gas(on) { st.thr = on && st.on && st.t >= crank; bGas.classList.toggle('down', st.thr); }
    function turnKey() {
      if (st.on) {   /* couper le contact : le régime retombe, le moteur s'arrête */
        st.on = false; gas(false); bGas.disabled = true; bKey.textContent = 'Démarrer';
        if (snd) { const x = snd; snd = null; x.update({ rpm: idle * 0.3, thr: false, glide: 0.16, free: true }); setTimeout(() => x.stop(), 420); }
        return;
      }
      if (!j.ran) { j.ran = true; j.actions++; }
      if (s.start !== 'ok') { SFX.play('nostart', s.start); fire('start', NOSTART[s.start]); el('c-start').classList.add('bad'); return; }
      j.warm = true; st.on = true; st.t = 0; st.pthr = false; st.bog = 0; st.cut = 0; st.stick = 0;
      bKey.textContent = 'Couper le contact'; bGas.disabled = false;
      SFX.play('start', crank);
      snd = SFX.engine(v, sndOf(s, crank));
    }
    bKey.addEventListener('click', turnKey);
    const on = e => { e.preventDefault(); gas(true); }, off = () => gas(false);
    bGas.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => bGas.addEventListener(ev, off));
    const key = e => {
      const d = e.type === 'keydown', onGas = document.activeElement === bGas && (e.key === ' ' || e.key === 'Enter');
      if (e.key === 'ArrowUp' || onGas) { gas(d); e.preventDefault(); }
    };
    document.addEventListener('keydown', key); document.addEventListener('keyup', key);

    function frame(ts) {
      const dt = Math.min(0.05, (ts - st.last) / 1000 || 0); st.last = ts;
      const running = st.on && st.t >= crank;
      if (st.on) st.t += dt;
      if (running) {
        st.run += dt;
        fire('start', crank > 1 ? 'Il faut insister au démarreur avant qu’elle parte.' : null);
        if (st.thr && !st.pthr && s.h('injection') && st.rpm < idle * 1.5) st.bog = 0.5;   /* trou à la reprise */
        if (st.thr !== st.pthr) {
          if (loose) SFX.play('clunk');                                   /* le moteur bascule sur son support */
          if (!st.thr && s.h('cable_gaz')) st.stick = 1.8;                /* la poignée ne revient pas */
        }
        st.pthr = st.thr; st.bog = Math.max(0, st.bog - dt); st.cut = Math.max(0, st.cut - dt);
        st.stick = st.thr ? 0 : Math.max(0, st.stick - dt);
        if (st.thr && !choked && st.rpm >= top) st.cut = 0.11;                              /* rupteur */
        const pull = st.thr && st.bog <= 0 && st.cut <= 0;
        let target = pull ? (choked ? top : top * 1.12) : st.thr ? (st.bog > 0 ? idle * 0.8 : top * 0.8) : idle;
        if (!st.thr && s.h('injection')) target = idle * (1 + 0.28 * Math.sin(st.run * 4));
        if (!st.thr && s.h('egr')) target = idle * (1 - 0.42 * Math.pow(Math.max(0, Math.sin(st.run * 2.1)), 3));   /* manque de caler */
        if (!st.thr && s.h('prise_air')) target *= 1.55;
        if (st.stick > 0) target = Math.max(target, top * 0.42);
        const k = target > st.rpm ? (moto ? 3.6 : 2.3) * (s.lame ? 0.55 : 1) * (choked ? 0.7 : 1) : (moto ? 3.4 : 2.4) * (s.h('prise_air') ? 0.3 : 1);
        if (st.run < 0.05) st.rpm = idle * 1.3;
        st.rpm += (target - st.rpm) * Math.min(1, dt * k);
        const x = clamp(st.rpm / v.rpmMax, 0.2, 1), calm = !st.thr && st.rpm < idle * (s.h('prise_air') ? 1.8 : 1.4);
        snd && snd.update({ rpm: st.rpm, thr: pull, gas: st.thr, rough: Math.max(0.3 * clamp(rj(x) / 0.07, 0, 1), calm && s.h('egr') ? 0.55 : 0), speed: 0, free: true });

        const add = (c, cnd, need) => { if (cnd && !st.seen[c]) { st.tm[c] = (st.tm[c] || 0) + dt; if (st.tm[c] >= need) fire(c); } };
        add('idle', calm, 2.5); add('rev', st.thr && st.rpm > v.rpmMax * 0.4, 0.8);

        if (v.cool === 'eau') {
          let dT = (90 - st.T) * 0.22;
          if (heat.includes('always') && st.T > 78) dT = 1.9;
          if (heat.includes('load')) dT = Math.max(dT, 0.9);
          if (heat.includes('stop') && st.T > 84) dT = 2.3;
          st.T = clamp(st.T + dT * dt, 40, 121); st.maxT = Math.max(st.maxT, st.T);
          if (st.T > 112 && !st.red) { st.red = true; SFX.play('steam'); fire('hot', 'L’aiguille de température entre dans le rouge, moteur tournant sur place.'); }
        }
        lights.huile = s.h('huile') && calm && Math.sin(st.run * 9) > -0.4;
        if (lights.moteur && st.run > 1.2) fire('mil', 'Voyant moteur allumé au tableau de bord.');
      } else {
        st.rpm += ((st.on ? 230 : 0) - st.rpm) * Math.min(1, dt * (st.on ? 14 : 3.5));
        if (v.cool === 'eau' && !st.on) st.T = Math.max(j.warm ? 80 : 62, st.T - 0.25 * dt);
        lights.huile = false;
      }
      lights.moteur = st.on && v.obd && s.codes.length > 0; lights.batterie = running && s.h('charge'); lights.temp = st.T > 110;
      Object.keys(lights).forEach(c => el('l-' + c).classList.toggle('on', !!lights[c]));
      if (v.cool === 'eau') { el('h-t').textContent = Math.round(st.T); el('h-tb').style.width = clamp((st.T - 50) / 75 * 100, 0, 100) + '%'; }
      el('k-needle').setAttribute('transform', `rotate(${ang(Math.max(0, st.rpm)).toFixed(1)} 100 100)`);
      el('k-rpm').textContent = th(Math.round(st.rpm / 50) * 50);
      const amp = !st.on ? 0 : !running ? 0.9 : (s.lame ? 1.3 : loose ? 1.1 : 0.35) + (st.thr ? 0.5 : 0);
      svg.style.transform = amp ? `translate(${(Math.sin(ts * 0.06) * amp).toFixed(2)}px, ${(Math.sin(ts * 0.047) * amp * 0.5).toFixed(2)}px) rotate(${st.thr && running ? (loose ? -1.8 : -0.5) : 0}deg)` : '';
      st.raf = requestAnimationFrame(frame);
    }
    st.raf = requestAnimationFrame(frame);

    function cleanup() {
      cancelAnimationFrame(st.raf); if (snd) snd.stop();
      document.removeEventListener('keydown', key); document.removeEventListener('keyup', key);
      const lines = st.notes.slice();
      if (v.cool === 'eau' && !st.red && st.run > 15) lines.push(`Température d’eau : stable, ${Math.round(st.maxT)} °C au plus haut.`);
      if (lines.length) log('Moteur en marche sur place', lines);
    }
  }

  /* ───────── essai routier ───────── */
  function openRoad() {
    if (!startCheck('Essai routier')) return;
    const j = S.cur, v = V(j), s = sim(j), parts = act(j).map(P), ref = refTq(v), mt = measTq(j);
    const wasWarm = j.warm; j.actions++; j.warm = true;
    const heat = parts.map(p => p.heat).filter(Boolean);
    const crank = s.h('pompe_essence') ? 1.7 : 0.55;
    const rj = x => Math.max(0, ...parts.filter(p => p.id !== 'bobine').map(p => p.jit ? p.jit(x) : 0));
    SFX.play('start', crank);
    const snd = SFX.engine(v, sndOf(s, crank, true));
    const W = 900, H = 320, PXM = 14, idle = v.rpmMax * 0.14, tops = [0.28, 0.45, 0.63, 0.82, 1.05].map(k => k * v.vmax);
    const st = { v: 0, g: 0, rpm: idle, pos: 0, dir: 1, T: wasWarm ? 88 : 62, t: 0, thr: false, brk: false, tm: {}, seen: {}, notes: [], bob: 0, bobV: 0, bump: 110, wa: 0, last: 0, raf: 0, red: false, cooled: false, slip: false, maxT: 0, pthr: false, hes: 0, hang: 0 };
    const lights = { moteur: v.obd && s.codes.length > 0, batterie: s.h('charge'), huile: false, temp: false };

    openModal(`<div class="road">
      <div class="scene"><canvas id="rc"></canvas><div class="rveh" id="rveh">${vehSVG(v)}</div>
        <div class="hud">
          <div class="speed"><b id="h-v">0</b><span>km/h</span></div>
          <div class="gauge"><label>Régime <i id="h-rpm">0</i> tr/min · rapport <i id="h-g">N</i></label><div class="bar rpm"><span id="h-rb"></span></div></div>
          ${v.cool === 'eau' ? '<div class="gauge"><label>Température d’eau <i id="h-t">60</i> °C</label><div class="bar temp"><span id="h-tb"></span></div></div>' : '<div class="gauge"><label>Moteur refroidi par air : pas de jauge</label></div>'}
          <div class="lights"><span id="l-moteur">Moteur</span><span id="l-batterie">Batterie</span><span id="l-huile">Huile</span><span id="l-temp">Temp.</span></div>
        </div>
      </div>
      <div class="road-side">
        <h3>À provoquer pendant l’essai</h3>
        <ul id="rlist">${CONDS.map(([k, n]) => `<li id="c-${k}"><b>${n}</b><span></span></li>`).join('')}</ul>
        <ul id="rextra"></ul>
      </div>
      <div class="controls">
        <button class="hold brake" id="r-brk">Freiner <kbd>↓</kbd></button>
        <button class="hold gas" id="r-acc" data-focus>Accélérer <kbd>↑</kbd></button>
        <button id="r-turn">Demi-tour braqué</button>
        <button class="snd" data-act="sound" aria-pressed="${S.sound}">${soundLabel()}</button>
        <button class="primary" data-act="close">Rentrer à l’atelier</button>
      </div>
    </div>`, 'wide', { cleanup });

    const cv = $('#rc'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const svg = $('#rveh svg'), wheels = $$('.wheel', svg);
    const el = id => document.getElementById(id);
    const hold = (b, k) => {
      const on = e => { e.preventDefault(); st[k] = true; b.classList.add('down'); }, off = () => { st[k] = false; b.classList.remove('down'); };
      b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, off));
    };
    hold(el('r-acc'), 'thr'); hold(el('r-brk'), 'brk');
    const key = e => {
      const d = e.type === 'keydown';
      if (e.key === 'ArrowUp') { st.thr = d; el('r-acc').classList.toggle('down', d); e.preventDefault(); }
      if (e.key === 'ArrowDown' || e.key === ' ') { st.brk = d; el('r-brk').classList.toggle('down', d); e.preventDefault(); }
    };
    document.addEventListener('keydown', key); document.addEventListener('keyup', key);
    el('r-turn').addEventListener('click', () => {
      if (st.v > 20) return toast('Ralentissez sous 20 km/h avant de braquer.');
      st.v = 0; st.dir = -st.dir; st.bump = st.pos + st.dir * 110; fire('uturn');
      if (s.h('cardans')) SFX.play('cardan');
      if (s.h('direction')) SFX.play('knock', { low: v.type === 'moto', delay: 0.12 });
      if (s.h('geometrie')) SFX.play('scrub');
      if (s.h('cable_gaz')) st.hang = 1.7;   /* le guidon braqué tire sur le câble */
    });

    function fire(k, extra) {
      if (st.seen[k]) return; st.seen[k] = true;
      const cond = CONDS.find(c => c[0] === k);
      const txt = extra ? [extra] : parts.filter(p => p.road && p.road[k]).map(p => val(p.road[k], v));
      if (!txt.length) { if (!cond) return; txt.push(OKNOTE[k]); }
      const label = cond ? cond[1] : 'Constat';
      txt.forEach(t => st.notes.push(`${label} : ${t}`));
      if (cond) { const li = el('c-' + k); li.classList.add('done'); li.querySelector('span').textContent = txt.join(' '); }
      else { const li = document.createElement('li'); li.className = 'done'; li.innerHTML = `<b>${label}</b><span>${txt.join(' ')}</span>`; el('rextra').appendChild(li); }
    }

    function draw() {
      const g = ctx.createLinearGradient(0, 0, 0, H * 0.72);
      g.addColorStop(0, '#34566e'); g.addColorStop(0.62, '#e9a56c'); g.addColorStop(1, '#f7dba0');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,240,200,.92)'; ctx.beginPath(); ctx.arc(W * 0.74, H * 0.5, 30, 0, 7); ctx.fill();
      const hill = (off, base, amp, col, f) => {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 8) { const u = (x + off) * f; ctx.lineTo(x, base - amp * (Math.sin(u) * 0.6 + Math.sin(u * 2.3 + 1) * 0.4)); }
        ctx.lineTo(W, H); ctx.fill();
      };
      const px = st.pos * PXM;
      hill(px * 0.03, H * 0.58, 30, '#8f7d96', 0.008);
      hill(px * 0.09, H * 0.67, 22, '#506c6c', 0.013);
      const off = px * 0.4;
      for (let k = Math.floor(off / 230) - 1; k <= Math.floor((off + W) / 230) + 1; k++) {
        const x = k * 230 - off + hash(k, 3) * 90, hgt = 46 + hash(k, 1) * 34, y = H * 0.725;
        ctx.fillStyle = '#3a4a44'; ctx.fillRect(x - 3, y - hgt * 0.5, 6, hgt * 0.5);
        ctx.fillStyle = '#35524c'; ctx.beginPath(); ctx.arc(x, y - hgt * 0.72, hgt * 0.36, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#3a3f45'; ctx.fillRect(0, H * 0.72, W, H * 0.28);
      ctx.fillStyle = '#e9e2d0'; ctx.fillRect(0, H * 0.72, W, 3);
      const d = ((px % 90) + 90) % 90;
      ctx.fillStyle = 'rgba(240,235,220,.75)';
      for (let x = -d; x < W; x += 90) ctx.fillRect(x, H * 0.80, 44, 4);
      const bx = W / 2 + (st.bump - st.pos) * PXM;
      if (bx > -60 && bx < W + 60) { ctx.fillStyle = '#e9b44c'; ctx.beginPath(); ctx.ellipse(bx, H * 0.915, 30, 8, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#2a2d30'; for (let i = -2; i <= 2; i += 2) ctx.fillRect(bx + i * 9 - 3, H * 0.915 - 6, 6, 6); }
    }

    function frame(ts) {
      const dt = Math.min(0.05, (ts - st.last) / 1000 || 0); st.last = ts; st.t += dt;
      if (st.t < crank) { draw(); st.raf = requestAnimationFrame(frame); return; }   /* le démarreur tourne encore */
      if (crank > 1) fire('crank', 'Il faut insister au démarreur avant qu’elle parte.');
      const x = clamp(st.rpm / v.rpmMax, 0.2, 1);
      st.hes = Math.max(0, st.hes - dt); st.hang = Math.max(0, st.hang - dt);
      /* mesure d'air faussée : le moteur hésite à la remise des gaz, puis donne des à-coups à mi-régime */
      const jerk = s.h('debitmetre') && st.thr && !st.brk && (st.hes > 0 || (x > 0.38 && x < 0.62 && Math.sin(st.t * 13) > 0.2));
      let a; st.slip = false;
      if (st.brk) a = -(s.h('plaquettes') ? v.vmax / 11 : v.vmax / 5);
      else if (st.thr) {
        let m = mt(x) / ref(x);
        if (jerk) m *= st.hes > 0 ? 0.15 : 0.6;
        if (s.h('embrayage') && st.g >= 2 && x > 0.4) { m *= 0.4; st.slip = true; }
        a = v.vmax / 7 * ([1, 0.7, 0.5, 0.36, 0.26][st.g] * m - 0.26 * (st.v / v.vmax) ** 2);
      } else a = -v.vmax / 45 * (s.h('etrier') ? 2.6 : 1) - (st.v / v.vmax) ** 2 * v.vmax / 20;   /* un frein qui reste serré retient en roue libre */
      st.v = Math.max(0, st.v + a * dt);
      st.pos += st.dir * st.v / 3.6 * dt;
      if (st.g < 4 && st.v / tops[st.g] > 0.93) st.g++;
      while (st.g > 0 && st.v / tops[st.g - 1] < 0.55) st.g--;
      let rpm = Math.max(idle, st.v / tops[st.g] * v.rpmMax);
      if (st.thr && st.v < 6) rpm = Math.max(rpm, idle * 2);
      if (st.slip) rpm = Math.min(v.rpmMax * 0.98, rpm * 1.3);
      const still = st.v < 1 && !st.thr;
      if (still && s.h('injection')) rpm = idle * (1 + 0.28 * Math.sin(st.t * 4));
      if (still && s.h('egr')) rpm = idle * (1 - 0.34 * Math.pow(Math.max(0, Math.sin(st.t * 2.1)), 3));
      if (still && s.h('prise_air')) rpm *= 1.55;
      if (still && st.hang > 0) rpm = Math.max(rpm, idle * 2.3);
      st.rpm += (rpm - st.rpm) * Math.min(1, dt * 7);
      snd.update({ rpm: st.rpm, thr: jerk ? 0.2 : st.thr, rough: Math.max((st.thr ? 1 : 0.3) * clamp(rj(x) / 0.07, 0, 1), still && s.h('egr') ? 0.55 : 0), speed: st.v, brake: st.brk });
      if (st.thr !== st.pthr) {
        if (s.h('support_moteur')) SFX.play('clunk');
        if (st.thr && s.h('debitmetre')) st.hes = 0.4;
      }
      if (st.thr && !st.pthr && st.v > 8 && s.h('kit_chaine')) SFX.play('chain');
      st.pthr = st.thr;

      const add = (k, c, need) => { if (c && !st.seen[k]) { st.tm[k] = (st.tm[k] || 0) + dt; if (st.tm[k] >= need) fire(k); } };
      add('idle', still, 2.5); add('accel', st.thr && x > 0.45 && st.v > 10, 1.5); add('high', st.thr && x > 0.8, 1);
      add('cruise', st.v > 0.5 * v.vmax, 2.5); add('brake', st.brk && st.v > 30, 0.7); add('slip', st.slip, 0.8);

      /* bosse */
      if ((st.bump - st.pos) * st.dir <= 0) {
        st.bobV = st.v > 20 ? -70 : -22; st.bump = st.pos + st.dir * 260;
        if (st.v > 2) SFX.play('bump', { bounce: s.h('amortisseurs'), soft: st.v <= 20 });
        if (st.v > 2 && s.h('direction')) SFX.play('knock', { low: v.type === 'moto', delay: 0.03 });
        if (st.v > 20) fire('bump'); else if (st.v > 2) toast('Bosse passée trop doucement pour juger : reprenez-la à plus de 20 km/h.');
      }
      const damp = s.h('amortisseurs') ? 2.2 : 15;
      st.bobV += (-140 * st.bob - damp * st.bobV) * dt; st.bob += st.bobV * dt;

      /* température */
      if (v.cool === 'eau') {
        let dT = (90 - st.T) * 0.22;
        if (heat.includes('always') && st.T > 78) dT = 1.9;
        if (heat.includes('load')) dT = Math.max(dT, 0.9 + 2.2 * st.v / v.vmax);
        if (heat.includes('stop')) { if (st.v < 10 && st.T > 84) dT = 2.3; else if (st.v > 30 && st.T > 90) dT = -3.2; }
        st.T = clamp(st.T + dT * dt, 40, 121); st.maxT = Math.max(st.maxT, st.T);
        if (st.T > 112 && !st.red) { st.red = true; SFX.play('steam'); fire('hot', st.v < 10 ? 'L’aiguille de température entre dans le rouge, véhicule à l’arrêt.' : `L’aiguille de température entre dans le rouge en roulant à ${Math.round(st.v / 10) * 10} km/h.`); }
        if (st.red && st.T < 98 && st.v > 30) fire('cool', 'Dès qu’on reprend de la vitesse, la température redescend à la normale.');
        lights.temp = st.T > 110;
        el('h-t').textContent = Math.round(st.T); el('h-tb').style.width = clamp((st.T - 50) / 75 * 100, 0, 100) + '%';
      }
      lights.huile = s.h('huile') && still;
      if (lights.moteur && st.t > 1.2) fire('mil', 'Voyant moteur allumé au tableau de bord.');
      Object.keys(lights).forEach(k => el('l-' + k).classList.toggle('on', !!lights[k]));

      /* affichage */
      st.wa += st.v / 3.6 / 0.31 * dt * 57.3;
      wheels.forEach(w => spin(w, st.wa));
      const shake = (still && (s.lame || s.h('support_moteur')) ? Math.sin(st.t * 60) * 1.2 : 0) + (st.brk && st.v > 20 && s.h('disques') ? Math.sin(st.t * 45) * 2 : 0)
        + (st.v > 0.5 * v.vmax && s.h('equilibrage') ? Math.sin(st.t * 70) * 1.3 : 0);
      const pitch = st.brk && st.v > 5 ? 1.2 : st.thr ? (jerk ? -0.1 : -0.8) : 0;
      svg.style.transform = `translate(${shake.toFixed(1)}px, ${st.bob.toFixed(1)}px) rotate(${pitch}deg) scaleX(${st.dir})`;
      el('h-v').textContent = Math.round(st.v); el('h-rpm').textContent = th(Math.round(st.rpm / 50) * 50);
      el('h-g').textContent = st.v < 1 ? 'N' : st.g + 1; el('h-rb').style.width = clamp(st.rpm / v.rpmMax * 100, 0, 100) + '%';
      draw();
      st.raf = requestAnimationFrame(frame);
    }
    st.raf = requestAnimationFrame(frame);

    function cleanup() {
      cancelAnimationFrame(st.raf); snd.stop();
      document.removeEventListener('keydown', key); document.removeEventListener('keyup', key);
      const lines = st.notes.slice();
      if (v.cool === 'eau' && !st.red && st.t > 15) lines.push(`Température d’eau : stable, ${Math.round(st.maxT)} °C au plus haut.`);
      if (!lines.length) lines.push('Essai trop court pour conclure quoi que ce soit.');
      log('Essai routier', lines);
    }
  }

  /* ───────── banc de puissance ───────── */
  function openDyno() {
    if (!startCheck('Banc de puissance')) return;
    const j = S.cur, v = V(j), ref = refTq(v);
    const W = 760, H = 390, L = 46, R = 52, T = 14, CH = 236, AY = 280, AH = 76;
    const xs = []; for (let i = 0; i <= 80; i++) xs.push(0.2 + i * 0.01);
    const refT = xs.map(ref), refP = xs.map((x, i) => refT[i] * x * v.rpmMax / 7023);
    const pMax = Math.ceil(Math.max(...refP) * 1.15 / 20) * 20, tMax = Math.ceil(Math.max(...refT) * 1.6 / 20) * 20;
    let run = null, raf = 0, wa = 0;
    const idle = v.rpmMax * 0.14, s0 = sim(j), crank = s0.h('pompe_essence') ? 1.7 : 0.55;
    SFX.play('start', crank);
    const snd = SFX.engine(v, sndOf(s0, crank));
    snd.update({ rpm: idle, thr: false });

    openModal(`<div class="dyno">
      <div class="dyno-top">
        <div class="dyno-veh">${vehSVG(v)}<div class="rollers"><i></i><i></i></div></div>
        <div class="dyno-info"><p class="kicker">Banc de puissance</p><h2>${v.name}</h2>
          <p id="d-status">Véhicule sanglé sur les rouleaux. Données constructeur en pointillés : ${v.power} ch.</p></div>
      </div>
      <canvas id="dc"></canvas>
      <div class="legend"><span class="lp">Puissance (ch)</span><span class="lt">Couple (Nm)</span><span class="la">Richesse (AFR)</span><span class="lr">Données constructeur</span></div>
      <div class="row"><button class="primary" id="d-run" data-focus>Lancer la mesure</button><button data-act="close">Retour à l’atelier</button><button class="snd" data-act="sound" aria-pressed="${S.sound}">${soundLabel()}</button></div>
    </div>`, 'wide', { cleanup: () => { cancelAnimationFrame(raf); snd.stop(); } });

    const cv = $('#dc'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const X = x => L + (x - 0.2) / 0.8 * (W - L - R), YP = p => T + CH - p / pMax * CH, YT = t => T + CH - t / tMax * CH, YA = a => AY + AH - (a - 10) / 7 * AH;
    const wheels = $$('.dyno-veh .wheel'), driven = v.drive === 'awd' ? wheels : [wheels[v.type === 'auto' && v.drive !== 'rwd' ? 1 : 0]];

    function line(ys, Y, col, n, dash) {
      ctx.strokeStyle = col; ctx.lineWidth = dash ? 1.5 : 2.5; ctx.setLineDash(dash ? [5, 5] : []); ctx.lineJoin = 'round'; ctx.beginPath();
      for (let i = 0; i < n; i++) { const px = X(xs[i]), py = Y(ys[i]); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    function draw(n) {
      ctx.clearRect(0, 0, W, H);
      ctx.font = '11px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 1; ctx.fillStyle = '#93a0a7';
      for (let r = Math.ceil(0.2 * v.rpmMax / 1000) * 1000; r <= v.rpmMax; r += 1000) {
        const px = X(r / v.rpmMax); ctx.beginPath(); ctx.moveTo(px, T); ctx.lineTo(px, T + CH); ctx.moveTo(px, AY); ctx.lineTo(px, AY + AH); ctx.stroke();
        ctx.textAlign = 'center'; ctx.fillText(th(r), px, AY + AH + 14);
      }
      for (let i = 0; i <= 4; i++) {
        const y = T + CH - i / 4 * CH; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(W - R, y); ctx.stroke();
        ctx.textAlign = 'right'; ctx.fillStyle = '#f0a368'; ctx.fillText(Math.round(pMax * i / 4), L - 8, y);
        ctx.textAlign = 'left'; ctx.fillStyle = '#7cc4ba'; ctx.fillText(Math.round(tMax * i / 4), W - R + 8, y);
      }
      ctx.fillStyle = 'rgba(111,191,130,.16)'; ctx.fillRect(L, YA(13.5), W - L - R, YA(12.5) - YA(13.5));
      ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.strokeRect(L, AY, W - L - R, AH);
      ctx.fillStyle = '#93a0a7'; ctx.textAlign = 'right';
      [11, 13, 15, 17].forEach(a => ctx.fillText(a, L - 8, YA(a)));
      ctx.textAlign = 'left'; ctx.fillText('pauvre', W - R + 6, AY + 8); ctx.fillText('riche', W - R + 6, AY + AH - 8);
      ctx.textAlign = 'center'; ctx.fillText('tr/min', W / 2, H - 6);
      line(refP, YP, 'rgba(240,138,60,.6)', xs.length, true); line(refT, YT, 'rgba(95,179,168,.6)', xs.length, true);
      if (run && n > 1) {
        line(run.P, YP, '#f08a3c', n); line(run.T, YT, '#5fb3a8', n);
        line(run.A.map(a => clamp(a, 10, 17)), YA, '#f2c14e', n);
      }
    }
    draw(0);

    $('#d-run').addEventListener('click', () => {
      const s = sim(j), mt = measTq(j), parts = act(j).map(P);
      const rj = x => Math.max(0, ...parts.filter(p => p.id !== 'bobine').map(p => p.jit ? p.jit(x) : 0));
      j.actions++; j.warm = true;
      const Tq = xs.map((x, i) => mt(x) * (1 + jitAmp(j, x) * (hash(j.seed + j.actions, i) * 2 - 1)));
      run = { T: Tq, P: Tq.map((t, i) => t * xs[i] * v.rpmMax / 7023), A: xs.map((x, i) => afrAt(j, x) + (hash(j.seed, 200 + i) - 0.5) * 0.24 + jitAmp(j, x) * 6 * (hash(j.seed, 300 + i) - 0.5)) };
      $('#d-run').disabled = true; $('#d-status').textContent = 'Mesure en cours…';
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / 4200), n = Math.max(2, Math.round(p * xs.length));
        wa += 14 + p * 34; driven.forEach(w => spin(w, wa));
        const xn = xs[n - 1], flare = s.h('embrayage') && xn > 0.5 ? 1 + 0.09 * Math.max(0, Math.sin(now / 90)) : 1;
        if (p < 1) snd.update({ rpm: xn * v.rpmMax * flare, thr: true, rough: clamp(rj(xn) / 0.07, 0, 1) });
        else snd.update({ rpm: idle, thr: false, glide: 0.5 });
        $('#d-status').textContent = `Mesure en cours… ${th(Math.round(xs[n - 1] * v.rpmMax / 100) * 100)} tr/min`;
        draw(n);
        if (p < 1) { raf = requestAnimationFrame(step); return; }
        const iP = run.P.indexOf(Math.max(...run.P)), iR = refP.indexOf(Math.max(...refP));
        const pct = i => { const d = Math.round((mt(xs[i]) / refT[i] - 1) * 100); return d >= -2 ? 'conforme' : d + ' %'; };
        const afr = i => nf((run.A[i - 1] + run.A[i] + run.A[i + 1]) / 3);
        const rough = Math.max(...xs.map(x => jitAmp(j, x)));
        const lines = [
          `Puissance maxi : <b>${Math.round(run.P[iP])} ch</b> à ${th(Math.round(xs[iP] * v.rpmMax / 100) * 100)} tr/min <i>(constructeur : ${v.power} ch à ${th(Math.round(xs[iR] * v.rpmMax / 100) * 100)})</i>`,
          `Couple maxi : <b>${Math.round(Math.max(...run.T))} Nm</b> <i>(constructeur : ${Math.round(Math.max(...refT))} Nm)</i>`,
          `Écart au constructeur : <b>${pct(10)}</b> à bas régime, <b>${pct(40)}</b> à mi-régime, <b>${pct(76)}</b> à haut régime`,
          `Richesse (AFR) : <b>${afr(8)}</b> en bas, <b>${afr(40)}</b> au milieu, <b>${afr(76)}</b> en haut <i>(cible 12,5 à 13,5)</i>`,
          `Allure de la courbe : <b>${rough > 0.03 ? 'en dents de scie' : 'lisse'}</b>${s.h('embrayage') ? ', couple raboté en plateau' : ''}`
        ];
        if (v.cool === 'eau') { const hot = parts.some(p => p.heat === 'always' || p.heat === 'load'); lines.push(`Température d’eau en fin de passage : <b>${hot ? 117 : 93} °C</b> <i>(sous la soufflerie du banc, réf. 100 °C au plus)</i>`); }
        parts.filter(p => p.dyno).forEach(p => lines.push(`À l’oreille : ${p.dyno}`));
        log('Banc de puissance', lines);
        $('#d-status').innerHTML = lines.slice(0, 4).join('<br>') + '<br><small>Le détail est noté dans le carnet.</small>';
        $('#d-run').disabled = false; $('#d-run').textContent = 'Refaire un passage';
      };
      raf = requestAnimationFrame(step);
    });
  }

  /* ───────── aide & intro ───────── */
  const showManual = () => openModal(`<p class="kicker">À garder sous le coude</p><h2>Manuel d’atelier</h2><div class="manual">${MANUAL}</div><div class="row"><button class="primary" data-act="close">Refermer</button></div>`, 'wide manualsheet');
  function intro() {
    S.intro = true; save();
    openModal(`<p class="kicker">Bienvenue chez</p><h2>Panne &amp; Cie</h2>
      <p class="big">Des clients vous confient leur auto ou leur moto, avec une panne qu’ils décrivent comme ils peuvent. À vous de mener l’enquête.</p>
      <ol class="steps">
        <li><b>Observez.</b> Cliquez sur le véhicule pour inspecter ses pièces, démarrez le moteur sur place, partez en essai routier, passez-la au banc de puissance, sortez le multimètre. Et tendez l’oreille : bien des pannes s’entendent.</li>
        <li><b>Recoupez.</b> Tout est noté dans le carnet d’atelier. Le manuel vous aide à interpréter les mesures.</li>
        <li><b>Réparez.</b> Ne changez que la pièce coupable : une pièce saine remplacée reste à votre charge.</li>
      </ol>
      <p>Aucun chrono, aucune pénalité de temps. Prenez un café et réfléchissez.</p>
      <div class="row"><button class="primary" data-act="close" data-focus>Ouvrir le garage</button></div>`);
  }

  /* ───────── événements ───────── */
  document.addEventListener('click', e => {
    SFX.unlock();
    const b = e.target.closest('[data-act]');
    if (!b) { if (e.target === modal && !modalLocked) closeModal(); return; }
    const [a, arg] = b.getAttribute('data-act').split(':');
    if (a === 'close') return closeModal();
    if (a === 'sound') {
      S.sound = !S.sound; SFX.setOn(S.sound); save();
      $$('[data-act="sound"]').forEach(x => { x.textContent = soundLabel(); x.setAttribute('aria-pressed', S.sound); });
      if (S.sound) SFX.play('beep');
      return;
    }
    if (a === 'manual') return showManual();
    if (a === 'take') { S.cur = S.waiting.splice(+arg, 1)[0]; ui.sys = null; ui.open = false; ui.anim = null; window.scrollTo(0, 0); return render(); }
    if (a === 'buy') return buy(arg);
    if (a === 'reset') {
      return openModal(`<h2>Tout recommencer ?</h2><p class="big">Vos étoiles, votre caisse et votre outillage seront remis à zéro.</p><div class="row"><button data-act="close" data-focus>Non, je garde mon garage</button><button class="danger" data-act="reset2">Oui, repartir de zéro</button></div>`);
    }
    if (a === 'reset2') { const snd = S.sound; S = fresh(); S.sound = snd; closeModal(true); render(); return intro(); }
    if (!S.cur) return;
    if (a === 'sys') {
      ui.sys = arg;
      if (INSIDE.includes(arg) && !ui.open) { ui.open = true; ui.anim = 'open'; SFX.play('hood'); }
      return render();
    }
    if (a === 'hood') {
      ui.open = !ui.open; ui.anim = ui.open ? 'open' : 'close';
      if (!ui.open && INSIDE.includes(ui.sys)) ui.sys = null;
      SFX.play('hood');
      return render();
    }
    if (a === 'insp') return inspect(arg);
    if (a === 'fix') return fix(arg);
    if (a === 'tool') return useTool(arg);
    if (a === 'deliver') return deliver();
    if (a === 'giveup') {
      return openModal(`<h2>Passer la main ?</h2><p class="big">Le véhicule part chez un confrère. Pas d’étoile, pas de facture, pas de rancune.</p><div class="row"><button data-act="close" data-focus>Je continue à chercher</button><button class="danger" data-act="giveup2">Passer la main</button></div>`);
    }
    if (a === 'giveup2') { S.cur = null; return closeModal(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden && !modalLocked) return closeModal();
    const z = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.zone');
    if (z) { e.preventDefault(); z.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });

  render();
  if (!S.intro) intro();
})();
