/* Panne & Cie — silhouettes des véhicules.
   Chaque dessin tient dans un repère 400 × 180, avant à droite, sol à y = 172.
   VEHART.inner(v, o) rend le dessin ; VEHART.geo(v) donne les repères utiles aux zones cliquables. */
const VEHART = (() => {
  const INK = '#17191b', GLASS = '#cfe9ee', CHROME = '#c9ced2', STEEL = '#8f979d', DARK = '#474e54', BLACK = '#26282b', LAMP = '#ffe7a0', RED = '#e2463c', SHADE = 'rgba(0,0,0,.24)', SEAT = ' stroke="rgba(255,255,255,.17)" stroke-width="1" stroke-linejoin="round"';
  const n1 = x => +x.toFixed(1);
  const ln = (x1, y1, x2, y2, col, w, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
  const pa = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
  const st = (d, col, w, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  const rc = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${extra}/>`;
  const ci = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${extra}/>`;
  const shadow = (x0, x1) => `<ellipse cx="${(x0 + x1) / 2}" cy="173" rx="${(x1 - x0) / 2 + 4}" ry="5.5" fill="rgba(0,0,0,.28)"/>`;
  const arc = (cx, cy, r, a0, a1) => { const p = a => `${n1(cx + r * Math.cos(a * Math.PI / 180))},${n1(cy + r * Math.sin(a * Math.PI / 180))}`; return `M${p(a0)} A${r},${r} 0 0 1 ${p(a1)}`; };

  /* Roue : le groupe .wheel tourne autour de data-cx / data-cy pendant les essais. */
  function wheel(cx, cy, r, o = {}) {
    const kind = o.kind || 'alloy', n = o.n || 5, ri = r - (o.tyre || 10);
    const pt = (a, d) => `${n1(cx + Math.cos(a) * d)},${n1(cy + Math.sin(a) * d)}`;
    const rays = (m, r0, r1) => [...Array(m)].map((_, i) => `M${pt(i * 2 * Math.PI / m, r0)} L${pt(i * 2 * Math.PI / m, r1)}`).join(' ');
    const dots = (m, d, rr, fill) => [...Array(m)].map((_, i) => `<circle cx="${pt(i * 2 * Math.PI / m, d).split(',')[0]}" cy="${pt(i * 2 * Math.PI / m, d).split(',')[1]}" r="${rr}" fill="${fill}"/>`).join('');
    let s = ci(cx, cy, r, INK);
    if (kind === 'alloy') s += ci(cx, cy, ri, o.rim || '#cfd4d8') + st(rays(n, 0, ri - 1), o.sp || '#7d868d', o.sw || 5) + ci(cx, cy, 5, '#5d656b');
    else if (kind === 'spoke') s += ci(cx, cy, ri, '#2c3135', ` stroke="${o.rim || CHROME}" stroke-width="2.5"`) + st(rays(n, 3, ri - 1), o.rim || CHROME, o.sw || 3.5) + ci(cx, cy, 6, '#8f979d');
    else if (kind === 'cap') s += ci(cx, cy, ri, '#d5d9dc', ' stroke="#9aa2a8" stroke-width="1.5"') + dots(n, ri * 0.7, 2.2, '#6c747a') + ci(cx, cy, ri * 0.34, '#c2c7cb', ' stroke="#9aa2a8" stroke-width="1.5"') + ci(cx, cy, 2.5, '#6c747a');
    else if (kind === 'steel') s += ci(cx, cy, ri, o.rim || '#aeb5ba', ' stroke="rgba(0,0,0,.25)" stroke-width="1.5"') + dots(n, ri * 0.66, 2.4, '#3a4046') + ci(cx, cy, ri * 0.36, '#e3e6e8', ' stroke="#8f979d" stroke-width="1.2"') + st(rays(3, 0, 2.5), '#6c747a', 1.5);
    else if (kind === 'cast') s += ci(cx, cy, ri, 'none', ` stroke="${o.rim || CHROME}" stroke-width="3"`) + st(rays(n, 5, ri - 1), o.rim || CHROME, o.sw || 2.5) + ci(cx, cy, o.disc || 13, 'none', ' stroke="#8f979d" stroke-width="3"') + ci(cx, cy, 5, '#5d656b');
    else s += ci(cx, cy, ri, 'none', ` stroke="${o.rim || CHROME}" stroke-width="2.6"`) + st(rays(18, 4, ri - 1), '#aeb5ba', 0.9) + st(`M${pt(0.5, ri - 1)} L${pt(0.5, ri - 6)}`, '#3a4046', 2.4) + ci(cx, cy, o.hub || 6, '#8f979d', ' stroke="#5d656b" stroke-width="1.5"');
    return `<g class="wheel" data-cx="${cx}" data-cy="${cy}">${s}</g>`;
  }
  const lidAttr = (o, tank, a, org) => ` class="lid${tank ? ' tank' : ''}${o.open ? ' open' : ''}${o.anim ? ' a-' + o.anim : ''}"${a || org ? ` style="${a ? `--a:${a}deg;` : ''}${org ? `transform-origin:${org}` : ''}"` : ''}`;
  const fins = (x, y, w, h, n, col = '#7d868d') => st([...Array(n)].map((_, i) => `M${x},${n1(y + (i + 0.5) * h / n)} h${w}`).join(' '), col, 1.6);

  /* ───────── autos ─────────
     out : contour haut de la caisse, de l'arrière bas à l'avant bas (les passages de roue sont ajoutés).
     hinge / tip : charnière et pointe du capot ; lid : le capot lui-même ; gap : la baie moteur. */
  const CARS = {
    cleo: c => ({ // petite citadine ronde, 3 portes
      wr: 106, wf: 294, r: 28, yb: 141, x0: 42, x1: 362, wh: { kind: 'cap', n: 8 }, pipe: [30, 134],
      out: 'M42,141 L41,114 Q41,100 50,90 L74,58 C84,43 108,41 158,41 C208,41 230,47 248,61 L284,91 L334,99 Q360,103 362,123 L362,141',
      trim: pa('M90,62 C98,50 116,48 158,48 C204,48 222,52 238,64 L268,90 L86,90 Q78,90 82,82 Z', GLASS) + rc(176, 47, 8, 44, 0, c) +
        st('M180,92 V136 M270,92 Q272,116 266,124', SHADE, 2) + rc(190, 100, 16, 4, 2, 'rgba(0,0,0,.3)') +
        st('M140,120 H256', 'rgba(0,0,0,.3)', 3.5) + pa('M337,103 Q356,105 360,118 Q346,117 339,111 Z', LAMP) + rc(41, 104, 7, 17, 3, RED) +
        rc(40, 128, 14, 8, 3, 'rgba(0,0,0,.25)') + rc(350, 128, 13, 8, 3, 'rgba(0,0,0,.25)'),
      hinge: [285, 91.5], tip: [334, 99], nose: 362,
      lid: 'M285,91.5 L334,99 Q359.6,103 361.6,121 L356,121 Q354,108 332,105 L285,98 Z', gap: 'M287,95 L333,102.5 Q352,105 357,116'
    }),
    golfe: c => ({ // compacte moderne, arrière droit et gros montant
      wr: 100, wf: 300, r: 30, yb: 140, x0: 42, x1: 373, wh: { kind: 'alloy', n: 5 }, pipe: [28, 132],
      out: 'M42,140 L42,110 Q42,98 48,90 L70,52 Q75,44 89,44 L232,44 Q248,44 260,54 L298,86 L350,95 Q372,100 373,120 L373,140',
      trim: pa('M114,51 L234,51 Q247,51 256,59 L286,85 L102,85 Z', GLASS) + rc(188, 50, 8, 36, 0, c) +
        st('M192,86 V136 M104,86 Q104,102 112,110', SHADE, 2) + rc(202, 96, 16, 4, 2, 'rgba(0,0,0,.3)') + rc(120, 96, 16, 4, 2, 'rgba(0,0,0,.3)') +
        pa('M352,98 Q368,101 370,113 L354,110 Z', LAMP) + pa('M42,98 L52,96 L52,110 L42,112 Z', RED) + st('M142,133 L258,133', 'rgba(0,0,0,.25)', 3) +
        st('M74,48 L60,44', BLACK, 3),
      hinge: [299, 86.5], tip: [350, 95], nose: 373,
      lid: 'M299,86.5 L350,95 Q371,99.5 372.6,118 L367,118 Q365,104.5 348,101 L299,93 Z', gap: 'M301,90 L349,98.5 Q364,101.5 368,113'
    }),
    cinq: c => ({ // petite anguleuse des années 80, boucliers et flancs gris
      wr: 112, wf: 286, r: 26, yb: 141, gapR: 5, x0: 52, x1: 350, wh: { kind: 'steel', n: 8 }, pipe: [40, 136],
      out: 'M56,141 L54,114 L86,58 Q90,52 100,52 L208,52 Q218,52 224,58 L254,91 L334,98 Q346,99 347,110 L348,141',
      trim: pa('M101,59 L206,59 Q214,59 219,64 L243,90 L83,90 Z', GLASS) + rc(166, 58, 7, 33, 0, c) +
        st('M169.5,91 V117 M250,92 V117', SHADE, 2) + rc(180, 100, 14, 4, 2, 'rgba(0,0,0,.3)') +
        rc(143, 118, 112, 15, 2, '#6b7379') + rc(48, 120, 33, 14, 3, '#6b7379') + rc(318, 119, 35, 15, 3, '#6b7379') +
        rc(336, 101, 10, 11, 1.5, LAMP) + rc(337, 113, 9, 4, 1, '#f0a040') + pa('M57,112 L67,94 L72,96 L62,114 Z', RED) +
        st('M262,95 L330,101', 'rgba(0,0,0,.16)', 1.5),
      hinge: [255, 91.5], tip: [334, 98], nose: 347, a: -52,
      lid: 'M255,91.5 L334,98 Q346,99 346.6,109 L341.6,109 Q341,104 333,103.6 L255,97.5 Z', gap: 'M257,95 L333,101.5 Q341,102.5 342,108'
    }),
    pattes: c => ({ // toit en arc, capot plongeant, ailes rapportées, phare sur tige
      wr: 98, wf: 300, r: 27, yb: 141, gapR: 5, x0: 34, x1: 360, wh: { kind: 'steel', n: 6, rim: '#e6dfcc', tyre: 8 }, pipe: [28, 136],
      out: 'M44,141 Q42,116 58,92 Q86,48 136,42 L204,42 Q212,42 216,50 L236,88 Q298,94 346,120 L350,141',
      trim: st('M88,60 Q108,45 136,44.5 L203,44.5', '#5a5f55', 5) +
        pa('M124,51 L162,51 L162,86 L108,86 Q110,63 124,51 Z', GLASS) + pa('M168,51 L204,51 L224,86 L168,86 Z', GLASS) + pa('M100,63 Q88,73 84,86 L100,86 Z', GLASS) +
        st('M165,88 V136 M229,90 V136 M104,88 V110', SHADE, 2) + st('M246,96 Q298,102 338,124', 'rgba(0,0,0,.2)', 1.5) +
        st('M250,104 v11 M257,105 v11 M264,106 v11', 'rgba(0,0,0,.28)', 2) +
        rc(32, 128, 16, 5, 2, CHROME) + rc(346, 131, 16, 5, 2, CHROME) + ci(47, 110, 4, RED),
      hinge: [237, 88.5], tip: [346, 120], nose: 350, a: -44,
      hit: 'M231,82 L298,88 L352,114 L354,128 L318,108 L290,104 L231,101 Z',
      lid: 'M237,88.5 Q298,94 346,120 L343,125.5 Q297,100.5 237,95 Z', gap: 'M239,92.5 Q297,97.5 343,122.5',
      front: pa('M254,141 Q258,106 300,106 Q340,106 353,137 L353,141 L331.6,141 A32,32 0 0 0 268.4,141 Z', c, ' stroke="rgba(0,0,0,.3)" stroke-width="1.2" stroke-linejoin="round"') +
        ln(331, 106, 329, 111, STEEL, 3) + ci(333, 99, 8.5, LAMP, ` stroke="${STEEL}" stroke-width="2.2"`),
      over: pa('M60,141 Q62,108 98,108 Q134,108 138,141 L128,141 Q122,127 98,127 Q74,127 68,141 Z', c, ' stroke="rgba(0,0,0,.3)" stroke-width="1.2" stroke-linejoin="round"')
    }),
    break: c => ({ // long break familial, hayon droit, barres de toit
      wr: 94, wf: 302, r: 30, yb: 140, x0: 20, x1: 378, wh: { kind: 'spoke', n: 7, sw: 3 }, pipe: [8, 132],
      out: 'M22,140 L21,104 Q21,96 25,88 L36,54 Q39,45 52,44 L214,41 Q232,41 246,52 L302,88 L354,96 Q376,100 377,120 L377,140',
      trim: st('M56,37 H210 M70,37 V43 M196,37 V41', '#4a5157', 3) +
        pa('M54,51 L214,48 Q230,48 242,57 L288,87 L43,87 Z', GLASS) + rc(98, 46, 8, 42, 0, c) + rc(188, 46, 8, 42, 0, c) +
        st('M102,88 V112 M192,88 V136', SHADE, 2) + rc(202, 97, 16, 4, 2, 'rgba(0,0,0,.3)') + rc(112, 97, 16, 4, 2, 'rgba(0,0,0,.3)') +
        pa('M340,100.5 L356,102.5 Q370,105 373,117 L352,112 Z', LAMP) + pa('M23,92 L34,58 L40,59 L31,94 Z', RED) +
        st('M136,133 L262,133', 'rgba(0,0,0,.25)', 3) + rc(20, 124, 12, 10, 3, 'rgba(0,0,0,.25)'),
      hinge: [303, 88.5], tip: [354, 96], nose: 377, a: -57,
      lid: 'M303,88.5 L354,96 Q375,100 376.6,118 L371,118 Q369,105 352,102 L303,95 Z', gap: 'M305,92 L353,99.5 Q367,102 371.6,113'
    }),

    /* ── les raretés ── */
    impresa: c => ({ // berline de rallye : trois volumes, grand aileron, prise d'air de capot, jantes dorées
      wr: 98, wf: 300, r: 29, yb: 140, x0: 26, x1: 373, wh: { kind: 'spoke', n: 6, sw: 4, rim: '#c9a23a' }, pipe: [12, 132],
      out: 'M28,140 L27,112 Q27,100 36,96 L84,90 L122,54 Q130,46 144,46 L226,46 Q242,46 254,56 L290,88 L344,96 Q370,100 372,122 L372,140',
      trim: st('M42,95 L40,75 M72,91 L70,75', c, 4) + st('M30,73 L80,70', c, 6.5) +
        pa('M130,58 Q136,53 144,53 L226,53 Q238,53 248,61 L276,87 L98,87 Z', GLASS) + rc(184, 52, 8, 36, 0, c) +
        st('M188,88 V136 M102,89 Q102,104 112,112', SHADE, 2) + rc(198, 97, 16, 4, 2, 'rgba(0,0,0,.3)') + rc(116, 97, 16, 4, 2, 'rgba(0,0,0,.3)') +
        pa('M346,99 Q364,102 368,114 L350,111 Z', LAMP) + ci(362, 126, 4, '#f4f1e4', ' stroke="rgba(0,0,0,.3)" stroke-width="1"') + rc(27, 100, 8, 12, 2, RED) +
        st('M138,134 L260,134', 'rgba(0,0,0,.3)', 4) + rc(64, 138, 6, 12, 1, '#2a2d30') + rc(334, 138, 6, 12, 1, '#2a2d30'),
      hinge: [291, 88.5], tip: [344, 96], nose: 372,
      lid: 'M291,88.5 L344,96 Q369.6,100 371.6,120 L366,120 Q364,105 342,102 L291,95 Z', gap: 'M293,92 L343,99.5 Q359,102 366,115',
      hoodX: pa('M302,90.3 Q315,80 331,94.4 Z', c, ' stroke="rgba(0,0,0,.3)" stroke-width="1" stroke-linejoin="round"') + st('M324,87.5 L330,92.6', '#14181a', 2.6)
    }),
    mustang: c => ({ // coupé américain des années 60 : capot interminable, pavillon fuyant, chromes
      wr: 96, wf: 296, r: 29, yb: 140, x0: 16, x1: 382, wh: { kind: 'spoke', n: 5, sw: 5.5, rim: '#d9dde0' }, pipe: [6, 134],
      out: 'M24,140 L22,112 Q22,100 30,97 L58,94 L150,54 Q158,50 170,50 L212,50 Q224,50 232,58 L258,88 L352,92 Q372,93 374,104 L376,140',
      trim: pa('M168,57 L210,57 Q219,57 225,63 L246,87 L152,87 L152,65 Q157,57 168,57 Z', GLASS) +
        st('M128,71 L143,64.5 M125,78 L143,70 M122,85 L143,76', 'rgba(0,0,0,.32)', 2.6) + pa('M130,100 L140,100 L140,117 L130,112 Z', 'rgba(0,0,0,.4)') +
        st('M40,106 L364,101', 'rgba(0,0,0,.16)', 1.5) + st('M152,88 V134 M250,90 V134', SHADE, 2) + rc(160, 96, 14, 4, 2, CHROME) +
        st('M132,133 L262,133', '#f1ece0', 3) + rc(14, 116, 16, 7, 3, CHROME) + rc(366, 116, 17, 7, 3, CHROME) +
        ci(367, 104, 5.5, LAMP, ` stroke="${CHROME}" stroke-width="1.6"`) + rc(22, 101, 5, 12, 1, RED) + st('M24,104 h1 M24,107 h1 M24,110 h1', '#7a1f1f', 1),
      hinge: [259, 88.5], tip: [352, 92.5], nose: 374, a: -38,
      lid: 'M259,88.5 L352,92.5 Q371,93.5 372.6,104 L367.6,104 Q367,98.5 351,98 L259,94.5 Z', gap: 'M261,92 L351,95.5 Q364,96.5 368,103'
    }),
    rx: c => ({ // coupé en coin, phares escamotables sortis, grande bulle arrière
      wr: 100, wf: 298, r: 28, yb: 141, x0: 28, x1: 374, wh: { kind: 'alloy', n: 7, sw: 3 }, pipe: [14, 135],
      out: 'M32,141 L30,116 Q30,104 40,100 L70,94 L132,60 Q142,54 156,54 L214,54 Q226,54 236,62 L268,90 L346,103 Q368,107 372,124 L372,141',
      trim: st('M34,99 L64,92.5', c, 5.5) + pa('M84,92 L136,63 L148,62 L148,89 Z', GLASS) + pa('M156,61 L212,61 Q222,61 230,68 L252,89 L156,89 Z', GLASS) +
        st('M159,90 V136 M256,92 V136', SHADE, 2) + rc(166, 98, 14, 4, 2, 'rgba(0,0,0,.3)') + st('M66,123 H332', '#2a2d30', 3.2) +
        rc(336, 90.5, 20, 13, 2.5, c, ' stroke="rgba(0,0,0,.3)" stroke-width="1"') + rc(351, 92.5, 5, 9, 1, LAMP) + rc(363, 119, 8, 4, 1, '#f0a040') + rc(30, 106, 7, 10, 2, RED),
      hinge: [269, 90.5], tip: [330, 101], nose: 372, a: -54,
      hit: 'M263,85 L332,96 L336,112 L300,112 L262,104 Z',
      lid: 'M269,90.5 L330,101 L328.6,106.5 L269,96.5 Z', gap: 'M271,94 L327,104'
    }),
    neunelf: c => ({ // sportive à moteur arrière : ligne de toit d'un seul trait, phare rond en bout d'aile, capot moteur à l'arrière
      wr: 104, wf: 296, r: 29, yb: 140, x0: 28, x1: 374, wh: { kind: 'spoke', n: 5, sw: 7, rim: '#d9dde0' }, pipe: [18, 136], rear: true,
      out: 'M36,140 L34,118 Q34,106 44,101 Q108,64 160,51 Q178,46 198,48 Q218,51 230,62 L256,90 Q304,90 340,97 Q364,102 366,120 L368,140',
      trim: pa('M150,60 Q176,53 198,55 Q212,57 220,65 L240,88 L128,88 Q134,68 150,60 Z', GLASS) + rc(170, 54, 5, 35, 0, c) +
        st('M176,90 V134 M246,91 V134', SHADE, 2) + rc(184, 98, 14, 4, 2, 'rgba(0,0,0,.3)') + st('M140,135 H262', '#2a2d30', 4) +
        rc(29, 116, 11, 12, 2, '#2a2d30') + rc(361, 118, 11, 12, 2, '#2a2d30') + rc(34, 105, 6, 9, 2, RED) + rc(363, 110, 5, 5, 1, '#f0a040') +
        ci(352, 105, 7.5, LAMP, ` stroke="${CHROME}" stroke-width="2"`),
      hinge: [94, 77], tip: [51, 99], nose: 34, a: 40, lidO: '100% 0%',
      hit: 'M102,66 L44,92 L38,112 L66,112 L112,86 Z',
      lid: 'M93,75.2 Q70,86.6 51,97 L53.5,102 Q72,92 95.5,80.5 Z', gap: 'M92,80 Q71,90 54,100',
      hoodX: st('M84,82 l2.4,4.6 M77,85.6 l2.4,4.6 M70,89.3 l2.4,4.6 M63,93 l2.4,4.6', 'rgba(0,0,0,.45)', 2)
    })
  };

  function car(v, o) {
    const s = CARS[v.id](v.color), c = v.color, cy = 172 - s.r, R = s.r + (s.gapR || 6), d = Math.sqrt(R * R - (cy - s.yb) ** 2);
    const under = ` L${n1(s.wf + d)},${s.yb} A${R},${R} 0 0 0 ${n1(s.wf - d)},${s.yb} L${n1(s.wr + d)},${s.yb} A${R},${R} 0 0 0 ${n1(s.wr - d)},${s.yb} Z`;
    let hood = '';
    if (o.bay) {
      const [hx, hy] = s.hinge, [tx, ty] = s.tip, ra = (s.a || -62) * Math.PI / 180;
      const px = (tx - hx) * 0.6, py = (ty - hy) * 0.6 + 4;
      const rx = hx + px * Math.cos(ra) - py * Math.sin(ra), ry = hy + px * Math.sin(ra) + py * Math.cos(ra);
      if (o.open) hood += st(s.gap, '#14181a', 6) + `<line class="rod${o.anim ? ' late' : ''}" x1="${n1(hx + px * 1.12)}" y1="${n1(hy + py * 1.12 + 3)}" x2="${n1(rx)}" y2="${n1(ry)}" stroke="#aab1b6" stroke-width="1.6" stroke-linecap="round"/>`;
      hood += `<g${lidAttr(o, false, s.a, s.lidO)}><path d="${s.lid}" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width="1" stroke-linejoin="round"/>${s.hoodX || ''}</g>`;
    } else hood = s.hoodX || '';
    return shadow(s.x0, s.x1) + rc(s.pipe[0], s.pipe[1], 22, 5.5, 2, STEEL) + rc(s.pipe[0] - 1.5, s.pipe[1] - 1, 6, 7.5, 2, '#5d656b') +
      pa(s.out + under, c) + s.trim + hood + (s.front || '') + wheel(s.wr, cy, s.r, s.wh) + wheel(s.wf, cy, s.r, s.wh) + (s.over || '');
  }

  /* ───────── motos ─────────
     back : tout ce qui passe sous le réservoir ; tank : le réservoir (il bascule à l'atelier) ; top : selle, coque, carénage. */
  const chain = (wr, cy, col = '#4a5157', w = 7) => st(`M${wr},${cy - 9} L192,119 M${wr},${cy + 9} L192,131`, '#3a4046', 1.6) + ln(wr, cy, 192, 125, col, w) + ci(wr, cy, 10, 'none', ' stroke="#6c747a" stroke-width="3" stroke-dasharray="2 2"');
  const radiator = pa('M254,84 L262,86 L251,122 L243,120 Z', '#5b646c', ' stroke="#3a4046" stroke-width="1"') + st('M252.5,92 L259.5,94 M250,101 L257,103 M247.5,110 L254.5,112', '#3a4046', 1.5);
  const BIKES = {
    cb: c => ({ // roadster moderne : lignes tendues, pot court, phare anguleux
      wr: 88, wf: 312, r: 36, wh: { kind: 'cast', n: 6, rim: '#9aa2a8', tyre: 8 },
      ex: { hit: 'M152,139 L106,120', a: [110, 121], tag: [56, 308] },
      back: chain(88, 136) + st('M232,110 Q242,138 206,141 L160,141', STEEL, 5) + ln(150, 138, 108, 121, '#5d656b', 15) + ln(142, 133, 118, 123, '#9aa2a8', 4) + ci(106.5, 120.4, 5, '#1d2023') +
        st('M192,124 L172,84 L258,66 L232,128 Z', DARK, 6) + rc(186, 92, 52, 38, 6, '#4a5157') + st('M190,99 H234 M190,105 H234', '#33383d', 2) + ci(208, 121, 13, '#6f777d') + ci(208, 121, 5, '#4a5157') + radiator +
        ln(262, 58, 312, 136, CHROME, 6) + st(arc(312, 136, 40.5, -150, -50), c, 6) + st('M262,58 L252,45 L238,47', '#2a2d30', 4) +
        pa('M262,49 L283,53 L286,59 L266,55 Z', '#2a2d30') + pa('M266,55 L286,59 L287,72 L270,76 Z', LAMP, ' stroke="#33383d" stroke-width="2" stroke-linejoin="round"') +
        pa('M236,74 L262,70 L256,93 L240,90 Z', '#2a2d30') + st('M100,82 L76,100', '#2a2d30', 3),
      tankD: 'M176,82 L194,58 Q198,54 206,54 L240,56 Q256,58 256,70 L252,80 Q214,90 176,82 Z', tc: [216, 72],
      top: pa('M122,82 Q150,75 180,82 L176,93 L126,93 Z', BLACK, SEAT) + pa('M82,62 L128,78 L130,93 L106,88 Z', c) + pa('M92,62 L128,73 L128,80 L98,70 Z', BLACK, SEAT) + rc(79, 60, 7, 5, 1, RED, ' transform="rotate(18 82 62)"')
    }),
    xj: c => ({ // routière des années 90 : demi-carénage et bulle, long pot chromé, quatre-cylindres à ailettes
      wr: 88, wf: 312, r: 36, wh: { kind: 'cast', n: 3, rim: CHROME, sw: 5, tyre: 8 },
      ex: { hit: 'M158,141 L52,118', a: [60, 119.5], tag: [56, 308] },
      back: chain(88, 136, '#8f979d') + st('M190,126 L170,86 L256,68 L236,126', DARK, 5) +
        `<g transform="rotate(12 212 120)">${rc(196, 80, 40, 30, 3, '#b6bcc1')}${fins(197, 82, 38, 26, 5)}${rc(193, 76, 46, 7, 2, '#9aa2a8')}</g>` + rc(184, 106, 56, 26, 8, '#9aa2a8') + ci(204, 120, 10, '#b6bcc1', ' stroke="#7d868d" stroke-width="1.5"') +
        st('M236,100 Q250,134 216,141 L160,141 M228,100 Q240,128 212,134', CHROME, 4.5) + ln(158, 141, 56, 118.6, '#d9dde0', 13) + ln(150, 137, 70, 119.6, '#f1f3f4', 2.5) + ci(53.5, 118, 4.5, '#3a4046') +
        ln(262, 58, 312, 136, CHROME, 6) + st(arc(312, 136, 40.5, -150, -50), c, 6),
      tankD: 'M168,84 Q184,56 232,58 Q250,60 250,74 Q212,92 168,84 Z', tc: [210, 74],
      top: pa('M96,76 Q132,70 172,82 L170,93 L100,91 Z', BLACK, SEAT) + pa('M80,80 L98,76 L104,90 L152,94 L148,103 L104,99 Z', c) + pa('M150,95 L174,94 L170,110 L154,108 Z', c, ' stroke="rgba(0,0,0,.25)" stroke-width="1"') +
        st('M86,72 L112,71', '#2a2d30', 3) + rc(77, 80, 6, 7, 1, RED) +
        pa('M256,44 L268,21 Q272,18 276,23 L288,50 Z', 'rgba(207,233,238,.6)', ' stroke="rgba(255,255,255,.5)" stroke-width="1"') +
        pa('M232,68 L256,44 L288,50 L299,66 L295,85 L270,99 L244,93 Z', c) + pa('M287,58 L299,66 L296,81 L285,78 Z', LAMP, ' stroke="#33383d" stroke-width="1.5" stroke-linejoin="round"') +
        st('M246,56 L236,58', '#2a2d30', 4) + st('M262,45 L254,32', '#2a2d30', 2.5) + `<ellipse cx="252" cy="29" rx="6" ry="4" fill="#2a2d30"/>`
    }),
    monstre: c => ({ // cadre treillis apparent, bicylindre en L, pots hauts sous la selle
      wr: 88, wf: 312, r: 36, wh: { kind: 'cast', n: 5, rim: '#aab1b6', sw: 3.5, tyre: 8 },
      ex: { hit: 'M158,132 L98,94', a: [104, 96], tag: [56, 182] },
      back: chain(88, 136, '#8f979d', 8) + st('M248,116 Q238,142 200,141 L164,137', '#aab1b6', 5) +
        ln(160, 137, 104, 101, '#8f979d', 13) + ln(156, 130, 100, 93, '#c2c7cb', 14) + ln(148, 121, 112, 97.5, '#e3e6e8', 2.5) + ci(98, 91.5, 4.5, '#2a2d30') +
        `<g transform="rotate(-15 206 122)">${rc(196, 70, 20, 44, 3, '#aab1b6')}${fins(197, 74, 18, 34, 6)}${rc(216, 112, 46, 20, 3, '#aab1b6')}${st('M224,113 v18 M230,113 v18 M236,113 v18 M242,113 v18 M248,113 v18 M254,113 v18', '#7d868d', 1.6)}</g>` +
        ci(206, 122, 17, '#7d868d') + ci(206, 122, 10.5, '#b6bcc1', ' stroke="#5d656b" stroke-width="1.5"') + ci(206, 122, 3, '#5d656b') +
        st('M258,62 L178,82 L198,120 M256,74 L228,98 L198,120 M220,71 L228,98 L178,82', c, 4.2) +
        ln(262, 58, 287, 97, '#3a3f44', 7.5) + ln(287, 97, 312, 136, CHROME, 5) + st(arc(312, 136, 40.5, -128, -56), c, 6) + st('M262,58 L254,49 L240,51', '#2a2d30', 4) +
        `<ellipse cx="277" cy="70" rx="9" ry="11" fill="${LAMP}" stroke="#4a5157" stroke-width="2"/>` + st('M104,82 L82,98', '#2a2d30', 3),
      tankD: 'M170,84 Q178,48 226,48 Q258,50 258,72 Q256,78 250,80 Q212,90 170,84 Z', tc: [214, 70],
      top: pa('M112,76 Q142,86 176,84 L172,94 L122,93 Z', BLACK, SEAT) + pa('M90,60 L126,76 L124,91 L104,84 Z', c) + rc(87, 58, 7, 5, 1, RED, ' transform="rotate(22 90 60)"')
    }),
    becasse: c => ({ // petite 125 utilitaire : roues fines à rayons, pot relevé, garde-boue haut, porte-paquets
      wr: 100, wf: 300, r: 32, wh: { kind: 'wire', tyre: 6, hub: 8 },
      ex: { hit: 'M166,107 L106,99', a: [112, 100], tag: [54, 152] },
      back: st(arc(100, 140, 37, -172, -62), c, 5) + chain(100, 140, '#4a5157', 5) + ln(128, 92, 104, 136, CHROME, 4) + ln(126, 96, 110, 125, '#8f979d', 7, ' stroke-dasharray="2 2.4" stroke-linecap="butt"') +
        st('M252,64 L176,84 L112,86 M252,69 L228,128 L184,133 L176,84', DARK, 4) +
        rc(184, 108, 44, 25, 9, '#9aa2a8') + ci(200, 121, 8, '#b6bcc1', ' stroke="#7d868d" stroke-width="1.5"') +
        `<g transform="rotate(10 206 110)">${rc(196, 84, 21, 27, 2, '#b6bcc1')}${fins(197, 86, 19, 22, 5)}${rc(194, 80, 25, 6, 2, '#9aa2a8')}</g>` + rc(176, 95, 14, 10, 2, '#6f777d') +
        st('M222,92 Q238,96 228,107 L170,108', '#3a3f44', 5) + ln(166, 107, 108, 99, '#3a3f44', 11) + ln(156, 104, 120, 99, CHROME, 4) + ci(104.5, 98.5, 3.6, '#17191b') +
        ln(252, 62, 300, 140, CHROME, 5) + ln(259, 74, 274, 98, '#2a2d30', 7.5) + pa('M260,92 Q296,83 334,101 L332,106 Q296,92 262,99 Z', c) +
        st('M252,62 L246,42 L231,41', '#2a2d30', 3.5) + ci(267, 68, 9.5, LAMP, ' stroke="#4a5157" stroke-width="2"') +
        st('M114,81 L76,81 L76,76 M88,81 L98,92', CHROME, 3) + rc(70, 84, 7, 6, 1, RED),
      tankD: 'M182,84 Q194,60 234,62 Q248,64 246,78 Q214,88 182,84 Z', tc: [214, 74],
      top: pa('M112,76 Q150,71 188,80 L186,91 L114,91 Z', BLACK, SEAT) + pa('M148,93 L180,93 L176,111 L154,109 Z', c, ' stroke="rgba(0,0,0,.25)" stroke-width="1"')
    }),
    bonnie: c => ({ // classique anglaise : selle plate, deux amortisseurs, long pot « cigare », roues à rayons, chromes
      wr: 88, wf: 312, r: 36, wh: { kind: 'wire', tyre: 8, rim: '#d9dde0', hub: 7 },
      ex: { hit: 'M82,146 L44,144 M240,98 Q252,132 226,141', a: [52, 144.5], tag: [56, 308] },
      back: st(arc(88, 136, 41, -168, -68), '#d9dde0', 5) + rc(43, 116, 8, 6, 1, RED, ' transform="rotate(-70 47 119)"') + chain(88, 136, '#2a2d30', 6) +
        ln(118, 90, 94, 132, '#2a2d30', 3) + ln(115, 96, 99, 123, CHROME, 7.5, ' stroke-dasharray="2 2.4" stroke-linecap="butt"') +
        st('M190,126 L170,86 L258,66 M258,71 L238,130 L190,131', DARK, 5) +
        rc(184, 108, 56, 25, 10, '#aab1b6') + rc(192, 82, 40, 28, 3, '#b6bcc1') + fins(193, 84, 38, 24, 5) + rc(189, 77, 46, 7, 2.5, '#9aa2a8') +
        ci(201, 121, 11, '#d0d4d7', ' stroke="#8f979d" stroke-width="1.5"') + ci(227, 121, 8, '#c2c7cb', ' stroke="#8f979d" stroke-width="1.5"') + radiator +
        st('M238,98 Q252,132 226,141 L196,142', '#d9dde0', 5.5) + pa('M200,137.5 L100,135.5 L56,137.5 Q46,144.5 56,151.5 L100,153 L200,148 Z', '#d9dde0') + st('M190,140.5 L70,140', '#f4f5f6', 2) + ci(49.5, 144.5, 3, '#3a4046') +
        ln(262, 58, 312, 136, CHROME, 6) + ln(267, 66, 286, 96, '#2a2d30', 8.5) + st(arc(312, 136, 41, -152, -40), '#d9dde0', 5) +
        st('M262,58 L250,42 L236,44', '#2a2d30', 4) + ci(261, 50, 4.5, '#2a2d30', ' stroke="#c9ced2" stroke-width="1.2"') + ci(279, 67, 11, LAMP, ' stroke="#d9dde0" stroke-width="3"'),
      tankD: 'M172,84 Q186,52 236,56 Q256,60 254,76 Q214,90 172,84 Z', tc: [214, 72],
      tankX: '<ellipse cx="204" cy="73" rx="14" ry="6.5" fill="rgba(0,0,0,.42)" transform="rotate(-6 204 73)"/>' + st('M190,62 Q212,54 244,60', 'rgba(255,255,255,.55)', 1.6),
      top: pa('M94,79 Q95,72 108,72 L176,80 L176,93 L104,93 Q94,91 94,79 Z', '#4a3426', SEAT) + st('M100,80 L172,87', 'rgba(255,255,255,.14)', 1.5) + pa('M148,95 L177,95 L171,114 L151,111 Z', c, ' stroke="rgba(0,0,0,.25)" stroke-width="1"')
    }),

    /* ── les raretés ── */
    bm: c => ({ // bicylindre à plat : un cylindre dépasse de chaque côté, transmission par arbre et cardan
      wr: 88, wf: 312, r: 36, wh: { kind: 'wire', tyre: 8, hub: 7 }, shaft: true,
      ex: { hit: 'M84,143 L50,140 M238,114 Q248,140 224,145', a: [56, 140.5], tag: [56, 308] },
      back: st(arc(88, 136, 41, -168, -72), c, 5) + rc(43, 116, 8, 6, 1, RED, ' transform="rotate(-70 47 119)"') +
        ln(88, 136, 190, 128, '#7d868d', 10) + ci(88, 136, 14, '#9aa2a8', ' stroke="#5d656b" stroke-width="2"') + ci(88, 136, 5, '#5d656b') +
        ln(118, 90, 94, 132, '#2a2d30', 3) + ln(115, 96, 99, 123, CHROME, 7.5, ' stroke-dasharray="2 2.4" stroke-linecap="butt"') +
        st('M190,126 L170,86 L258,66 M258,71 L240,132 L190,133', DARK, 5) +
        rc(182, 92, 58, 42, 10, '#aab1b6') + rc(186, 84, 42, 12, 5, '#8f979d') + rc(176, 106, 13, 12, 3, '#6f777d') +
        rc(192, 101, 46, 30, 4, '#b6bcc1') + st('M196,102 v28 M202,102 v28 M208,102 v28 M214,102 v28 M220,102 v28 M226,102 v28 M232,102 v28', '#7d868d', 1.6) +
        rc(200, 107, 30, 18, 8, '#d7dadc', ' stroke="#8f979d" stroke-width="1.5"') + ci(207, 116, 1.8, '#6c747a') + ci(223, 116, 1.8, '#6c747a') +
        st('M238,114 Q248,140 224,145 L172,146', '#d9dde0', 5.5) + ln(172, 146, 56, 141, '#d9dde0', 12) + ln(164, 143, 70, 139, '#f4f5f6', 2) + ci(50.5, 140.6, 3.4, '#3a4046') +
        ln(262, 58, 312, 136, CHROME, 6) + ln(267, 66, 288, 99, '#2a2d30', 8.5) + st(arc(312, 136, 41, -152, -44), c, 5.5) +
        st('M262,58 L251,44 L237,46', '#2a2d30', 4) + rc(258, 44, 12, 9, 3, '#2a2d30') + ci(279, 67, 11, LAMP, ' stroke="#2a2d30" stroke-width="3"'),
      tankD: 'M170,84 Q178,54 220,52 L244,54 Q258,58 256,76 Q216,90 170,84 Z', tc: [214, 71],
      tankX: st('M183,79 Q190,61 220,59 L247,61', 'rgba(255,255,255,.6)', 1.3),
      top: pa('M92,74 Q98,70 110,72 L174,80 L174,93 L100,93 Q90,90 92,74 Z', BLACK, SEAT) + pa('M148,95 L177,95 L171,113 L151,110 Z', c, ' stroke="rgba(0,0,0,.25)" stroke-width="1"')
    }),
    triple: c => ({ // roadster trois-cylindres : deux phares ronds, cadre alu apparent, pots sous la selle
      wr: 88, wf: 312, r: 36, wh: { kind: 'cast', n: 5, rim: '#8f979d', sw: 3.2, tyre: 8 },
      ex: { hit: 'M122,90 L90,75', a: [96, 78], tag: [56, 182] },
      back: chain(88, 136, '#9aa2a8', 8) + st('M236,112 Q244,138 208,141 L172,137 L124,97', STEEL, 5) + ln(120, 90, 94, 77, '#8f979d', 12) + ln(116, 85, 100, 77, '#c2c7cb', 2.5) + ci(91, 75.5, 4, '#1d2023') +
        st('M186,86 L112,80', DARK, 4) + rc(194, 92, 46, 38, 6, '#41484e') + ci(207, 121, 11, '#5d656b') + ci(207, 121, 4, '#41484e') +
        st('M239,100 Q247,124 233,135 M235,100 Q242,122 229,133 M231,100 Q237,120 225,131', '#aab1b6', 2.2) + radiator +
        st('M258,64 L198,84 L191,124', '#b6bcc1', 9) + st('M252,66 L202,82', '#d7dadc', 2) +
        ln(262, 58, 287, 97, '#c8a84a', 7.5) + ln(287, 97, 312, 136, CHROME, 5) + st(arc(312, 136, 40.5, -130, -56), c, 6) + st('M262,58 L254,49 L240,51', '#2a2d30', 4) +
        pa('M260,50 L275,45 L284,55 L268,56 Z', '#2a2d30') + `<ellipse cx="275" cy="62" rx="7" ry="8" fill="${LAMP}" stroke="${CHROME}" stroke-width="2"/><ellipse cx="284" cy="73" rx="7" ry="8" fill="${LAMP}" stroke="${CHROME}" stroke-width="2"/>` +
        pa('M196,133 L242,127 L238,141 L202,143 Z', c),
      tankD: 'M174,84 L190,60 Q196,52 210,52 L238,56 Q256,60 256,72 L250,80 Q214,90 174,84 Z', tc: [216, 71],
      top: pa('M124,82 Q150,77 178,84 L174,94 L128,93 Z', BLACK, SEAT) + pa('M84,60 L130,77 L130,92 L108,86 Z', c) + pa('M94,61 L130,72 L130,78 L100,68 Z', BLACK, SEAT) + rc(81, 58, 7, 5, 1, RED, ' transform="rotate(20 84 60)"')
    }),
    vfr: c => ({ // sport-GT à moteur V4 : carénage intégral, bulle, jantes blanches
      wr: 88, wf: 312, r: 36, wh: { kind: 'cast', n: 6, rim: '#e8eaec', sw: 3, tyre: 8 },
      ex: { hit: 'M162,133 L86,112', a: [94, 114], tag: [56, 308] },
      back: chain(88, 136, '#b6bcc1', 9) + st('M204,140 L164,134', STEEL, 5) + ln(160, 132, 90, 113, '#c2c7cb', 15) + ln(150, 125, 102, 112, '#eef0f1', 2.5) + ci(87, 112, 5, '#2a2d30') +
        rc(190, 94, 50, 38, 6, '#41484e') + st('M250,70 L194,90 L191,124', '#c2c7cb', 8) +
        ln(262, 58, 312, 136, CHROME, 6) + st(arc(312, 136, 40.5, -160, -42), c, 7),
      tankD: 'M170,84 Q184,54 230,56 Q250,58 250,74 Q212,92 170,84 Z', tc: [210, 73],
      top: pa('M122,82 Q148,76 174,84 L170,94 L126,93 Z', BLACK, SEAT) + pa('M78,70 Q100,61 126,74 L130,93 L104,91 L84,82 Z', c) + rc(75, 71, 6, 8, 1, RED) +
        pa('M252,46 L266,25 Q270,21 274,26 L288,54 Z', 'rgba(207,233,238,.6)', ' stroke="rgba(255,255,255,.5)" stroke-width="1"') +
        pa('M228,70 L252,46 L288,54 L300,70 L292,92 L262,116 L252,143 L196,143 L186,120 L214,100 Z', c) + pa('M192,132 L256,132 L252,143 L196,143 Z', 'rgba(0,0,0,.28)') +
        st('M214,118 L238,111 M212,126 L236,119', 'rgba(0,0,0,.32)', 3) + st('M236,74 L286,62', 'rgba(255,255,255,.35)', 2) +
        pa('M286,58 L300,70 L296,82 L282,76 Z', LAMP, ' stroke="#33383d" stroke-width="1.5" stroke-linejoin="round"') +
        st('M258,45 L250,33', '#2a2d30', 2.5) + `<ellipse cx="248" cy="30" rx="6" ry="4" fill="#2a2d30"/>`
    }),
    mach: c => ({ // trois-cylindres deux-temps des années 70 : trois pots chromés, selle à dosseret, roues à rayons
      wr: 88, wf: 312, r: 36, wh: { kind: 'wire', tyre: 7, hub: 9 },
      ex: { hit: 'M196,133 L66,113 M196,145 L60,141.5', a: [68, 113.5], tag: [56, 308] },
      back: st(arc(88, 136, 41, -168, -70), '#d9dde0', 5) + chain(88, 136, '#2a2d30', 6) +
        ln(118, 90, 94, 132, '#2a2d30', 3) + ln(115, 96, 99, 123, CHROME, 7.5, ' stroke-dasharray="2 2.4" stroke-linecap="butt"') +
        st('M190,126 L170,86 L258,66 M258,71 L240,130 L190,131', DARK, 5) +
        rc(184, 108, 56, 25, 9, '#aab1b6') + ci(204, 121, 10, '#d0d4d7', ' stroke="#8f979d" stroke-width="1.5"') +
        rc(192, 80, 42, 30, 3, '#b6bcc1') + fins(193, 81, 40, 28, 7) + rc(189, 73, 48, 8, 2.5, '#9aa2a8') + st('M196,73 v-4 M208,73 v-4 M220,73 v-4 M232,73 v-4', '#9aa2a8', 2.4) + rc(175, 92, 15, 12, 3, '#6f777d') +
        st('M232,101 Q246,136 222,143 L198,145', '#d9dde0', 4.5) + ln(198, 145, 58, 141.5, '#d9dde0', 9) + ci(53.5, 141.4, 3, '#3a4046') +
        st('M236,96 Q252,124 228,131 L198,133', '#d9dde0', 4.5) + ln(198, 133, 64, 112.6, '#e3e6e8', 9) + ln(190, 130, 78, 113, '#f6f7f8', 1.8) + ci(59.6, 112, 3, '#3a4046') +
        ln(262, 58, 312, 136, CHROME, 6) + st(arc(312, 136, 41, -150, -44), '#d9dde0', 5) +
        st('M262,58 L248,41 L234,43', '#2a2d30', 4) + ci(260, 49, 4.5, '#2a2d30', ' stroke="#c9ced2" stroke-width="1.2"') + ci(279, 67, 11, LAMP, ' stroke="#d9dde0" stroke-width="3"'),
      tankD: 'M170,84 Q182,58 226,56 L244,58 Q256,62 254,76 Q214,90 170,84 Z', tc: [214, 72],
      tankX: st('M184,76 Q204,65 247,68', 'rgba(255,255,255,.8)', 4),
      top: pa('M90,71 L106,73 L176,80 L176,93 L100,93 Q92,86 90,71 Z', BLACK, SEAT) + pa('M80,66 L106,72 L104,87 L90,84 Z', c) + rc(76, 68, 6, 7, 1, RED) +
        pa('M148,95 L177,95 L171,113 L151,110 Z', c, ' stroke="rgba(0,0,0,.25)" stroke-width="1"')
    })
  };

  function bike(v, o) {
    const s = BIKES[v.id](v.color), c = v.color, cy = 172 - s.r, [tx, ty] = s.tc;
    const rad = v.cool === 'eau';
    return shadow(s.wr - 36, s.wf + 36) + wheel(s.wr, cy, s.r, s.wh) + wheel(s.wf, cy, s.r, s.wh) + (rad ? s.back : s.back.replace(radiator, '')) +
      (o.bay ? `<path d="${s.tankD}" fill="#2b3034" transform="translate(${tx} ${ty}) scale(.84) translate(${-tx} ${-ty})"/>` : '') +
      `<g${o.bay ? lidAttr(o, true) : ''}><path d="${s.tankD}" fill="${c}"/>${s.tankX || ''}</g>` + s.top +
      (o.bay ? st(`M${s.wr},${cy + 1} L${s.wr - 20},170 M${s.wr},${cy + 1} L${s.wr + 22},170 M${s.wr - 28},171 H${s.wr + 30}`, '#d9534f', 4) : '');
  }

  const inner = (v, o = {}) => (v.type === 'auto' ? car : bike)(v, o);
  function geo(v) {
    if (v.type === 'auto') {
      const s = CARS[v.id](v.color), [hx, hy] = s.hinge, [tx, ty] = s.tip;
      return { wr: s.wr, wf: s.wf, r: s.r, cy: 172 - s.r, pipe: s.pipe, rear: !!s.rear, hoodA: [n1(hx + (tx - hx) * 0.7), n1(hy + (ty - hy) * 0.7)], bayC: [tx - 12, ty + 6],
        hoodHit: s.hit || `M${hx - 6},${hy - 5} L${tx + 2},${ty - 5} L${s.nose + 4},${ty + 6} L${s.nose + 5},${ty + 33} L${tx - 12},${ty + 33} L${tx - 28},${hy + 16} L${hx - 8},${hy + 15} Z` };
    }
    const s = BIKES[v.id](v.color);
    return { wr: s.wr, wf: s.wf, r: s.r, cy: 172 - s.r, ex: s.ex, shaft: !!s.shaft, head: s.wf === 312 ? [264, 62] : [254, 66] };
  }
  return { inner, geo };
})();
