/* What comes out of every step. Each result is painted on a sheet of 560 x 320 as (x, t, L): the 2D canvas, the seconds since the step was opened,
   and the colours of the page. Everything here is made-up sample data. The first of each list belongs to the start of the workflow. */
window.OUTPUTS = (function () {
  'use strict';
  const { sin, cos, abs, floor, min, max, PI, exp } = Math;
  const FONT = '"Schibsted Grotesk", "Segoe UI", sans-serif', AR = '"Segoe UI", Tahoma, Arial, sans-serif', OLD = '"Noto Sans Egyptian Hieroglyphs", "Segoe UI Historic", sans-serif';
  const clamp = (v) => min(1, max(0, v)), mix = (a, b, k) => a + (b - a) * k;
  const ease = (t, a, d = 0.6) => { const k = clamp((t - a) / d); return k * k * (3 - 2 * k); };
  const say = (x, s, X, Y, size, color, o = {}) => { x.font = `${o.w || 500} ${size}px ${o.font || FONT}`; x.fillStyle = color; x.textAlign = o.a || 'left'; x.textBaseline = 'middle'; x.direction = o.rtl ? 'rtl' : 'ltr'; x.fillText(s, X, Y, o.max); };
  const box = (x, X, Y, W, H, r, fill, edge, lw = 1.5) => { x.beginPath(); x.roundRect(X, Y, W, H, r); if (fill) { x.fillStyle = fill; x.fill(); } if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.stroke(); } };
  const icon = (x, name, cx, cy, s, color, lw = 1.5) => { x.save(); x.translate(cx - s / 2, cy - s / 2); x.scale(s / 24, s / 24); x.strokeStyle = color; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(window.ICONS[name])); x.restore(); };
  const line = (x, pts, color, lw = 2.5) => { x.strokeStyle = color; x.lineWidth = lw; x.lineJoin = x.lineCap = 'round'; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(a, b)); x.stroke(); };
  const dot = (x, X, Y, r, color) => { x.fillStyle = color; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const fade = (x, k, f) => { if (k <= 0) return; x.save(); x.globalAlpha *= k; f(); x.restore(); };
  const tint = (x, color, a, f) => { x.save(); x.globalAlpha *= a; f(color); x.restore(); };
  const pill = (x, s, X, Y, fill, ink, size = 16) => { x.font = `600 ${size}px ${FONT}`; const w = x.measureText(s).width + size * 1.4; box(x, X, Y, w, size * 1.8, size * 0.55, fill); say(x, s, X + w / 2, Y + size * 0.93, size, ink, { a: 'center', w: 600 }); return w; };
  const corners = (x, X, Y, W, H, l, color, lw = 3) => { x.strokeStyle = color; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; [[X, Y, 1, 1], [X + W, Y, -1, 1], [X, Y + H, 1, -1], [X + W, Y + H, -1, -1]].forEach(([a, b, i, j]) => { x.beginPath(); x.moveTo(a + i * l, b); x.lineTo(a, b); x.lineTo(a, b + j * l); x.stroke(); }); };
  const wave = (v, i) => 0.5 * sin(v * (1.1 + i * 0.35) + i * 2) + 0.28 * sin(v * 2.7 + i) + 0.14 * sin(v * 6.1 + i * 3);
  /* A row of a list: an icon, a name, and a word at the end. */
  const row = (x, L, X, Y, W, H, name, ic, word, color) => { box(x, X, Y, W, H, 12, L.card, L.line); if (ic) icon(x, ic, X + 28, Y + H / 2, 26, color || L.soft); say(x, name, X + (ic ? 54 : 18), Y + H / 2 + 1, 17, L.ink); if (word) say(x, word, X + W - 18, Y + H / 2 + 1, 17, color || L.soft, { a: 'right', w: 600 }); };
  const table = (x, L, X, Y, cols, head, rows, H = 40) => { const W = cols[cols.length - 1]; head.forEach((h, i) => say(x, h, X + (i ? cols[i] : 0), Y, 15, L.soft, i ? { a: 'right' } : {})); rows.forEach(([r, k, hot], n) => fade(x, k, () => { const y = Y + 16 + n * H; if (hot) tint(x, hot, 0.13, (c) => box(x, X - 12, y + 2, W + 24, H - 4, 9, c)); line(x, [[X, y], [X + W, y]], L.line, 1.5); r.forEach((v, i) => say(x, v, X + (i ? cols[i] : 0), y + H / 2, 17, hot && i ? L.ink : i ? L.ink : L.soft, i ? { a: 'right' } : {})); })); };

  /* ---------- PPE Monitor ---------- */
  const place = (x, L, X, Y, W, H) => { box(x, X, Y, W, H, 12, L.card, L.line); x.save(); x.beginPath(); x.roundRect(X, Y, W, H, 12); x.clip(); const a = X + W * 0.28, b = X + W * 0.72, c = Y + H * 0.22, d = Y + H * 0.68; [[[X, Y], [a, c], [b, c], [X + W, Y]], [[a, c], [a, d], [b, d], [b, c]], [[X, Y + H], [a, d]], [[X + W, Y + H], [b, d]]].forEach((p) => line(x, p, L.line, 1.5)); x.restore(); };
  const gear = [['Helmet', 'helmet'], ['Glasses', 'glasses'], ['Mask', 'mask'], ['Gloves', 'glove'], ['Vest / coverall', 'coverall'], ['Safety shoes', 'shoe']];
  const ppe = [
    (x, t, L) => [0, 1, 2, 3].forEach((i) => {
      const X = 24 + (i % 2) * 262, Y = 20 + floor(i / 2) * 144, W = 250, H = 132; place(x, L, X, Y, W, H);
      if (i === 1) fade(x, ease(t, 0.6), () => { const k = ease(t, 0.6, 2.4); icon(x, 'person', mix(X + 40, X + W / 2, k), Y + 78, 66, L.ink, 1.3); });
      box(x, X + 8, Y + 8, 88, 25, 7, L.field); say(x, `Camera ${i + 1}`, X + 52, Y + 21, 15, L.soft, { a: 'center' }); dot(x, X + W - 18, Y + 20, 4.5 + sin(t * 3 + i), i === 1 && t > 0.6 ? L.start : L.ai);
      const s = ((t * 0.35 + i * 0.25) % 1) * H; tint(x, L.data, 0.35, (c) => line(x, [[X + 2, Y + s], [X + W - 2, Y + s]], c, 1.5));
    }),
    (x, t, L) => { place(x, L, 24, 20, 512, 280); [[118, 190, 84], [286, 164, 116], [446, 196, 78]].forEach(([X, Y, s], i) => { const k = ease(t, 0.5 + i * 0.5, 0.45), w = s * 0.92 + 18, h = s + 16, b = 1 + 0.35 * (1 - k); icon(x, 'person', X + sin(t * 0.8 + i) * 2, Y, s, L.ink, 1.1); fade(x, k, () => { box(x, X - (w * b) / 2, Y - (h * b) / 2, w * b, h * b, 6, null, L.ai, 3); pill(x, `Person ${i + 1}`, X - w / 2 - 1.5, Y - h / 2 - 28, L.ai, L.card, 15); }); }); },
    (x, t, L) => gear.forEach(([n, ic], i) => { const X = 24 + (i % 2) * 262, Y = 26 + floor(i / 2) * 94, k = ease(t, 0.5 + i * 0.4, 0.35), bad = i === 0; row(x, L, X, Y, 250, 78, n, ic, k > 0.5 ? (bad ? 'Missing' : 'Found') : '', k > 0.5 ? (bad ? L.bad : L.ai) : L.soft); if (k > 0) box(x, X, Y, 250, 78, 12, null, bad ? L.bad : L.ai, 1.5 + (1 - k) * 4 + (bad ? 0.8 + 0.6 * sin(t * 4) : 0)); }),
    (x, t, L) => {
      const to = [0, 0, 1, 1, 0, 1], P = [92, 228];
      gear.forEach(([n, ic], i) => { const y = 38 + i * 49, k = ease(t, 0.4 + i * 0.3, 0.6), c = to[i] ? L.data : L.ai, X1 = 232, X2 = 404; row(x, L, 24, y - 20, 200, 41, n, ic, '', c); x.save(); x.beginPath(); x.rect(0, 0, mix(X1, X2, k), 320); x.clip(); x.strokeStyle = c; x.lineWidth = 2.5; x.beginPath(); x.moveTo(X1, y); x.bezierCurveTo(318, y, 318, P[to[i]], X2, P[to[i]]); x.stroke(); x.restore(); });
      P.forEach((y, i) => { box(x, 410, y - 58, 126, 116, 14, L.card, i ? L.data : L.ai, 2.5); icon(x, 'person', 473, y - 12, 58, L.ink, 1.3); say(x, `Person ${i + 1}`, 473, y + 38, 16, L.ink, { a: 'center' }); });
    },
    (x, t, L) => {
      const seen = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1], n = floor(clamp((t - 0.4) / 3) * 10), v = seen.slice(0, n).reduce((a, b) => a + b, 0) * 10, hot = v >= 70;
      say(x, 'Person 1, no helmet', 36, 52, 20, L.ink, { w: 600 }); say(x, `${v}%`, 524, 54, 40, hot ? L.bad : L.ink, { a: 'right', w: 600 });
      seen.forEach((s, i) => { const X = 36 + i * 49.4, on = i < n; box(x, X, 92, 42, 78, 9, on ? (s ? L.bad : L.line) : null, on && s ? L.bad : L.line, 2); if (on) icon(x, s ? 'close' : 'check', X + 21, 131, 22, s ? L.card : L.soft, 2.4); });
      box(x, 36, 218, 488, 18, 9, L.line); if (v) box(x, 36, 218, 488 * (v / 100), 18, 9, hot ? L.bad : L.data); line(x, [[377.6, 204], [377.6, 250]], L.ink, 2.5); say(x, 'Alert from 70%', 377.6, 272, 16, L.soft, { a: 'center' });
    },
    (x, t, L) => {
      const k = ease(t, 0.5, 0.7), old = [['Gloves missing', 'Camera 3', '09:42'], ['Glasses missing', 'Camera 1', '09:15'], ['Mask missing', 'Camera 4', '08:58']];
      old.forEach(([a, b, c], i) => { const y = mix(24, 122, k) + i * 66; if (y > 270) return; row(x, L, 24, y, 512, 56, a, 'bell', ''); say(x, b, 372, y + 29, 16, L.soft, { a: 'right' }); say(x, c, 518, y + 29, 16, L.soft, { a: 'right' }); });
      fade(x, k, () => { box(x, 24, 24 - (1 - k) * 40, 512, 84, 14, L.card, L.bad, 2.5); tint(x, L.bad, 0.15, (c) => box(x, 38, 38 - (1 - k) * 40, 56, 56, 12, c)); icon(x, 'bell', 66, 66 - (1 - k) * 40, 32, L.bad, 1.8); say(x, 'Helmet missing', 110, 54, 20, L.ink, { w: 600 }); say(x, 'Camera 2, image saved', 110, 82, 16, L.soft); say(x, 'Now', 518, 66, 17, L.bad, { a: 'right', w: 600 }); });
    }
  ];

  /* ---------- SCADAML ---------- */
  /* The rig over a cut through the ground. It is a small 3D model (x to the right, y up, z towards the viewer), turned a little and drawn flat. */
  const isDark = (L) => { const c = L.card.replace('#', ''); return parseInt(c.length === 3 ? c[0] + c[0] : c.slice(0, 2), 16) < 128; };
  const METAL = { dark: { leg: '#b9c3cb', brace: '#7f8d98', gold: '#dfb878', deep: '#a37a3a', pale: '#f3d9a6', void: '#07090b', slab: ['#46555e', '#2b373e', '#1f292f'], ink: 'rgba(12,16,19,.62)', rock: { sand: '#c8ab74', shale: '#5f6f7a', lime: '#8fa6b5', dolo: '#a89ab0', salt: '#d5dadd' } }, light: { leg: '#6b7984', brace: '#8b98a2', gold: '#c99343', deep: '#94641f', pale: '#e7bd78', void: '#14191d', slab: ['#e3e9ec', '#b9c5cb', '#a4b2b9'], ink: 'rgba(20,26,30,.55)', rock: { sand: '#d8bd87', shale: '#7d8d98', lime: '#a9bdca', dolo: '#bdb0c5', salt: '#eef1f2' } } };
  const GROUND = { X: 18, Y: 190, W: 284, H: 112, cx: 160 }, cuts = {};
  const pattern = (x, kind, X, Y, W, H, s, M) => {
    x.fillStyle = M.rock[kind]; x.fillRect(X, Y, W, H); x.strokeStyle = x.fillStyle = M.ink; x.lineWidth = s * 0.085;
    for (let r = 0; r * s < H + s; r += 1) {
      const y = Y + r * s, odd = r % 2 ? s : 0; if (kind === 'lime' || kind === 'dolo') { x.beginPath(); x.moveTo(X, y); x.lineTo(X + W, y); x.stroke(); }
      for (let c = -1; c * s * 2 < W + s * 2; c += 1) {
        const q = X + c * s * 2 + odd; x.beginPath();
        if (kind === 'lime') { x.moveTo(q, y); x.lineTo(q, y + s); x.stroke(); } else if (kind === 'dolo') { x.moveTo(q, y); x.lineTo(q - s * 0.5, y + s); x.stroke(); } else if (kind === 'sand') { x.arc(q, y + s / 2, s * 0.13, 0, 7); x.fill(); } else if (kind === 'shale') { x.moveTo(q, y + s / 2); x.lineTo(q + s, y + s / 2); x.stroke(); } else { x.moveTo(q - s * 0.22, y + s / 2); x.lineTo(q + s * 0.22, y + s / 2); x.moveTo(q, y + s * 0.28); x.lineTo(q, y + s * 0.72); x.stroke(); }
      }
    }
  };
  /* The rock never moves, so it is painted once for each theme. */
  const cut = (theme) => {
    if (cuts[theme]) return cuts[theme];
    const { W, H } = GROUND, M = METAL[theme], c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W * 3; c.height = H * 3; x.scale(3, 3); x.beginPath(); x.roundRect(0, -10, W, H + 10, 10); x.clip();
    const edge = (q, a) => (q ? 2.6 * sin(a * 0.031 + q * 1.9) + 1.2 * sin(a * 0.077 + q) : 0);
    [['sand', 0], ['shale', 0.19], ['lime', 0.4], ['dolo', 0.63], ['salt', 0.84]].forEach(([kind, top], q) => {
      const path = () => { x.beginPath(); for (let a = 0; a <= W; a += 4) x.lineTo(a, top * H + edge(q, a)); };
      x.save(); path(); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.clip(); pattern(x, kind, 0, max(0, top * H - 6), W, H, 6.4, M); x.restore(); if (q) { x.strokeStyle = M.ink; x.lineWidth = 1; path(); x.stroke(); }
    });
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.24)'); g.addColorStop(0.14, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    cuts[theme] = c; return c;
  };
  /* k is how far the block has come down, from 0 to 1. The pipe is rigid, so the bit goes down by exactly as much.
     open is how clearly the hole below a lifted bit still shows, from 0 to 1. */
  const rig = (x, t, L, k, spin, open) => {
    const theme = isDark(L) ? 'dark' : 'light', M = METAL[theme], { X, Y, W, H, cx } = GROUND, u = 43, turn = 0.36 + 0.07 * sin(t * 0.4), ca = cos(turn), sa = sin(turn), T = 3.5, D = 0.42;
    const at = (a, b, c) => { const d = c * ca - a * sa, f = 1 / (1 - d * 0.05); return [cx + (a * ca + c * sa) * u * f, Y - 5 - b * u + d * u * 0.11, d]; };
    const rod = ([p, q, r, color, shine]) => { const w = r * 2 * u; x.lineCap = 'round'; x.strokeStyle = color; x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); if (shine) { x.strokeStyle = 'rgba(255,255,255,.42)'; x.lineWidth = w * 0.28; x.beginPath(); x.moveTo(p[0] - w * 0.2, p[1]); x.lineTo(q[0] - w * 0.2, q[1]); x.stroke(); } };
    const face = (pts, color) => { x.fillStyle = x.strokeStyle = color; x.lineWidth = 0.8; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p) => x.lineTo(p[0], p[1])); x.closePath(); x.fill(); x.stroke(); };
    /* a box around the middle line: its near side, its left or right side, and its top */
    const crate = (a, w, h, d, [top, front, side]) => { const c = (i, j, l) => at((i * w) / 2, a + (j ? h : 0), (l * d) / 2); face([c(-1, 0, 1), c(-1, 1, 1), c(-1, 1, -1), c(-1, 0, -1)], side); face([c(1, 0, 1), c(1, 1, 1), c(1, 1, -1), c(1, 0, -1)], side); face([c(-1, 0, 1), c(1, 0, 1), c(1, 1, 1), c(-1, 1, 1)], front); face([c(-1, 1, 1), c(1, 1, 1), c(1, 1, -1), c(-1, 1, -1)], top); };
    const steel = (X1, Y1, X2, Y2, w) => { const g = x.createLinearGradient(X1 - w / 2, 0, X1 + w / 2, 0); g.addColorStop(0, M.brace); g.addColorStop(0.35, '#eef2f4'); g.addColorStop(1, theme === 'dark' ? '#5d6a74' : '#56636d'); x.fillStyle = g; x.fillRect(X1 - w / 2, Y1, w, Y2 - Y1); };
    const half = (q) => mix(0.86, 0.24, q), leg = (q, i, j) => at(i * half(q), D + 0.05 + (T - D) * q, j * half(q)), corner = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const low = [], rods = [], rail = [];
    corner.forEach(([a, c], i) => {
      const [A, C] = corner[(i + 1) % 4]; low.push([at(a * 0.92, 0, c * 0.92), at(a * 0.86, D, c * 0.86), 0.052, M.leg, 1]);
      for (let l = 0; l < 6; l += 1) { const p = l / 6, q = (l + 1) / 6; rods.push([leg(p, a, c), leg(q, A, C), 0.014, M.brace], [leg(p, A, C), leg(q, a, c), 0.014, M.brace], [leg(q, a, c), leg(q, A, C), 0.02, M.brace]); }
      rods.push([leg(0, a, c), leg(1, a, c), 0.036, M.leg, 1]);
      rail.push([at(a * 1.03, D + 0.06, c * 1.03), at(a * 1.03, D + 0.32, c * 1.03), 0.014, M.leg]); if (i !== 2) rail.push([at(a * 1.03, D + 0.32, c * 1.03), at(A * 1.03, D + 0.32, C * 1.03), 0.014, M.leg]);
    });
    const near = (r) => r[0][2] + r[1][2], behind = (list) => list.filter((r) => near(r) < 0).sort((a, b) => near(a) - near(b)), ahead = (list) => list.filter((r) => near(r) >= 0).sort((a, b) => near(a) - near(b));
    /* the ground, the hole, the pipe and the bit */
    const by = mix(2.72, 1.34, k), top = at(0, by, 0)[1], end = Y + mix(34, 34 + 1.38 * u, k);
    x.drawImage(cut(theme), X, Y, W, H); const hole = (to) => { x.fillStyle = M.void; x.beginPath(); x.roundRect(cx - 7.5, Y - 4, 15, to - Y + 12, [0, 0, 5, 5]); x.fill(); }; if (open > 0) fade(x, open, () => hole(Y + 34 + 1.38 * u)); hole(end); steel(cx, Y, cx, end - 6, 5);
    const joint = (y) => { x.fillStyle = M.brace; x.fillRect(cx - 4.2, y - 3.4, 8.4, 6.8); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(cx - 1 + 2.4 * sin(spin), y - 3.4, 1.7, 6.8); };
    const joints = []; for (let y = end - 22; y > top + 24; y -= 27) joints.push(y); joints.filter((y) => y > Y + 3).forEach(joint);
    x.fillStyle = M.gold; x.beginPath(); x.moveTo(cx - 4, end - 8); x.lineTo(cx + 4, end - 8); x.lineTo(cx + 6.4, end); x.lineTo(cx - 6.4, end); x.fill();
    [0, 1, 2].map((i) => (i / 3) * PI * 2 + spin * 0.6).sort((a, b) => sin(a) - sin(b)).forEach((a) => { const X0 = cx + cos(a) * 3.6; x.fillStyle = sin(a) > 0 ? M.pale : M.deep; x.beginPath(); x.moveTo(X0 - 3.6, end - 0.5); x.lineTo(X0 + 3.6, end - 0.5); x.lineTo(X0, end + 6.5); x.fill(); });
    /* the surface, and the feet of the rig on it */
    face([[X + 12, Y - 11], [X + W - 12, Y - 11], [X + W + 3, Y - 1], [X - 3, Y - 1]], M.slab[0]); face([[X - 3, Y - 1], [X + W + 3, Y - 1], [X + W + 3, Y + 4], [X - 3, Y + 4]], M.slab[1]);
    behind(low).forEach(rod); steel(cx, at(0, D, 0)[1], cx, Y - 5, 5); ahead(low).forEach(rod);
    crate(D - 0.02, 2.15, 0.09, 2.15, [M.leg, M.brace, M.brace]);
    /* the tower, with the block hanging on its lines inside it */
    behind(rail).forEach(rod); behind(rods).forEach(rod);
    const crown = at(0, T + 0.05, 0)[1]; x.strokeStyle = M.leg; x.lineWidth = 0.9; [-5.4, -1.8, 1.8, 5.4].forEach((d) => { x.beginPath(); x.moveTo(cx + d, crown); x.lineTo(cx + d, top); x.stroke(); });
    steel(cx, top + 18, cx, at(0, D + 0.07, 0)[1], 5); joints.filter((y) => y < at(0, D + 0.12, 0)[1]).forEach(joint);
    crate(by - 0.2, 0.46, 0.44, 0.32, [M.pale, M.gold, M.deep]); x.fillStyle = M.deep; x.fillRect(cx - 5.5, top - 5, 2, 10); x.fillRect(cx + 1.5, top - 5, 2, 10);
    x.strokeStyle = M.leg; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.arc(cx, top + 14.5, 4, -PI * 0.5, PI * 0.95); x.stroke();
    ahead(rods).forEach(rod); ahead(rail).forEach(rod);
    crate(T + 0.03, 0.7, 0.15, 0.7, [M.leg, M.brace, M.brace]); const wy = at(0, T + 0.34, 0)[1]; dot(x, cx, wy, 6.8, M.gold); x.strokeStyle = M.deep; x.lineWidth = 1.4; x.beginPath(); x.arc(cx, wy, 4.4, 0, 7); for (let i = 0; i < 3; i += 1) { const a = k * 26 + (i * PI) / 3; x.moveTo(cx + cos(a) * 4.4, wy + sin(a) * 4.4); x.lineTo(cx - cos(a) * 4.4, wy - sin(a) * 4.4); } x.stroke();
    return { block: top, bit: end };
  };
  /* The two kinds of hardware that feed the application, so they can be told apart. */
  const HARD = { dark: { shell: ['#cfd6da', '#a9b3b9'], cover: '#39454d', edge: '#1b2328', slot: '#6d7a83', screw: '#c3ccd1', rail: ['#8d99a1', '#55626b'], text: '#1b2328', metal: ['#aab6be', '#6c7981'], bay: '#263038' }, light: { shell: ['#f1f4f5', '#cdd5d9'], cover: '#55636c', edge: '#7a8891', slot: '#8f9ca4', screw: '#e4eaed', rail: ['#c4ced3', '#93a1a9'], text: '#2a353c', metal: ['#dfe6e9', '#a7b4bb'], bay: '#46535b' } };
  const upright = (x, X, Y, W, H, [a, b]) => { const g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const screws = (x, H, X, Y, n, gap) => { for (let i = 0; i < n; i += 1) { box(x, X + i * gap, Y, gap - 2.5, 13, 2, H.slot); dot(x, X + i * gap + (gap - 2.5) / 2, Y + 6.5, 2.9, H.screw); line(x, [[X + i * gap + (gap - 2.5) / 2 - 1.8, Y + 6.5], [X + i * gap + (gap - 2.5) / 2 + 1.8, Y + 6.5]], H.edge, 1); } };
  const plc = (x, t, L, X, Y) => {
    const H = HARD[isDark(L) ? 'dark' : 'light'], lit = (k) => sin(t * (2.2 + (k % 4) * 0.9) + k * 2.3) > 0.1;
    box(x, X - 8, Y + 62, 260, 18, 2, upright(x, 0, Y + 62, 0, 18, H.rail));
    /* the controller */
    box(x, X, Y, 148, 142, 7, upright(x, X, Y, 0, 142, H.shell), H.edge, 1.2); box(x, X + 6, Y + 6, 136, 27, 3, H.cover); screws(x, H, X + 11, Y + 13, 9, 14.1); box(x, X + 6, Y + 109, 136, 27, 3, H.cover); screws(x, H, X + 11, Y + 116, 9, 14.1);
    say(x, 'PLC', X + 12, Y + 53, 18, H.text, { w: 700 }); [['RUN', 1], ['ERR', 0]].forEach(([n, on], i) => { const y = Y + 74 + i * 17; box(x, X + 12, y - 4, 11, 8, 2, on ? '#35c98e' : H.slot); say(x, n, X + 28, y + 0.5, 12, H.text, { w: 600 }); });
    ['DI', 'DQ'].forEach((n, r) => { const y = Y + 49 + r * 28; say(x, n, X + 63, y + 5.5, 12, H.text, { w: 600 }); for (let k = 0; k < 6; k += 1) box(x, X + 85 + k * 9.3, y, 6.4, 11, 1.8, lit(k + r * 7) ? '#35c98e' : H.slot); });
    /* the modules plugged in beside it */
    ['AI', 'DI'].forEach((n, m) => { const M = X + 150 + m * 48; box(x, M, Y, 46, 142, 6, upright(x, M, Y, 0, 142, H.shell), H.edge, 1.2); [6, 109].forEach((d) => { box(x, M + 4, Y + d, 38, 27, 3, H.cover); screws(x, H, M + 6.5, Y + d + 7, 3, 12); }); say(x, n, M + 23, Y + 53, 15, H.text, { w: 700, a: 'center' }); for (let k = 0; k < 4; k += 1) box(x, M + 8 + (k % 2) * 17, Y + 68 + floor(k / 2) * 15, 12, 8, 2, lit(k + 3 + m * 5) ? '#35c98e' : H.slot); });
  };
  const daq = (x, t, L, X, Y) => {
    const H = HARD[isDark(L) ? 'dark' : 'light'];
    /* an aluminium chassis with a different module in every slot */
    box(x, X, Y + 8, 236, 134, 9, upright(x, X, Y + 8, 0, 134, H.metal), H.edge, 1.2); box(x, X + 6, Y + 14, 42, 122, 5, H.bay); say(x, 'NI', X + 27, Y + 34, 17, '#f1f4f5', { w: 700, a: 'center' }); say(x, 'DAQ', X + 27, Y + 53, 12, '#c9d2d7', { w: 600, a: 'center' }); dot(x, X + 27, Y + 76, 4, sin(t * 6) > -0.4 ? '#35c98e' : H.slot); box(x, X + 17, Y + 100, 20, 24, 3, H.slot, '#c9d2d7', 1.4); box(x, X + 22, Y + 106, 10, 12, 1.5, H.edge);
    [0, 1, 2, 3].forEach((i) => {
      const M = X + 54 + i * 45; box(x, M, Y + 14, 41, 122, 4, upright(x, M, Y + 14, 0, 122, H.shell), H.edge, 1); box(x, M, Y + 14, 41, 15, [4, 4, 0, 0], [L.start, L.data, L.start, L.data][i]);
      if (i === 0 || i === 3) [0, 1, 2, 3].forEach((k) => { const y = Y + 45 + k * 24.5; dot(x, M + 20.5, y, 9, H.slot); dot(x, M + 20.5, y, 6.4, H.screw); dot(x, M + 20.5, y, 2.3, H.edge); });
      if (i === 1) { box(x, M + 8, Y + 36, 25, 92, 3, H.cover); for (let k = 0; k < 7; k += 1) { dot(x, M + 15.5, Y + 45 + k * 12.4, 3, H.screw); dot(x, M + 25.5, Y + 45 + k * 12.4, 3, H.screw); } }
      if (i === 2) { x.save(); x.beginPath(); x.moveTo(M + 9, Y + 40); x.lineTo(M + 32, Y + 47); x.lineTo(M + 32, Y + 117); x.lineTo(M + 9, Y + 124); x.closePath(); x.fillStyle = H.cover; x.fill(); x.restore(); for (let k = 0; k < 8; k += 1) { dot(x, M + 16, Y + 53 + k * 8.4, 1.9, H.screw); if (k < 7) dot(x, M + 25, Y + 57 + k * 8.4, 1.9, H.screw); } }
    });
  };
  /* A sample of what the channels hold: [group, [name, unit, middle value, swing, decimals]] */
  const CHANNELS = [
    ['Drilling', [['Hookload', 'klb', 214, 5, 0], ['RPM', 'rpm', 118, 4, 0], ['ROP', 'ft/hr', 62, 5, 1], ['SPP', 'psi', 2620, 60, 0], ['WOB', 'klb', 22, 2, 1], ['Torque', 'kft-lb', 9.4, 0.8, 1]]],
    ['Mud', [['Pit volume', 'bbl', 486, 2, 0], ['Gain / loss', 'bbl', 2.4, 0.6, 1], ['Flow in', 'gpm', 612, 5, 0], ['Flow out', '%', 58, 2, 0], ['Mud weight', 'ppg', 10.8, 0.1, 1], ['Mud temp.', '°F', 121, 1.5, 0]]],
    ['Pumps', [['Pump 1', 'spm', 62, 1, 0], ['Pump 2', 'spm', 61, 1, 0], ['Pump output', 'gpm', 612, 5, 0], ['Efficiency', '%', 96, 0.4, 0], ['Lag strokes', 'stk', 5940, 0, 0], ['Lag time', 'min', 48.3, 0.3, 1]]],
    ['Hydraulics', [['ECD', 'ppg', 11.2, 0.05, 1], ['Hydrostatic', 'psi', 2220, 4, 0], ['BHCP', 'psi', 2302, 5, 0], ['Bit pressure', 'psi', 980, 9, 0], ['Bit power', 'hp', 350, 4, 0], ['Annular vel.', 'ft/min', 182, 3, 0]]]
  ];
  const figure = (v, d) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  /* The nine activities, each with the hours already spent in it, and what the readings look like during the ones that are played here. */
  const ACTIVITY = [['Rotary drilling', 'drill', 24130], ['Slide drilling', 'slide', 5200], ['Reaming', 'ream', 2285], ['Tripping', 'trip', 8130], ['Connection', 'joint', 3260], ['Circulation', 'circ', 4365], ['Casing', 'casing', 0], ['Waiting on cement', 'wait', 0], ['Stuck pipe', 'stuck', 0]];
  const LIVE = [['Off bottom', 'ft', 1], ['WOB', 'klb', 1], ['SPP', 'psi', 0], ['Torque', 'kft-lb', 1], ['RPM', 'rpm', 0], ['Hookload', 'klb', 0]];
  const PLAY = [[0, 4, [0, 22, 2620, 9.4, 118, 214]], [5, 2.5, [6, 0, 2480, 0, 0, 236]], [4, 2.5, [12, 0, 0, 0, 0, 42]], [1, 3.5, [0, 18, 2710, 0.6, 0, 218]], [3, 2.5, [94, 0, 0, 0, 0, 228]]], ROUND = PLAY.reduce((a, p) => a + p[1], 0);
  const clock = (s) => [s / 3600, (s % 3600) / 60, s % 60].map((v) => String(floor(v)).padStart(2, '0')).join(':');
  const statusAt = (T) => { let c = T % ROUND, i = 0; while (c >= PLAY[i][1]) { c -= PLAY[i][1]; i += 1; } const was = PLAY[(i + PLAY.length - 1) % PLAY.length][2], k = ease(c, 0, 0.7); return { on: PLAY[i][0], values: PLAY[i][2].map((v, n) => mix(was[n], v, k)), spent: (id) => PLAY.reduce((a, [p, d], n) => a + (p === id ? floor(T / ROUND) * d + (n < i ? d : n === i ? c : 0) : 0), 0), c }; };
  /* The pieces of a monitoring screen: where each one goes and how it is drawn. */
  const drilled = (t) => min(0.95, 0.1 + t * 0.055); /* while it is live the block only goes down, and the bit goes down with it */
  const PIECES = [
    { ic: 'chart', at: [98, 56, 268, 118], draw(x, t, L, X, Y, W) { say(x, 'Drilling trend', X + 14, Y + 19, 15, L.soft); [0, 1, 2].forEach((i) => line(x, [[X + 14, Y + 40 + i * 32], [X + W - 14, Y + 40 + i * 32]], L.line, 1)); [L.data, L.ai, L.start].forEach((c, i) => { const P = []; for (let a = 0; a <= 78; a += 1) P.push([X + 14 + a * 3, Y + 52 + i * 20 - wave(a * 0.12 + t * 1.5, i) * 13]); line(x, P, c, 2.3); }); } },
    { ic: 'gauge', at: [374, 56, 162, 118], draw(x, t, L, X, Y) { const cx = X + 81, cy = Y + 72, A = -PI * 1.1, S = PI * 1.2, k = 0.53 + 0.09 * wave(t * 0.7, 0); x.lineCap = 'butt'; x.lineWidth = 11; [[0, 0.2, L.data], [0.2, 0.82, L.ai], [0.82, 1, L.bad]].forEach(([a, b, c]) => { x.strokeStyle = c; x.beginPath(); x.arc(cx, cy, 46, A + S * a + 0.02, A + S * b - 0.02); x.stroke(); }); const a = A + S * k; line(x, [[cx, cy], [cx + cos(a) * 34, cy + sin(a) * 34]], L.ink, 3.4); dot(x, cx, cy, 6, L.ink); say(x, figure(k * 5000, 0), cx, cy + 24, 17, L.ink, { a: 'center', w: 600 }); say(x, 'SPP', X + 12, Y + 17, 15, L.soft); } },
    { ic: 'depth', at: [98, 182, 130, 116], draw(x, t, L, X, Y, W) { say(x, 'Bit depth', X + 14, Y + 21, 15, L.soft); say(x, 'ft', X + W - 14, Y + 21, 15, L.soft, { a: 'right' }); say(x, figure(3921.3 + 45 * drilled(t), 1), X + 14, Y + 56, 25, L.ink, { w: 600 }); box(x, X + 14, Y + 86, W - 28, 9, 4.5, L.line); box(x, X + 14, Y + 86, (W - 28) * (0.5 + 0.4 * drilled(t)), 9, 4.5, L.data); } },
    { ic: 'drill', at: [236, 182, 130, 116], draw(x, t, L, X, Y) { say(x, 'Rig status', X + 14, Y + 21, 15, L.soft); tint(x, L.ai, 0.16, (c) => box(x, X + 14, Y + 36, 38, 38, 10, c)); icon(x, 'drill', X + 33, Y + 55, 25, L.ai, 1.9); dot(x, X + 66, Y + 55, 4.5 + sin(t * 4), L.ai); say(x, 'Drilling', X + 14, Y + 94, 19, L.ink, { w: 600 }); } },
    { ic: 'derrick', at: [374, 182, 162, 116], draw(x, t, L, X, Y) { const k = drilled(t); x.save(); x.beginPath(); x.roundRect(X + 1, Y + 1, 160, 114, 11); x.clip(); x.translate(X - 6, Y + 5); x.scale(0.355, 0.355); rig(x, t, L, k, t * 5, 0); x.restore(); say(x, 'Block', X + 106, Y + 38, 15, L.soft); say(x, figure(72.4 - 45 * k, 1), X + 106, Y + 60, 18, L.ink, { w: 600 }); say(x, 'ft', X + 146, Y + 61, 14, L.soft, { max: 12 }); } }
  ];
  const scada = [
    (x, t, L) => {
      plc(x, t, L, 32, 14); daq(x, t, L, 300, 14);
      [[24, 'Siemens S7 PLC', 'Switches, pulses, transmitters', L.ai], [300, 'National Instruments', 'High-rate analog voltage', L.start]].forEach(([X, a, b, c], i) => {
        say(x, a, X, 183, 18, L.ink, { w: 600 }); say(x, b, X, 206, 15, L.soft); box(x, X, 224, 236, 78, 12, L.card, L.line); x.save(); x.beginPath(); x.rect(X + 10, 226, 216, 74); x.clip();
        if (!i) { /* pulses that are counted, over a level that is polled */ const P = [], o = (t * 34) % 36; for (let k = -1; k < 8; k += 1) { const X0 = X + 226 - k * 36 - 36 + 36 - o; P.unshift([X0 - 18, 256], [X0 - 18, 238], [X0, 238], [X0, 256]); } line(x, P, c, 2.4); const Q = [], n = floor(t * 1.2), f = (t * 1.2) % 1; for (let k = 10; k >= -1; k -= 1) { const y = 282 - 9 * wave((n - k) * 0.8, 1), X0 = X + 226 - (k + f) * 28; Q.push([X0, y], [X0 + 28, y]); } line(x, Q, L.data, 2.4); }
        else { const P = []; for (let a = 0; a <= 108; a += 1) P.push([X + 10 + a * 2, 263 - 27 * wave(a * 0.13 + t * 2.2, 2)]); line(x, P, c, 2); P.forEach((p, a) => { if (a % 4 === 0) dot(x, p[0], p[1], 2.7, c); }); }
        x.restore();
      });
    },
    (x, t, L) => {
      const EACH = 2.45, g = floor(t / EACH) % 4, s = t % EACH, now = floor(t * 2) * 0.4; let X = 24;
      CHANNELS.forEach(([n], i) => { x.font = `600 15px ${FONT}`; const w = x.measureText(n).width + 26; box(x, X, 14, w, 30, 9, i === g ? L.data : L.card, i === g ? L.data : L.line); say(x, n, X + w / 2, 30, 15, i === g ? L.card : L.soft, { a: 'center', w: 600 }); X += w + 8; }); say(x, 'Sample data', 536, 30, 15, L.soft, { a: 'right' });
      CHANNELS[g][1].forEach(([n, unit, m, a, d], i) => { const X0 = 24 + (i % 3) * 174, Y = 56 + floor(i / 3) * 128, v = (q) => m + a * wave(q, i + g); fade(x, t < EACH ? ease(t, 0.1 + i * 0.09, 0.35) : ease(s, i * 0.04, 0.25), () => { box(x, X0, Y, 164, 118, 13, L.card, L.line); say(x, n, X0 + 15, Y + 23, 16, L.soft); const f = figure(v(now), d); say(x, f, X0 + 15, Y + 53, 26, L.ink, { w: 600 }); const w = x.measureText(f).width; say(x, unit, X0 + 21 + w, Y + 56, 15, L.soft); const P = []; for (let q = 0; q <= 44; q += 1) P.push([X0 + 15 + q * 3, Y + 93 - (a ? wave(q * 0.15 + t * 1.4, i + g) * 14 : 0)]); line(x, P, [L.data, L.ai, L.start][i % 3], 2.3); }); });
    },
    (x, t, L) => {
      /* drilling down for 14 seconds, then the pipe is picked up off the bottom for 4 */
      const c = (t + 1) % 18, down = c < 14, k = down ? c / 14 : 1 - ease(c, 14, 4), p = rig(x, t, L, k, t * 5, down ? 0 : 1 - ease(c, 16.8, 1.2)), n = (v) => figure(v, 1);
      const show = (y, name, value, unit, color) => { box(x, 326, y, 210, 66, 12, L.card, color || L.line, color ? 2.2 : 1.5); say(x, name, 342, y + 19, 15, L.soft); say(x, value, 342, y + 45, 25, L.ink, { w: 600 }); const w = x.measureText(value).width; say(x, unit, 348 + w, y + 47, 15, L.soft); };
      [[p.block, 47, L.start, 14], [p.bit, 122, L.data, 10]].forEach(([y, Y, color, d], i) => { line(x, [[160 + d, y], [302, y], [326, Y]], color, 1.8); const u = (t * 0.7 + i / 2) % 1; tint(x, color, 1 - u, (q) => { x.strokeStyle = q; x.lineWidth = 2; x.beginPath(); x.arc(160 + d, y, 4 + u * 11, 0, 7); x.stroke(); }); dot(x, 160 + d, y, 3.6, color); });
      show(14, 'Block position', n(72.4 - 45 * k), 'ft', L.start); show(89, 'Bit depth', n(3921.3 + 45 * k), 'ft', L.data); show(164, 'Hole depth', n(3921.3 + 45 * (down ? k : 1)), 'ft'); show(239, 'ROP', down ? figure(62 + 5 * wave(floor(t * 2) * 0.4, 2), 1) : '0.0', 'ft/hr');
      const word = down ? 'Drilling' : 'Off bottom'; x.font = `600 14px ${FONT}`; pill(x, word, 526 - x.measureText(word).width - 19.6, 247, down ? L.ai : L.start, L.card, 14);
    },
    (x, t, L) => {
      const T = t + 2, s = statusAt(T);
      ACTIVITY.forEach(([n, ic, base], i) => { const X = 24 + (i % 3) * 174, Y = 14 + floor(i / 3) * 70, on = s.on === i; box(x, X, Y, 164, 62, 12, L.card, L.line); if (on) { tint(x, L.data, 0.14, (c) => box(x, X, Y, 164, 62, 12, c)); box(x, X, Y, 164, 62, 12, null, L.data, 2.4 + (1 - ease(s.c, 0, 0.5)) * 4); } icon(x, ic, X + 23, Y + 31, 25, on ? L.data : L.soft, on ? 1.9 : 1.5); say(x, n, X + 43, Y + 21, 15, on ? L.ink : L.soft, { w: 600, max: 114 }); say(x, clock(base + s.spent(i)), X + 43, Y + 43, 17, on ? L.ink : L.soft, { w: on ? 600 : 500 }); });
      LIVE.forEach(([n, unit, d], i) => { const X = 24 + i * 87; box(x, X, 226, 77, 80, 11, L.card, L.line); say(x, n, X + 38.5, 245, 14, L.soft, { a: 'center', max: 66 }); say(x, figure(s.values[i], d), X + 38.5, 268, 19, L.ink, { a: 'center', w: 600 }); say(x, unit, X + 38.5, 290, 14, L.soft, { a: 'center' }); });
    },
    (x, t, L) => {
      /* The screen is put together piece by piece, then it goes live. */
      const c = t % 18, EACH = 0.62, live = c > 3.6, out = 1 - ease(c, 17.3, 0.6); box(x, 12, 10, 536, 300, 15, L.field, L.line); box(x, 12, 10, 74, 300, [15, 0, 0, 15], L.card, L.line);
      say(x, 'Monitor 1', 100, 33, 16, L.ink, { w: 600 }); const word = live ? 'Live' : 'Editing'; x.font = `600 14px ${FONT}`; const w = x.measureText(word).width + 19.6; pill(x, word, 536 - w, 20, live ? L.ai : L.start, L.card, 14);
      if (!live) tint(x, L.soft, 0.35, (q) => { for (let a = 100; a < 540; a += 21) for (let b = 60; b < 302; b += 21) dot(x, a, b, 1.1, q); });
      let hand = null;
      PIECES.forEach((p, i) => {
        const [X, Y, W, H] = p.at, at = 0.35 + i * EACH, y = 48 + i * 56, k = ease(c, at, EACH * 0.8), held = c >= at && c < at + EACH * 0.8, placed = c >= at + EACH * 0.8; box(x, 28, y - 20, 42, 42, 10, held ? L.data : L.field, held ? L.data : L.line); icon(x, p.ic, 49, y + 1, 24, held ? L.card : L.soft, 1.6);
        if (held) { const s = mix(0.3, 1, k), cx = mix(49, X + W / 2, k), cy = mix(y, Y + H / 2, k); x.save(); x.setLineDash([6, 5]); box(x, X, Y, W, H, 12, null, L.data, 1.6); x.restore(); tint(x, L.data, 0.2, (q) => box(x, cx - (W * s) / 2, cy - (H * s) / 2, W * s, H * s, 12, q)); box(x, cx - (W * s) / 2, cy - (H * s) / 2, W * s, H * s, 12, null, L.data, 2); hand = [cx, cy]; }
        if (placed) fade(x, out, () => { const u = 1 - ease(c, at + EACH * 0.8, 0.3); box(x, X, Y, W, H, 12, L.card, u > 0 ? L.data : L.line, 1.5 + u * 2); p.draw(x, live ? c - 3.6 : 0, L, X, Y, W, H); });
      });
      if (hand) { const [a, b] = hand; x.beginPath(); [[0, 0], [0, 19], [4.6, 15], [8, 22], [11.4, 20.4], [8, 13.6], [14, 13.2]].forEach(([i, j]) => x.lineTo(a + i, b + j)); x.closePath(); x.fillStyle = L.ink; x.fill(); x.strokeStyle = L.card; x.lineWidth = 1.6; x.stroke(); }
    }
  ];

  /* ---------- Drilling Log ---------- */
  /* The rocks of the log: [name, colour], in the colours of a printed legend. */
  const STONE = { shale: ['Shale', '#bebebe'], silt: ['Siltstone', '#f79fc4'], sand: ['Sandstone', '#f2a32a'], lime: ['Limestone', '#74c7e8'], anhy: ['Anhydrite', '#d2f0c2'], dolo: ['Dolomite', '#4fb9b2'] };
  const TOP = 3000, LAYERS = [['shale', 40], ['silt', 30], ['sand', 50], ['lime', 60], ['anhy', 30], ['dolo', 50], ['shale', 60], ['sand', 80], ['silt', 40], ['lime', 70], ['shale', 90]], DEEP = LAYERS.reduce((a, l) => a + l[1], 0);
  const MIXED = { shale: 'silt', silt: 'shale', sand: 'shale', lime: 'shale', anhy: 'lime', dolo: 'lime' }, chance = (i) => { const v = sin(i * 12.9898) * 43758.5453; return v - floor(v); };
  const rockAt = (d) => { let a = 0; return (LAYERS.find(([, h]) => { a += h; return d < a; }) || LAYERS[LAYERS.length - 1])[0]; };
  const sampleAt = (d) => { const n = floor(d / 10), main = rockAt(n * 10 + 5); return [main, [60, 70, 80, 90][floor(chance(n + 3) * 4)], MIXED[main]]; };
  const stone = (x, kind, X, Y, W, H, s = 12) => {
    x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.fillStyle = STONE[kind][1]; x.fillRect(X, Y, W, H); x.strokeStyle = x.fillStyle = 'rgba(20,28,33,.6)'; x.lineWidth = 1;
    for (let r = 0; r * s < H + s; r += 1) {
      const y = Y + r * s, odd = r % 2 ? s : 0; if (kind === 'lime' || kind === 'dolo' || kind === 'shale') { x.beginPath(); x.moveTo(X, y); x.lineTo(X + W, y); if (kind === 'shale') { x.moveTo(X, y + s / 2); x.lineTo(X + W, y + s / 2); } x.stroke(); } if (kind === 'shale') continue;
      for (let q = X - s * 2 + odd; q < X + W + s; q += s * 2) { x.beginPath(); if (kind === 'lime') { x.moveTo(q, y); x.lineTo(q, y + s); x.stroke(); } if (kind === 'dolo') { x.moveTo(q, y); x.lineTo(q - s * 0.5, y + s); x.stroke(); } if (kind === 'sand') { x.arc(q, y + s / 2, 1.2, 0, 7); x.arc(q + s, y + s / 2 + 1, 1, 0, 7); x.fill(); } if (kind === 'silt') { x.moveTo(q, y + s / 2); x.lineTo(q + s, y + s / 2); x.stroke(); } if (kind === 'anhy') { x.moveTo(q - 3, y + s * 0.25); x.lineTo(q, y + s * 0.75); x.lineTo(q + 3, y + s * 0.25); x.stroke(); } }
    }
    x.restore();
  };
  /* The rocks found in every 10 ft of cuttings, side by side by their share, and the beds they are read as. k says how many of them are there yet. */
  const cuttings = (x, X, Y, W, u, from, to, s, k = 1) => { for (let d = from; d < from + (to - from) * k; d += 10) { const [a, share, b] = sampleAt(d), w = (W * share) / 100, y = Y + (d - from) * u; stone(x, a, X, y, w, 10 * u + 0.4, s); stone(x, b, X + w, y, W - w, 10 * u + 0.4, s); } };
  const beds = (x, X, Y, W, u, from, to, s, edge, k = 1) => { let a = 0; x.save(); x.beginPath(); x.rect(X, Y, W, (to - from) * u * k); x.clip(); LAYERS.forEach(([kind, h]) => { if (a < to && a + h > from) { stone(x, kind, X, Y + (a - from) * u, W, h * u, s); line(x, [[X, Y + (a + h - from) * u], [X + W, Y + (a + h - from) * u]], edge, 1.2); } a += h; }); x.restore(); };
  /* The readings of the well, one for every 2 ft: drilling goes faster in sandstone, and the gas shows there. */
  const SPEED = { shale: 22, silt: 30, sand: 46, lime: 14, anhy: 9, dolo: 12 };
  const WELL = (() => {
    const o = { 'ROP': [], 'WOB': [], 'RPM': [], 'HKLD': [], 'TORQUE': [], 'FLOW IN': [], 'Total Gas': [], 'C1': [], 'C2': [], 'C3': [], 'iC4': [], 'nC4': [] }; let r = 24;
    for (let i = 0; i <= DEEP / 2; i += 1) {
      const d = i * 2, z = d / DEEP, j = (n) => chance(i * 7 + n) - 0.5; r = min(58, max(4, r + (SPEED[rockAt(d)] - r) * 0.25 + j(1) * 6));
      const gas = max(1.5, 4 + 160 * exp(-(((d - 95) / 18) ** 2)) + 420 * exp(-(((d - 360) / 24) ** 2)) + j(2) * 3), c1 = gas * 18 * (1 + j(3) * 0.2);
      Object.entries({ 'ROP': r, 'WOB': 22 + 8 * sin(z * 9) + j(4) * 4, 'RPM': 110 + 12 * sin(z * 5) + j(5) * 6, 'HKLD': 150 + 25 * z + j(6) * 6, 'TORQUE': 5200 + 1500 * sin(z * 12) + j(7) * 520, 'FLOW IN': 612 + j(8) * 10, 'Total Gas': gas, 'C1': c1, 'C2': c1 * 0.09, 'C3': c1 * 0.035, 'iC4': c1 * 0.008, 'nC4': c1 * 0.011 }).forEach(([n, v]) => o[n].push(v));
    }
    return o;
  })();
  /* [unit, left end, right end, whether the scale is logarithmic] */
  const RANGE = { 'ROP': ['ft/hr', 0, 60], 'WOB': ['klb', 0, 60], 'HKLD': ['klb', 100, 200], 'RPM': ['', 0, 200], 'TORQUE': ['ft.lbf', 0, 10000], 'Total Gas': ['UNIT', 1, 1000, 1], 'C1': ['ppm', 1, 10000, 1] };
  const plot = (x, name, X, W, Y, u, from, to, color, lw, dash) => { const [, a, b, log] = RANGE[name], P = []; for (let i = max(0, Math.ceil(from / 2)); i <= min(DEEP, to) / 2; i += 1) { const v = WELL[name][i]; P.push([X + W * clamp(log ? Math.log(v / a) / Math.log(b / a) : (v - a) / (b - a)), Y + (i * 2 - from) * u]); } if (P.length > 1) { x.save(); if (dash) x.setLineDash([5, 4]); line(x, P, color, lw); x.restore(); } };
  const FILES = [
    ['Drilling', [0, 116, 180, 240, 312, 398, 480], ['Depth', 'ROP', 'WOB', 'RPM', 'HKLD', 'TORQUE', 'FLOW IN'], ['ft', 'ft/hr', 'klb', '', 'klb', 'ft.lbf', 'gpm'], (n) => [figure(TOP + 80 + n * 2, 0), ...['ROP', 'WOB', 'RPM', 'HKLD', 'TORQUE', 'FLOW IN'].map((p) => figure(WELL[p][40 + n], p === 'ROP' || p === 'WOB' || p === 'HKLD' ? 1 : 0))]],
    ['Gas', [0, 146, 220, 286, 352, 416, 480], ['Depth', 'Total Gas', 'C1', 'C2', 'C3', 'iC4', 'nC4'], ['ft', 'UNIT', 'ppm', 'ppm', 'ppm', 'ppm', 'ppm'], (n) => [figure(TOP + 80 + n * 4, 0), ...['Total Gas', 'C1', 'C2', 'C3', 'iC4', 'nC4'].map((p) => figure(WELL[p][40 + n * 2], p === 'Total Gas' ? 1 : 0))]],
    ['Cuttings', [0, 120, 480], ['Top', 'Base', 'Rocks'], ['ft', 'ft', '%'], (n) => { const [a, share, b] = sampleAt(80 + n * 10); return [figure(TOP + 80 + n * 10, 0), figure(TOP + 90 + n * 10, 0), `${STONE[a][0]} ${share}, ${STONE[b][0]} ${100 - share}`]; }]
  ];
  const TRACKS = [[['ROP', 'ink']], [['WOB', 'ink'], ['HKLD', 'start']], [['RPM', 'ink'], ['TORQUE', 'data', 1]], [['Total Gas', 'ai'], ['C1', 'data']]];
  let strip = null;
  /* The rocks of the whole log on one long sheet, painted once. */
  const core = () => { if (!strip) { strip = document.createElement('canvas'); strip.width = 264; strip.height = DEEP * 2; const x = strip.getContext('2d'); x.scale(2, 2); cuttings(x, 0, 0, 64, 1, 0, DEEP, 8); beds(x, 64, 0, 68, 1, 0, DEEP, 9, '#1a2429'); } return strip; };
  const log = [
    (x, t, L) => {
      const EACH = 2.45, g = floor(t / EACH) % 3, s = t % EACH, [, C, names, units, row] = FILES[g]; let X = 40;
      FILES.forEach(([n], i) => { x.font = `600 15px ${FONT}`; const w = x.measureText(n).width + 26; box(x, X, 12, w, 30, 9, i === g ? L.start : L.card, i === g ? L.start : L.line); say(x, n, X + w / 2, 28, 15, i === g ? L.card : L.soft, { a: 'center', w: 600 }); X += w + 8; }); say(x, 'Sample data', 520, 28, 15, L.soft, { a: 'right' });
      names.forEach((n, i) => say(x, n, 40 + C[i], 64, 16, L.ink, { w: 600, a: i ? 'right' : 'left' })); table(x, L, 40, 84, C, units, [0, 1, 2, 3, 4].map((i) => [row(i), t < EACH ? ease(t, 0.1 + i * 0.12, 0.3) : ease(s, i * 0.05, 0.25), floor(s * 2) === i ? L.start : null]), 41);
    },
    (x, t, L) => {
      [['Well name', 'Sample 1'], ['Logged depth', '3,000 to 3,600 ft']].forEach(([a, b], i) => { const X = 24 + i * 262, n = floor(clamp((t - 0.2 - i * 0.6) / 0.55) * b.length), on = n > 0 && n < b.length; box(x, X, 16, 250, 64, 12, L.card, on ? L.data : L.line, on ? 2.5 : 1.5); say(x, a, X + 16, 35, 15, L.soft); say(x, b.slice(0, n), X + 16, 60, 18, L.ink, { w: 600 }); });
      [['drilling.xlsx', 301, 'readings'], ['gas.xlsx', 151, 'readings'], ['cuttings.xlsx', 60, 'samples']].forEach(([n, rows, word], i) => { const y = 94 + i * 72, k = ease(t, 1.4 + i * 0.7, 1), done = k === 1; box(x, 24, y, 512, 62, 12, L.card, done ? L.ai : L.line, done ? 2 : 1.5); icon(x, 'sheet', 52, y + 31, 31, done ? L.ai : L.data, 1.5); say(x, n, 82, y + 23, 17, L.ink, { w: 600 }); say(x, `${floor(k * rows)} ${word}`, 520, y + 23, 16, done ? L.ai : L.soft, { a: 'right', w: 600 }); box(x, 82, y + 41, 438, 8, 4, L.line); if (k > 0.02) box(x, 82, y + 41, 438 * k, 8, 4, done ? L.ai : L.data); });
    },
    (x, t, L) => TRACKS.forEach((curves, i) => {
      const k = ease(t, 0.15 + i * 0.3, 0.55), X = 24 + i * 130 + (1 - k) * 40, W = 122, log10 = RANGE[curves[0][0]][3];
      fade(x, k, () => {
        box(x, X, 12, W, 296, 13, L.card, L.line); x.save(); x.beginPath(); x.roundRect(X, 12, W, 296, 13); x.clip();
        for (let g = 1; g < 6; g += 1) line(x, [[X, 98 + g * 35], [X + W, 98 + g * 35]], L.line, 1); (log10 ? [1 / 3, 2 / 3] : [0.25, 0.5, 0.75]).forEach((q) => line(x, [[X + W * q, 98], [X + W * q, 308]], L.line, 1)); line(x, [[X, 98], [X + W, 98]], L.soft, 1.4);
        curves.forEach(([n, c, dash], j) => { const [unit, a, b] = RANGE[n], y = 27 + j * 38 + (curves.length === 1 ? 19 : 0); say(x, unit ? `${n} (${unit})` : n, X + W / 2, y, 14, L[c], { a: 'center', w: 600, max: W - 14 }); say(x, figure(a, 0), X + 8, y + 18, 13, L.soft); const l = X + 15 + x.measureText(figure(a, 0)).width; say(x, figure(b, 0), X + W - 8, y + 18, 13, L.soft, { a: 'right' }); const r = X + W - 15 - x.measureText(figure(b, 0)).width; x.save(); if (dash) x.setLineDash([5, 4]); line(x, [[l, y + 18], [r, y + 18]], L[c], 2); x.restore(); plot(x, n, X + 6, W - 12, 98, 0.35, 0, DEEP * ease(t, 0.6 + i * 0.3 + j * 0.2, 1.6), L[c], 1.7, dash); });
        x.restore(); box(x, X, 12, W, 296, 13, null, L.line);
      });
    }),
    (x, t, L) => {
      const u = 1.92, Y = 40, k = floor(ease(t, 0.3, 2) * 14) / 14, q = ease(t, 2.1, 1.3), on = q > 0 && q < 1 ? rockAt(140 * q) : rockAt(((t * 22) % 140)); say(x, 'Cuttings (%)', 72, 22, 15, L.ink, { w: 600 }); say(x, 'Lithology', 198, 22, 15, L.ink, { w: 600 });
      [0, 40, 80, 120].forEach((d) => { say(x, figure(TOP + d, 0), 62, Y + d * u + 1, 14, L.soft, { a: 'right' }); line(x, [[66, Y + d * u], [72, Y + d * u]], L.soft, 1.2); });
      box(x, 72, Y, 112, 140 * u, 2, L.card, L.line); box(x, 198, Y, 92, 140 * u, 2, L.card, L.line); if (k > 0) cuttings(x, 72, Y, 112, u, 0, 140, 10, k); if (q > 0) { beds(x, 198, Y, 92, u, 0, 140, 12, '#1a2429', q); if (q < 1) line(x, [[72, Y + 140 * u * q], [290, Y + 140 * u * q]], L.data, 2.6); }
      Object.entries(STONE).forEach(([kind, [name]], i) => { const y = 14 + i * 49.4, lit = q > 0 && on === kind; box(x, 316, y, 220, 42, 11, L.card, lit ? L.data : L.line, lit ? 2.5 : 1.5); stone(x, kind, 326, y + 8, 48, 26, 9); say(x, name, 388, y + 22, 17, L.ink, lit ? { w: 600 } : {}); });
    },
    (x, t, L) => {
      /* The paper comes up out of the printer, the shallow end first. The names of the columns stay in view. */
      const INK = '#1a2429', RED = '#c9352d', BLUE = '#1f5fbf', HEAD = 74, LONG = HEAD + DEEP + 46, off = (t * 26) % LONG, B = 272, C = [44, 92, 156, 224, 312, 414, 516];
      x.save(); x.beginPath(); x.rect(44, 0, 472, B); x.clip(); box(x, 44, 0, 472, B, 0, '#ffffff');
      [0, 1].forEach((n) => {
        const y0 = 34 - off + n * LONG, g = y0 + HEAD, end = g + DEEP; if (y0 > B || end + 46 < 0) return;
        say(x, 'DRILLING LOG', 280, y0 + 24, 19, INK, { a: 'center', w: 700 }); say(x, 'Well: Sample 1      Scale 1 : 500', 280, y0 + 49, 14, '#4a5a62', { a: 'center' });
        const from = max(0, floor((0 - g) / 2) * 2), to = min(DEEP, B - g + 4); if (to <= from) return;
        for (let d = Math.ceil(from / 25) * 25; d <= to; d += 25) line(x, [[224, g + d], [516, g + d]], d % 50 ? '#e6ecee' : '#c4ced3', 1); [0.25, 0.5, 0.75].forEach((q) => { line(x, [[224 + 88 * q, max(0, g)], [224 + 88 * q, min(B, end)]], '#e6ecee', 1); line(x, [[312 + 102 * q, max(0, g)], [312 + 102 * q, min(B, end)]], '#e6ecee', 1); }); [1 / 3, 2 / 3].forEach((q) => line(x, [[414 + 102 * q, max(0, g)], [414 + 102 * q, min(B, end)]], '#d5dee1', 1));
        x.drawImage(core(), 92, g, 132, DEEP); for (let d = Math.ceil(from / 50) * 50; d <= to; d += 50) say(x, figure(TOP + d, 0), 87, g + d + (d ? 0 : 8), 13, INK, { a: 'right' });
        const cut = (name, i, color, lw, dash) => plot(x, name, C[i] + 4, C[i + 1] - C[i] - 8, g + from, 1, from, to, color, lw, dash); cut('ROP', 3, INK, 1.6); cut('WOB', 4, INK, 1.6); cut('HKLD', 4, RED, 1.6); cut('Total Gas', 5, RED, 1.6); cut('C1', 5, BLUE, 1.5, 1);
        C.forEach((X) => line(x, [[X, g], [X, end]], '#74858d', 1.2)); line(x, [[44, g], [516, g]], INK, 1.5); line(x, [[44, end], [516, end]], INK, 1.5);
      });
      box(x, 44, 0, 472, 34, 0, '#eef2f3'); line(x, [[44, 34], [516, 34]], INK, 1.4); C.slice(1, 6).forEach((X) => line(x, [[X, 0], [X, 34]], '#b4c0c6', 1.1)); [['Depth', 68], ['Cuttings', 124], ['Lithology', 190], ['ROP', 268]].forEach(([n, X]) => say(x, n, X, 18, 14, INK, { a: 'center', w: 600, max: 62 })); say(x, 'WOB', 341, 18, 14, INK, { a: 'center', w: 600 }); say(x, 'HKLD', 385, 18, 14, RED, { a: 'center', w: 600 }); say(x, 'Total Gas', 452, 18, 14, RED, { a: 'center', w: 600, max: 60 }); say(x, 'C1', 498, 18, 14, BLUE, { a: 'center', w: 600 });
      const sh = x.createLinearGradient(0, B - 22, 0, B); sh.addColorStop(0, 'rgba(10,20,26,0)'); sh.addColorStop(1, 'rgba(10,20,26,.3)'); x.fillStyle = sh; x.fillRect(44, B - 22, 472, 22); x.restore();
      box(x, 18, B - 2, 524, 42, 12, L.ink); say(x, 'Printing', 40, B + 20, 17, L.field, { w: 600 }); dot(x, 518, B + 19, 5.5, sin(t * 6) > 0 ? '#35c98e' : '#2b6a5e');
    }
  ];

  /* ---------- Gas Monitor ---------- */
  /* The gases in the order they leave the column: [name, height of the peak, its place on a trace of 500, amount in ppm, atoms of carbon, bonds]. */
  const chain = (n) => Array.from({ length: n }, (_, i) => [i - (n - 1) / 2, n > 1 ? (i % 2 ? -0.3 : 0.3) : 0]), linked = (n) => Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);
  const GAS = [['C1', 0.95, 40, 4200, chain(1), []], ['C2', 0.55, 112, 1900, [[-0.5, 0], [0.5, 0]], linked(2)], ['C3', 0.72, 184, 1650, chain(3), linked(3)], ['iC4', 0.32, 256, 480, [[-0.9, 0.5], [0, 0], [0.9, 0.5], [0, -1]], [[0, 1], [1, 2], [1, 3]]], ['nC4', 0.48, 322, 760, chain(4), linked(4)], ['iC5', 0.18, 392, 260, [...chain(4), [-0.5, -1.3]], [...linked(4), [1, 4]]], ['nC5', 0.31, 456, 350, chain(5), linked(5)]];
  const HUES = { dark: ['#4a97e6', '#10b4af', '#b57ad4', '#85bd23', '#56b6f2', '#ee5550', '#f9b51c'], light: ['#1f6fc4', '#1f9e92', '#9e58be', '#6f9a12', '#3fa6e6', '#dd3d3e', '#e39700'] };
  const hues = (L) => HUES[isDark(L) ? 'dark' : 'light'];
  const inkOn = (c) => { const v = parseInt(c.slice(1), 16); return 0.3 * (v >> 16) + 0.59 * ((v >> 8) & 255) + 0.11 * (v & 255) > 142 ? '#10181c' : '#ffffff'; };
  /* The carbon atoms of one molecule, s apart, turned by a. */
  const molecule = (x, L, i, X, Y, s, a = 0) => {
    const [, , , , atoms, bonds] = GAS[i], c = hues(L)[i], r = s * 0.44, at = atoms.map(([p, q]) => [X + (p * cos(a) - q * sin(a)) * s, Y + (p * sin(a) + q * cos(a)) * s]);
    bonds.forEach(([p, q]) => line(x, [at[p], at[q]], L.soft, s * 0.2));
    at.forEach(([p, q]) => { dot(x, p, q, r, c); const g = x.createRadialGradient(p - r * 0.35, q - r * 0.4, r * 0.1, p, q, r); g.addColorStop(0, 'rgba(255,255,255,.65)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.beginPath(); x.arc(p, q, r, 0, 7); x.fill(); if (s > 13) say(x, 'C', p, q + 0.5, r * 1.25, inkOn(c), { a: 'center', w: 700 }); });
  };
  const signal = (a) => GAS.reduce((v, [, h, p], i) => { const d = a - p, w = 6.5 + i; return v + h * exp(-(d * d) / (2 * w * w * (d > 0 ? 1.6 : 1))); }, 0.012);
  /* The signal of one analysis, every peak in the colour of its gas. k is how much of it has been drawn. */
  const analysis = (x, L, X, base, W, H, k, lw) => {
    const u = W / 500, edges = [0, ...GAS.slice(1).map(([, , p], i) => (p + GAS[i][2]) / 2), 500];
    GAS.forEach((g, i) => { const P = [], to = min(edges[i + 1], 500 * k); for (let a = edges[i]; a <= to + 0.01; a += 2) P.push([X + a * u, base - signal(a) * H]); if (P.length < 2) return; const c = hues(L)[i]; tint(x, c, 0.26, () => { x.fillStyle = c; x.beginPath(); x.moveTo(P[0][0], base); P.forEach((p) => x.lineTo(...p)); x.lineTo(P[P.length - 1][0], base); x.fill(); }); line(x, P, c, lw); });
  };
  const flow = (v) => 48 + 2.6 * wave(v, 0), trail = (x, X, Y, W, H, t, color) => { const P = []; for (let a = 0; a <= 100; a += 1) P.push([X + (a / 100) * W, Y - wave((a - 100) * 0.055 + t * 0.7, 0) * H]); line(x, P, color, 2.6); dot(x, ...P[100], 5, color); };
  const gas = [
    (x, t, L) => {
      say(x, 'Sample line', 280, 44, 20, L.ink, { a: 'center', w: 600 }); box(x, 24, 78, 512, 166, 60, L.card, L.line, 2); x.save(); x.beginPath(); x.roundRect(26, 80, 508, 162, 58); x.clip();
      [[0, 2, 1, 4], [3, 0, 6, 1], [1, 5, 0, 2], [0, 4, 0, 1]].forEach((lane, r) => lane.forEach((g, n) => { const u = (t * (0.034 + r * 0.007) + n / 4 + r * 0.09) % 1; molecule(x, L, g, -45 + u * 650, 104 + r * 38.5 + sin(t * 0.9 + n * 2 + r) * 3, 17.5, sin(t * 0.4 + n + r * 2) * 0.35); }));
      x.restore(); box(x, 24, 78, 512, 166, 60, null, L.line, 2); say(x, 'A mixture of gases', 280, 278, 17, L.soft, { a: 'center' });
    },
    (x, t, L) => {
      /* the molecules leave the column one kind after the other, the lightest first */
      const c = (t + 0.4) % 6.4, now = GAS.findIndex(([, , p]) => abs(c - 1 - p / 100) < 0.24); box(x, 24, 40, 390, 92, 46, L.card, L.line, 2); tint(x, L.soft, 0.28, (q) => { for (let i = 0; i < 90; i += 1) dot(x, 42 + ((i * 47) % 354), 54 + ((i * 29) % 65), 2, q); }); say(x, 'Column', 40, 22, 15, L.soft); say(x, 'Detector', 482, 22, 15, L.soft, { a: 'center' });
      x.save(); x.beginPath(); x.rect(24, 40, 404, 92); x.clip(); GAS.forEach(([, , p], i) => { const X = 46 + (372 * (c - 0.15)) / (0.85 + p / 100); if (X > 40 && X < 440) fade(x, ease(c, 0, 0.3), () => { molecule(x, L, i, X, [86, 62, 110, 88, 58, 118, 81][i], 13.5, 0.1 * sin(t * 2 + i)); }); }); x.restore();
      const hue = now < 0 ? null : hues(L)[now]; box(x, 428, 40, 108, 92, 16, L.card, hue || L.line, hue ? 3 : 2); if (hue) say(x, GAS[now][0], 482, 87, 30, hue, { a: 'center', w: 700 }); else icon(x, 'wave', 482, 86, 40, L.soft, 1.5);
      box(x, 24, 152, 512, 150, 14, L.card, L.line); say(x, 'Total Gas', 44, 178, 16, L.soft); say(x, figure(flow(t * 0.7), 1), 470, 182, 29, L.ink, { a: 'right', w: 600 }); say(x, 'UNIT', 478, 185, 15, L.soft); [220, 250, 280].forEach((y) => line(x, [[44, y], [516, y]], L.line, 1.1)); trail(x, 44, 250, 470, 36, t, L.start);
    },
    (x, t, L) => {
      const D = isDark(L), y = 142, pcb = D ? '#1d7a50' : '#23905f';
      /* the readings slide out from behind the bench and in behind the screen */
      line(x, [[202, y], [366, y]], L.line, 3); for (let i = 0; i < 3; i += 1) { const v = t * 0.21 + i / 3, u = v % 1, g = (floor(v) * 3 + i) % 7, X = mix(188, 380, u), c = hues(L)[g]; fade(x, clamp(sin(u * PI) * 6), () => { box(x, X - 23, y - 15, 46, 30, 9, c); say(x, GAS[g][0], X, y + 1, 16, inkOn(c), { a: 'center', w: 700 }); }); }
      /* the small computer of the bench */
      box(x, 24, 76, 168, 126, 11, pcb, D ? '#0f4a30' : '#17694a', 1.5); [[34, 86], [176, 86], [34, 192], [176, 192]].forEach(([a, b]) => { dot(x, a, b, 4.4, '#e7c87a'); dot(x, a, b, 2.2, L.card); }); box(x, 46, 82, 116, 13, 2, '#14191d'); for (let i = 0; i < 16; i += 1) { dot(x, 51 + i * 7.1, 86, 1.6, '#e7c87a'); dot(x, 51 + i * 7.1, 91, 1.6, '#e7c87a'); }
      box(x, 72, 114, 44, 44, 4, '#c9d2d7'); box(x, 77, 119, 34, 34, 3, '#9aa7af'); box(x, 40, 118, 22, 30, 2, '#14191d'); [106, 136, 166].forEach((b, i) => box(x, 162, b, 38, 24, 3, i === 2 ? '#aeb9c0' : '#dde3e6', '#77858e', 1)); box(x, 56, 186, 24, 20, 3, '#c9d2d7', '#77858e', 1); box(x, 92, 188, 20, 17, 3, '#c9d2d7', '#77858e', 1); dot(x, 132, 186, 3.6, sin(t * 7) > -0.2 ? '#7dffb4' : '#0f4a30');
      say(x, 'Raspberry Pi', 108, 232, 18, L.ink, { a: 'center', w: 600 }); say(x, 'Gas bench', 108, 256, 15, L.soft, { a: 'center' });
      /* the computer with the application */
      box(x, 368, 62, 168, 122, 11, L.card, L.soft, 2.4); box(x, 438, 184, 28, 16, 0, L.soft); box(x, 414, 199, 76, 7, 3.5, L.soft); const n = floor(t * 0.62); say(x, 'Total Gas', 382, 84, 14, L.soft); say(x, figure(flow(n), 1), 522, 85, 20, L.ink, { a: 'right', w: 600 }); line(x, [[382, 170], [522, 170]], L.line, 1.4); analysis(x, L, 382, 170, 140, 62, clamp((t * 0.22) % 1.25), 1.8);
      say(x, 'Gas Monitor', 452, 232, 18, L.ink, { a: 'center', w: 600 }); say(x, 'Desktop application', 452, 256, 15, L.soft, { a: 'center' });
    },
    (x, t, L) => {
      const k = ease(t, 0.2, 3.2), X = 32, B = 270; [0, 1, 2].forEach((i) => line(x, [[X, 110 + i * 53], [X + 500, 110 + i * 53]], L.line, 1)); line(x, [[X, B], [X + 500, B]], L.soft, 1.6); analysis(x, L, X, B, 500, 192, k, 3);
      GAS.forEach(([n, h, p], i) => fade(x, clamp((k * 500 - p) / 14), () => { const c = hues(L)[i], y = B - h * 192 - 33; molecule(x, L, i, X + p, y + (i === 3 ? 4 : i === 5 ? 6 : 0) + sin(t * 1.6 + i) * 2, 15.5); say(x, n, X + p, B + 20, 18, c, { a: 'center', w: 700 }); })); say(x, 'Retention time', X + 500, 309, 14, L.soft, { a: 'right' });
    },
    (x, t, L) => {
      const run = floor(t / 4.4), k = ease(t % 4.4, 0.1, 2.2), ppm = GAS.map(([, , , v], i) => v * (1 + 0.05 * sin(run * 2.1 + i * 1.7))), H = hues(L);
      box(x, 24, 14, 146, 106, 13, L.card, L.start, 2); say(x, 'Total Gas', 40, 36, 16, L.soft); say(x, figure(flow(t * 0.7), 1), 40, 72, 34, L.ink, { w: 600 }); say(x, 'UNIT', 40, 102, 15, L.soft);
      GAS.forEach(([n], i) => { const X = 180 + (i % 4) * 90, Y = 14 + floor(i / 4) * 56; box(x, X, Y, 86, 50, 10, L.card, L.line); dot(x, X + 13, Y + 16, 4.5, H[i]); say(x, n, X + 23, Y + 17, 15, L.soft, { w: 600 }); say(x, figure(ppm[i], 0), X + 76, Y + 37, 17, L.ink, { a: 'right', w: 600 }); }); say(x, 'ppm', 493, 96, 15, L.soft, { a: 'center' });
      box(x, 24, 130, 312, 176, 13, L.card, L.line); say(x, 'Latest analysis', 40, 152, 15, L.soft); line(x, [[40, 288], [320, 288]], L.line, 1.4); analysis(x, L, 40, 288, 280, 108, k, 2.3);
      box(x, 346, 130, 190, 176, 13, L.card, L.line); say(x, 'Trend', 362, 152, 15, L.soft); [186, 220, 254, 288].forEach((y) => line(x, [[362, y], [520, y]], L.line, 1)); trail(x, 362, 236, 156, 44, t, L.start);
    }
  ];

  /* ---------- Lumeria ---------- */
  /* The application is black and gold, so its screens keep these colours on a light page too. */
  const G = { bg: '#15110b', card: '#231c12', edge: '#54452b', gold: '#e9c06a', deep: '#a8742a', text: '#f7eedb', soft: '#c0b193', lapis: '#24427c', night: '#101f3f', teal: '#2f9d92', red: '#b8492f' };
  const SERIF = 'Georgia, "Times New Roman", serif', EYE = '#4fd6b0';
  const poly = (x, pts, fill) => { x.beginPath(); pts.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fillStyle = fill; x.fill(); };
  const ramp = (x, a, b, c, d, stops) => { const g = x.createLinearGradient(a, b, c, d); stops.forEach(([k, v]) => g.addColorStop(k, v)); return g; };
  const glow = (x, X, Y, r, from, to) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, from); g.addColorStop(1, to); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); };
  const inside = (x, X, Y, W, H, r, f) => { x.save(); x.beginPath(); x.roundRect(X, Y, W, H, r); x.clip(); f(); x.restore(); };
  /* A detailed drawing is painted once and kept, then it costs as much as a photograph. */
  const kept = {};
  const keep = (name, W, H, f, z = 3) => { if (!kept[name]) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W * z; c.height = H * z; g.scale(z, z); f(g); kept[name] = c; } return kept[name]; };

  /* The mask of Tutankhamun, on a sheet of 260 x 290 with the middle of the face at (130, 112) */
  const mask = () => keep('mask', 260, 290, (x) => {
    x.translate(130, 112); x.lineCap = x.lineJoin = 'round';
    const both = (f) => [1, -1].forEach((d) => { x.save(); x.scale(d, 1); f(d); x.restore(); });
    const path = (p) => { x.beginPath(); p.forEach((q) => (q.length === 2 ? x[p.indexOf(q) ? 'lineTo' : 'moveTo'](...q) : x.bezierCurveTo(...q))); };
    /* a soft shadow or light along a curve: many thin strokes over each other */
    const soft = (p, rgb, w, a) => { for (let i = 6; i > 0; i -= 1) { path(p); x.lineWidth = (w * i) / 6; x.strokeStyle = `rgba(${rgb},${a / 5})`; x.stroke(); } };
    const blue = '#2b4f8c', night = '#152a52', edge = '#6f4712';
    const gold = (a, b) => ramp(x, a, 0, b, 0, [[0, '#9a6a24'], [0.2, '#d6a04a'], [0.4, '#fbe3a4'], [0.6, '#dcaa54'], [1, '#855819']]);

    /* the broad collar, rows of beads around the neck */
    x.save(); path([[-106, 170], [-110, 128, -100, 96, -58, 74], [58, 74], [100, 96, 110, 128, 106, 170]]); x.closePath(); x.clip(); x.fillStyle = gold(-108, 108); x.fillRect(-120, 50, 240, 130);
    for (let i = 0; i < 11; i += 1) { const r = 46 + i * 9; if (i % 2) continue; x.beginPath(); x.ellipse(0, 56, r, r, 0, 0, PI); x.strokeStyle = [blue, '#3a9a94', '#b9553a'][(i / 2) % 3]; x.lineWidth = 7; x.stroke(); x.strokeStyle = 'rgba(255,230,170,.8)'; x.lineWidth = 0.9; for (let a = 0.02; a < PI; a += 4 / r) { x.beginPath(); x.moveTo(cos(a) * (r - 3.6), 56 + sin(a) * (r - 3.6)); x.lineTo(cos(a) * (r + 3.6), 56 + sin(a) * (r + 3.6)); x.stroke(); } }
    x.fillStyle = ramp(x, -108, 0, 108, 0, [[0, 'rgba(24,12,2,.55)'], [0.25, 'rgba(24,12,2,0)'], [0.65, 'rgba(24,12,2,.05)'], [1, 'rgba(24,12,2,.62)']]); x.fillRect(-120, 50, 240, 130); x.restore();

    /* the striped headdress */
    const hood = [[0, -98], [40, -98, 66, -80, 73, -44], [78, -14, 88, 22, 103, 52], [106, 60, 98, 70, 84, 76], [70, 81, 58, 82, 48, 82], [-48, 82], [-58, 82, -70, 81, -84, 76], [-98, 70, -106, 60, -103, 52], [-88, 22, -78, -14, -73, -44], [-66, -80, -40, -98, 0, -98]];
    x.save(); path(hood); x.fillStyle = gold(-103, 103); x.shadowColor = 'rgba(0,0,0,.42)'; x.shadowBlur = 22; x.shadowOffsetY = 8; x.fill(); x.shadowColor = 'transparent'; x.clip();
    both(() => { for (let i = 0; i < 23; i += 1) { const y = -118 + i * 9.2; x.beginPath(); x.moveTo(-1, y); x.bezierCurveTo(36, y, 66, y + 16, 112, y + 40); x.lineTo(112, y + 45); x.bezierCurveTo(66, y + 20.6, 36, y + 4.6, -1, y + 4.6); x.closePath(); x.fillStyle = ramp(x, 0, 0, 104, 0, [[0, '#33599a'], [1, night]]); x.fill(); } });
    soft([[-46, 70], [-56, 30, -58, -20, -44, -48]], '18,8,0', 22, 0.34); soft([[46, 70], [56, 30, 58, -20, 44, -48]], '18,8,0', 22, 0.34);
    x.fillStyle = ramp(x, -103, 0, 103, 0, [[0, 'rgba(16,8,0,.6)'], [0.2, 'rgba(16,8,0,.08)'], [0.38, 'rgba(255,244,212,.2)'], [0.62, 'rgba(16,8,0,.04)'], [1, 'rgba(16,8,0,.68)']]); x.fillRect(-110, -110, 220, 200); x.fillStyle = ramp(x, 0, -98, 0, -40, [[0, 'rgba(16,8,0,.34)'], [0.35, 'rgba(255,246,216,.12)'], [1, 'rgba(255,246,216,0)']]); x.fillRect(-110, -110, 220, 80); x.restore(); path(hood); x.strokeStyle = edge; x.lineWidth = 1.4; x.stroke();
    /* its two ends on the chest */
    both((d) => { const end = [[47, 24], [57, 44, 59, 64, 58, 86], [55, 152], [25, 152], [23, 62], [36, 54, 44, 42, 47, 24]]; x.save(); path(end); x.closePath(); x.fillStyle = '#dcaa54'; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 12; x.shadowOffsetY = 4; x.fill(); x.shadowColor = 'transparent'; x.clip(); for (let y = 26; y < 156; y += 7.6) { x.fillStyle = blue; x.fillRect(16, y, 46, 3.8); } x.fillStyle = ramp(x, 22, 0, 60, 0, d < 0 ? [[0, 'rgba(16,8,0,.45)'], [0.5, 'rgba(255,244,212,.22)'], [1, 'rgba(16,8,0,.3)']] : [[0, 'rgba(255,244,212,.12)'], [1, 'rgba(16,8,0,.58)']]); x.fillRect(16, 10, 48, 146); x.fillStyle = ramp(x, 0, 44, 0, 84, [[0, 'rgba(16,8,0,.5)'], [1, 'rgba(16,8,0,0)']]); x.fillRect(16, 10, 48, 76); x.restore(); path(end); x.closePath(); x.strokeStyle = edge; x.lineWidth = 1.2; x.stroke(); });
    /* the neck, in the shade of the chin */
    path([[-24, 46], [-23, 82], [23, 82], [24, 46]]); x.fillStyle = ramp(x, 0, 48, 0, 84, [[0, '#5f3c10'], [1, '#a87630']]); x.fill();

    /* the ears */
    both((d) => { path([[46, -12], [55, -20, 62, -10, 60, 2], [59, 12, 55, 22, 49, 22], [45, 18, 45, 0, 46, -12]]); x.closePath(); x.fillStyle = ramp(x, 44, 0, 62, 0, d < 0 ? [[0, '#a87630'], [1, '#e7b963']] : [[0, '#b98238'], [1, '#8a5c1e']]); x.fill(); x.strokeStyle = edge; x.lineWidth = 1; x.stroke(); soft([[56, -8], [58, 0, 55, 8, 51, 12]], '92,54,10', 4, 0.7); dot(x, 51.5, 17, 1.7, '#5f3c10'); });

    /* the face: full cheeks and a round chin */
    const face = [[0, -50], [32, -50, 48, -38, 48, -12], [48, 8, 46, 24, 38, 37], [30, 50, 15, 60, 0, 60], [-15, 60, -30, 50, -38, 37], [-46, 24, -48, 8, -48, -12], [-48, -38, -32, -50, 0, -50]];
    x.save(); path(face); x.fillStyle = ramp(x, -48, 0, 48, 0, [[0, '#bd8738'], [0.18, '#e6b860'], [0.42, '#f9dc99'], [0.62, '#eabf6b'], [0.84, '#c89042'], [1, '#96651f']]); x.shadowColor = 'rgba(20,8,0,.6)'; x.shadowBlur = 16; x.fill(); x.shadowColor = 'transparent'; x.clip();
    x.fillStyle = ramp(x, 0, 30, 0, 62, [[0, 'rgba(128,78,18,0)'], [1, 'rgba(118,68,12,.5)']]); x.fillRect(-50, 26, 100, 40);
    glow(x, -28, 18, 21, 'rgba(255,247,218,.62)', 'rgba(255,247,218,0)'); glow(x, 27, 18, 19, 'rgba(255,240,196,.4)', 'rgba(255,240,196,0)'); glow(x, -6, -36, 26, 'rgba(255,247,218,.4)', 'rgba(255,247,218,0)'); glow(x, -2, 52, 11, 'rgba(255,240,196,.5)', 'rgba(255,240,196,0)');
    both(() => { glow(x, 22, -12, 21, 'rgba(136,84,22,.3)', 'rgba(136,84,22,0)'); soft([[14, 28], [19, 32, 21, 38, 19, 43]], '136,84,22', 6, 0.16); });
    /* the nose: shade on its sides, light on its back */
    soft([[9, -18], [5, -8, 6, 6, 11, 16]], '122,72,14', 8, 0.42); soft([[-9, -18], [-5, -8, -6, 6, -11, 16]], '150,96,30', 6, 0.26); soft([[-0.5, -22], [-0.5, 12]], '255,250,226', 5, 0.55); glow(x, -0.5, 17, 7.5, 'rgba(255,250,226,.75)', 'rgba(255,250,226,0)');
    path([[-11, 20], [-12, 13, -6, 13, -4, 17]]); x.strokeStyle = 'rgba(128,78,18,.65)'; x.lineWidth = 1.3; x.stroke(); path([[11, 20], [12, 13, 6, 13, 4, 17]]); x.stroke(); soft([[-10, 22], [-4, 26, 4, 26, 10, 22]], '110,62,10', 4, 0.6); both(() => { x.beginPath(); x.ellipse(5, 22, 2.7, 1.3, -0.25, 0, 7); x.fillStyle = '#5a350b'; x.fill(); });
    /* the lips */
    soft([[-9, 48], [-3, 50.5, 3, 50.5, 9, 48]], '122,72,14', 5, 0.42); path([[-16, 38], [-10, 33, -4, 31, 0, 33.4], [4, 31, 10, 33, 16, 38], [8, 38.8, -8, 38.8, -16, 38]]); x.fillStyle = ramp(x, 0, 31, 0, 39, [[0, '#dca651'], [1, '#b0772c']]); x.fill(); path([[-15, 38.4], [-8, 48, 8, 48, 15, 38.4], [7, 39.6, -7, 39.6, -15, 38.4]]); x.fillStyle = ramp(x, 0, 38, 0, 47, [[0, '#d39b45'], [0.45, '#f4d18a'], [1, '#c0863a']]); x.fill(); path([[-17, 37.4], [-8, 39.8, -4, 38, 0, 39], [4, 38, 8, 39.8, 17, 37.4]]); x.strokeStyle = '#74460f'; x.lineWidth = 1.3; x.stroke(); x.restore(); path(face); x.strokeStyle = 'rgba(104,64,14,.75)'; x.lineWidth = 1.1; x.stroke();
    /* the eyes and the brows, inlaid in blue */
    both((d) => {
      path([[6, -20], [14, -31, 34, -33, 50, -17], [49, -13.6], [34, -27, 17, -26, 7.4, -16.4]]); x.closePath(); x.fillStyle = blue; x.fill();
      const eye = [[6.6, -3.2], [11, -12, 19, -16.4, 25, -16], [31, -15.4, 36, -10, 39, -5.4], [33, 0.4, 26, 2.4, 20, 2], [14, 1.4, 10, -1, 6.6, -3.2]]; path(eye); x.fillStyle = '#fbf6ea'; x.fill(); x.save(); path(eye); x.clip(); dot(x, 23, -8.4, 6.7, '#1c120a'); dot(x, 23, -8.4, 3.2, '#000'); dot(x, 23 - d * 2.2, -10.2, 1.4, '#fff'); dot(x, 7.4, -2.8, 2.2, 'rgba(190,80,56,.6)'); soft([[6.6, -4], [11, -12, 19, -16.4, 25, -16], [31, -15.4, 36, -10, 39, -5.4]], '40,22,4', 7, 0.4); x.restore();
      path(eye); x.closePath(); x.strokeStyle = blue; x.lineWidth = 2.6; x.stroke(); path([[38, -6.6], [43, -5.4, 47, -5.6, 53, -7.4], [53, -3.6], [47, -2, 42, -1.8, 36, -2.8]]); x.closePath(); x.fillStyle = blue; x.fill();
    });
    /* the gold band on the brow */
    const band = [[-50, -16], [-48, -42, -30, -55, 0, -55], [30, -55, 48, -42, 50, -16]]; path(band); x.strokeStyle = edge; x.lineWidth = 9.4; x.stroke(); path(band); x.strokeStyle = gold(-50, 50); x.lineWidth = 7.4; x.stroke(); soft([[-46, -26], [-40, -46, -20, -57, 0, -57]], '255,250,226', 3, 0.7);
    /* the vulture and the cobra */
    x.save(); x.shadowColor = 'rgba(18,8,0,.6)'; x.shadowBlur = 6; x.shadowOffsetY = 2;
    path([[-14, -50], [-19, -62, -18, -76, -11, -82], [-5, -85, 0, -80, -1, -75], [-2, -70, -4, -69, -4, -66], [-6, -69, -8, -72, -9, -72], [-11, -66, -9, -58, -6, -50]]); x.closePath(); x.fillStyle = ramp(x, -18, 0, 0, 0, [[0, '#b98238'], [0.5, '#fbe3a4'], [1, '#c08a3c']]); x.fill();
    path([[4, -50], [-1, -62, 1, -76, 6, -84], [7, -91, 14, -91, 15, -84], [20, -76, 22, -62, 16, -50]]); x.closePath(); x.fillStyle = ramp(x, 0, 0, 21, 0, [[0, '#d6a04a'], [0.4, '#fbe3a4'], [1, '#a06d26']]); x.fill(); x.restore();
    x.strokeStyle = edge; x.lineWidth = 0.8; path([[4, -50], [-1, -62, 1, -76, 6, -84], [7, -91, 14, -91, 15, -84], [20, -76, 22, -62, 16, -50]]); x.stroke(); path([[10.400, -78], [15, -72, 15, -60, 10.400, -54], [6, -60, 6, -72, 10.400, -78]]); x.fillStyle = blue; x.fill(); path([[10.400, -72], [12.800, -68, 12.800, -62, 10.400, -58], [8, -62, 8, -68, 10.400, -72]]); x.fillStyle = '#b9553a'; x.fill(); [[8.400, -85.500], [12.600, -85.500], [-8.500, -77.500]].forEach(([a, b]) => dot(x, a, b, 1.1, '#1c120a'));
    /* the plaited beard, with its curled end */
    const beard = [[-6.5, 57], [-8.400, 118], [-9, 130, -6, 138, 1, 139], [8, 139, 10, 131, 8.800, 120], [6.5, 57]]; x.save(); path(beard); x.closePath(); x.shadowColor = 'rgba(12,6,0,.55)'; x.shadowBlur = 9; x.shadowOffsetX = 2; x.shadowOffsetY = 3; x.fillStyle = gold(-9, 10); x.fill(); x.shadowColor = 'transparent'; x.clip(); x.lineWidth = 2; x.strokeStyle = blue; for (let y = 48; y < 146; y += 5.6) { x.beginPath(); x.moveTo(-11, y); x.quadraticCurveTo(-2, y + 1, 11, y + 9); x.stroke(); } x.lineWidth = 0.9; x.strokeStyle = 'rgba(43,79,140,.75)'; for (let y = 48; y < 146; y += 5.6) { x.beginPath(); x.moveTo(11, y); x.quadraticCurveTo(2, y + 1, -11, y + 9); x.stroke(); } x.fillStyle = ramp(x, -9, 0, 10, 0, [[0, 'rgba(16,8,0,.35)'], [0.4, 'rgba(255,246,216,.3)'], [1, 'rgba(16,8,0,.5)']]); x.fillRect(-12, 50, 24, 100); x.restore(); path(beard); x.closePath(); x.strokeStyle = edge; x.lineWidth = 1; x.stroke();
  });
  /* The mask on its base; k = how much of it has appeared, from the ground up */
  const king = (x, cx, base, H, k = 1, turn = 1) => { const W = (H * 260) / 282; x.save(); x.translate(cx, base); x.scale(turn, 1); x.beginPath(); x.rect(-W / 2, -H * k, W, H * k); x.clip(); x.drawImage(mask(), 0, 0, 780, 846, -W / 2, -H, W, H); x.restore(); };

  /* Places at sunset: sky, sun, and a monument on the sand */
  const pyramid = (x, cx, base, half, h, ridge = 0.24) => {
    const top = base - h, foot = cx + half * ridge;
    poly(x, [[cx, top], [foot, base + h * 0.05], [cx - half, base]], ramp(x, cx - half, 0, foot, 0, [[0, '#e9b266'], [1, '#c98a42']])); poly(x, [[cx, top], [cx + half, base], [foot, base + h * 0.05]], ramp(x, foot, 0, cx + half, 0, [[0, '#6d4322'], [1, '#8a582d']]));
    x.save(); x.beginPath(); x.moveTo(cx, top); x.lineTo(cx + half, base); x.lineTo(foot, base + h * 0.05); x.lineTo(cx - half, base); x.closePath(); x.clip(); for (let i = 1, n = floor(h / 4.6); i < n; i += 1) { const v = i / n, y = top + h * v; line(x, [[cx - half * v, y], [cx + half * ridge * v, y + h * 0.05 * v], [cx + half * v, y]], 'rgba(70,36,12,.2)', 0.8); } x.restore();
  };
  const palm = (x, X, Y, h) => { x.strokeStyle = '#2c1a10'; x.lineCap = 'round'; x.lineWidth = h * 0.05; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + h * 0.07, Y - h * 0.5, X, Y - h); x.stroke(); x.lineWidth = h * 0.045; for (let i = 0; i < 9; i += 1) { const a = -PI + (i / 8) * PI, r = h * 0.42; x.beginPath(); x.moveTo(X, Y - h); x.quadraticCurveTo(X + cos(a) * r * 0.7, Y - h + sin(a) * r * 0.75 - h * 0.05, X + cos(a) * r, Y - h + sin(a) * r * 0.4 + h * 0.13); x.stroke(); } };
  const SITES = {
    giza: (x) => { pyramid(x, 108, 128, 74, 74); pyramid(x, 52, 134, 50, 47); pyramid(x, 168, 132, 38, 36); poly(x, [[108, 54], [118, 64], [112, 68], [106, 65], [98, 65]], 'rgba(255,240,206,.85)'); palm(x, 204, 152, 44); palm(x, 215, 156, 34); },
    step: (x) => { for (let i = 0; i < 6; i += 1) { const w = 74 - i * 11.4, y = 132 - i * 12.6; poly(x, [[120 - w, y], [120 - w + 5, y - 12.6], [120 + w * 0.3, y - 12.6], [120 + w * 0.34, y + 1.6]], ramp(x, 120 - w, 0, 150, 0, [[0, '#ecb86d'], [1, '#c98a42']])); poly(x, [[120 + w * 0.34, y + 1.6], [120 + w * 0.3, y - 12.6], [120 + w - 5, y - 12.6], [120 + w, y]], '#7a4c28'); line(x, [[120 - w + 5, y - 12.6], [120 + w - 5, y - 12.6]], 'rgba(255,226,168,.55)', 1); } palm(x, 28, 154, 40); },
    bent: (x) => { poly(x, [[42, 132], [74, 82], [120, 52], [138, 135]], ramp(x, 42, 0, 138, 0, [[0, '#ecb86d'], [1, '#c98a42']])); poly(x, [[120, 52], [166, 82], [198, 132], [138, 135]], '#7a4c28'); line(x, [[74, 82], [130, 85], [166, 82]], 'rgba(70,36,12,.4)', 1.2); for (let i = 0; i < 16; i += 1) { const y = 56 + i * 5, w = y < 82 ? ((y - 52) / 30) * 46 : 46 + ((y - 82) / 50) * 32; line(x, [[120 - w, y], [120 + w, y]], 'rgba(70,36,12,.14)', 0.8); } palm(x, 214, 156, 38); },
    temple: (x) => { for (let i = 0; i < 6; i += 1) { const X = 44 + i * 25; box(x, X, 78, 14, 56, 1, ramp(x, X, 0, X + 14, 0, [[0, '#7a4c28'], [0.35, '#efbf78'], [1, '#6d4322']])); poly(x, [[X - 4, 70], [X + 18, 70], [X + 13, 80], [X + 1, 80]], '#d69a52'); for (let y = 88; y < 130; y += 12) line(x, [[X, y], [X + 14, y]], 'rgba(70,36,12,.35)', 1); } box(x, 36, 58, 152, 12, 1, ramp(x, 36, 0, 188, 0, [[0, '#ecb86d'], [1, '#8a582d']])); poly(x, [[205, 134], [207, 44], [211, 34], [215, 44], [217, 134]], ramp(x, 205, 0, 217, 0, [[0, '#ecb86d'], [1, '#7a4c28']])); palm(x, 20, 152, 46); },
    valley: (x) => { poly(x, [[-4, 134], [-4, 92], [30, 78], [62, 84], [92, 56], [120, 38], [150, 60], [176, 74], [208, 66], [244, 88], [244, 134]], ramp(x, 0, 40, 0, 134, [[0, '#eab870'], [1, '#a2662f']])); [[92, 56, 84, 134], [120, 38, 128, 134], [150, 60, 162, 134], [208, 66, 200, 134], [30, 78, 36, 134], [62, 84, 58, 134]].forEach(([a, b, c, d], i) => poly(x, [[a, b], [a + 18, b + 26], [c + 14, d], [c, d]], `rgba(84,44,16,${0.3 + (i % 3) * 0.1})`)); poly(x, [[106, 134], [109, 108], [131, 108], [134, 134]], '#d8a35a'); poly(x, [[112, 134], [113, 113], [127, 113], [128, 134]], '#1c0f07'); }
  };
  const scene = (name) => keep(name, 240, 170, (x) => {
    x.fillStyle = ramp(x, 0, 0, 0, 134, [[0, '#2c3f63'], [0.38, '#8d6474'], [0.68, '#e39458'], [1, '#ffd890']]); x.fillRect(0, 0, 240, 170); glow(x, 176, 84, 78, 'rgba(255,240,190,.95)', 'rgba(255,214,130,0)'); dot(x, 176, 84, 11, '#fff6d8');
    poly(x, [[0, 134], [0, 120], [54, 112], [110, 121], [170, 111], [240, 119], [240, 134]], '#c9824a'); x.fillStyle = ramp(x, 0, 126, 0, 170, [[0, '#d99a55'], [1, '#7c4a23']]); x.fillRect(0, 128, 240, 42); SITES[name](x); poly(x, [[0, 170], [0, 150], [70, 142], [150, 154], [240, 146], [240, 170]], 'rgba(70,38,16,.55)');
  });
  const view = (x, name, X, Y, W, H, r, zoom = 1) => inside(x, X, Y, W, H, r, () => { const k = max(W / 240, H / 170) * zoom; x.drawImage(scene(name), X + (W - 240 * k) / 2, Y + (H - 170 * k) * 0.62, 240 * k, 170 * k); });

  /* A wall of sandstone, and signs cut into it */
  const wall = () => keep('wall', 260, 300, (x) => {
    x.fillStyle = ramp(x, 0, 0, 260, 300, [[0, '#e2bd86'], [0.5, '#cfa368'], [1, '#a87a45']]); x.fillRect(0, 0, 260, 300);
    let n = 7; const any = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    for (let i = 0; i < 2600; i += 1) { x.fillStyle = any() > 0.5 ? 'rgba(255,236,196,.13)' : 'rgba(84,48,16,.13)'; const s = 0.6 + any() * 2.4; x.fillRect(any() * 260, any() * 300, s * 1.8, s); }
    for (let i = 0; i < 16; i += 1) glow(x, any() * 260, any() * 300, 20 + any() * 40, i % 2 ? 'rgba(96,56,20,.13)' : 'rgba(255,236,196,.16)', 'rgba(0,0,0,0)');
    [[[-4, 214], [40, 222], [58, 246], [102, 254], [126, 304]], [[264, 58], [226, 70], [214, 92], [186, 100]]].forEach((p) => { line(x, p.map(([a, b]) => [a + 1, b + 1.4]), 'rgba(255,238,200,.5)', 1.4); line(x, p, 'rgba(70,38,12,.6)', 1.5); });
  });
  const sign = (x, s, cx, cy, W, H, a = 1) => { x.font = `400 100px ${OLD}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.direction = 'ltr'; const m = x.measureText(s), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft || 1, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 1, z = min(W / w, H / h); x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.scale(z, z); const o = 1.3 / z; [[o, o, 'rgba(255,241,206,.85)'], [-o * 0.7, -o * 0.7, 'rgba(60,30,8,.55)'], [0, 0, '#744619']].forEach(([i, j, c]) => { x.fillStyle = c; x.fillText(s, -w / 2 + m.actualBoundingBoxLeft + i, h / 2 - m.actualBoundingBoxDescent + j); }); x.restore(); };
  /* The throne name of Tutankhamun, Nebkheperure: sun, scarab, three strokes, basket */
  const NAME = [['\u{131F3}', 'Ra', 74, 30, 30], ['\u{131A3}', 'forms', 133, 50, 48], ['\u{133E5}', 'plural', 184, 38, 20], ['\u{1339F}', 'lord', 224, 54, 24]];
  const TALK = [['I became king of Egypt', 'when I was a child.'], ['أصبحتُ ملكًا على مصر', 'وأنا طفل.'], ['Je suis devenu roi', 'd\u2019Égypte enfant.'], ['Fui rey de Egipto', 'siendo niño.']];
  const tile = (x, X, Y, W, H, r = 14, edge = G.edge) => box(x, X, Y, W, H, r, G.card, edge);
  const button = (x, s, ic, X, Y, W, H, k = 0) => { box(x, X, Y, W, H, 12, G.gold); if (k) tint(x, G.gold, 0.55 * (1 - k), (c) => box(x, X - k * 9, Y - k * 9, W + k * 18, H + k * 18, 12 + k * 7, null, c, 2.5)); x.font = `600 17px ${FONT}`; const w = x.measureText(s).width + 30; icon(x, ic, X + W / 2 - w / 2 + 11, Y + H / 2, 23, G.bg, 1.8); say(x, s, X + W / 2 - w / 2 + 30, Y + H / 2 + 1, 17, G.bg, { w: 600 }); };
  /* What stands still behind the statue: a museum, and the room of the visitor */
  const hall = () => keep('hall', 560, 320, (x) => { x.fillStyle = '#0e0b08'; x.fillRect(20, 14, 312, 292); glow(x, 176, 130, 190, 'rgba(178,118,48,.62)', 'rgba(20,12,6,0)'); poly(x, [[150, 14], [202, 14], [292, 270], [60, 270]], ramp(x, 0, 14, 0, 270, [[0, 'rgba(255,226,160,.26)'], [1, 'rgba(255,226,160,.03)']])); x.fillStyle = ramp(x, 0, 262, 0, 306, [[0, '#4a331c'], [1, '#1b120a']]); x.fillRect(20, 268, 312, 40); poly(x, [[86, 262], [266, 262], [282, 306], [70, 306]], ramp(x, 70, 0, 282, 0, [[0, '#3a2a19'], [0.4, '#7b5c38'], [1, '#2a1d11']])); }, 2);
  const room = () => keep('room', 560, 320, (x) => {
        x.fillStyle = ramp(x, 24, 0, 536, 0, [[0, '#a9b0ae'], [0.55, '#ccd0ca'], [1, '#aab0ac']]); x.fillRect(24, 20, 512, 200); x.fillStyle = ramp(x, 0, 214, 0, 300, [[0, '#8d6b4b'], [1, '#b98f66']]); x.fillRect(24, 214, 512, 90); for (let i = -7; i < 15; i += 1) line(x, [[200 + (i - 3) * 34, 214], [200 + (i - 3) * 96, 304]], 'rgba(70,42,20,.28)', 1.2); x.fillStyle = '#e9ebe6'; x.fillRect(24, 208, 512, 7);
        box(x, 40, 34, 76, 104, 3, '#e8ece8'); box(x, 46, 40, 64, 92, 2, ramp(x, 0, 40, 0, 132, [[0, '#9fc3dd'], [1, '#e9e2c8']])); line(x, [[78, 40], [78, 132]], '#e8ece8', 4); line(x, [[46, 86], [110, 86]], '#e8ece8', 4);
        box(x, 392, 172, 170, 34, 14, '#48616b'); box(x, 380, 196, 190, 36, 12, '#567480'); box(x, 372, 186, 26, 50, 11, '#48616b'); box(x, 396, 232, 8, 12, 2, '#33261a');
  }, 2);
  const lumeria = [
    /* A place, with what a traveller needs to know */
    (x, t, L) => {
      view(x, 'giza', 20, 14, 520, 292, 20, 1.04 + 0.03 * sin(t * 0.25)); inside(x, 20, 14, 520, 292, 20, () => {
        [[60, 46, 1], [260, 34, 0.7], [430, 62, 0.85]].forEach(([a, b, s], i) => { const X = 20 + ((a + t * (7 + i * 3)) % 640) - 60; x.fillStyle = 'rgba(255,232,200,.26)'; [[0, 0, 44], [26, -6, 32], [-26, 3, 28]].forEach(([p, q, r]) => { x.beginPath(); x.ellipse(X + p * s, 14 + b + q * s, r * s, 7 * s, 0, 0, 7); x.fill(); }); });
        for (let i = 0; i < 5; i += 1) { const X = 20 + ((t * 26 + 90 + i * 24) % 600) - 30, Y = 66 + abs(i - 2) * 9 + sin(t + i) * 3, w = 5 + sin(t * 9 + i * 1.3) * 3; line(x, [[X - 7, Y - w], [X, Y], [X + 7, Y - w]], 'rgba(40,22,14,.75)', 1.8); }
        x.fillStyle = ramp(x, 0, 120, 0, 306, [[0, 'rgba(18,10,4,0)'], [0.62, 'rgba(18,10,4,.72)'], [1, 'rgba(18,10,4,.92)']]); x.fillRect(20, 120, 520, 186);
      });
      say(x, 'Pyramids of Giza', 42, 184, 28, G.text, { w: 700, font: SERIF }); icon(x, 'pin', 50, 213, 18, G.gold, 1.8); say(x, 'Giza, Egypt', 64, 214, 16, G.text);
      [['Story', 'book'], ['Prices', 'ticket'], ['Hours', 'clock'], ['Booking', 'calendar']].forEach(([n, ic], i) => fade(x, ease(t, 0.5 + i * 0.35, 0.5), () => { const X = 40 + i * 121.5, Y = 240 + (1 - ease(t, 0.5 + i * 0.35, 0.5)) * 18, on = floor(t / 0.9) % 6 === i + 2; box(x, X, Y, 115.5, 48, 12, on ? G.gold : 'rgba(35,28,18,.92)', on ? G.gold : G.edge); icon(x, ic, X + 23, Y + 24, 23, on ? G.bg : G.gold, 1.7); say(x, n, X + 41, Y + 25, 16.5, on ? G.bg : G.text, { w: 600 }); }));
    },
    /* Places like the one the traveller liked move to the top */
    (x, t, L) => {
      tile(x, 20, 14, 206, 292, 18); view(x, 'giza', 28, 22, 190, 178, 12); const p = ease(t, 0.2, 0.35), b = p * (1 + 0.1 * exp(-((t * 1.25) % 1.6) * 5)); x.save(); x.translate(190, 50); x.scale(b, b); dot(x, 0, 0, 18, G.bg); x.scale(1, 1); x.fillStyle = '#ff6b5e'; x.translate(-11, -10.5); x.scale(0.92, 0.92); x.fill(new Path2D(window.ICONS.heart)); x.restore();
      say(x, 'Pyramids of Giza', 34, 228, 19, G.text, { w: 700, font: SERIF }); say(x, 'Liked by the traveller', 34, 254, 15, G.soft); pill(x, 'Pyramid', 34, 268, '#3a2e1b', G.gold, 14);
      const s = ease(t, 1.5, 0.9); say(x, s > 0.5 ? 'Recommended' : 'Comparing places', 250, 30, 18, L.ink, { w: 600 });
      [['Karnak', 'Temple, Luxor', 'temple', 0, 2, 0.42], ['Saqqara', 'Step Pyramid', 'step', 1, 0, 0.95], ['Dahshur', 'Bent Pyramid', 'bent', 2, 1, 0.9]].sort((a, q) => q[4] - a[4]).forEach(([n, sub, pic, from, to, like]) => { const Y = 50 + mix(from, to, s) * 87, good = like > 0.6; fade(x, good ? 1 : mix(1, 0.6, s), () => { tile(x, 246, Y, 294, 80, 14, good && s > 0.5 ? L.ai : G.edge); view(x, pic, 253, Y + 7, 100, 66, 9); say(x, n, 366, Y + 23, 18, G.text, { w: 700, font: SERIF }); say(x, sub, 366, Y + 44, 15, G.soft); box(x, 366, Y + 58, 160, 7, 3.5, '#3b301e'); box(x, 366, Y + 58, 160 * like * ease(t, 0.5 + from * 0.2, 0.9), 7, 3.5, good ? EYE : G.soft); }); });
    },
    /* A photograph of a statue, and its name */
    (x, t, L) => {
      inside(x, 20, 14, 312, 292, 18, () => { x.drawImage(hall(), 0, 0, 560, 320); king(x, 176, 266, 224); for (let i = 0; i < 14; i += 1) { const u = (t * 0.05 + i * 0.37) % 1; tint(x, '#ffe6b0', 0.5 * sin(u * PI), (c) => dot(x, 60 + ((i * 61) % 232) + sin(t + i) * 4, 250 - u * 210, 1.3, c)); } });
      corners(x, 34, 28, 284, 264, 24, G.gold, 3); const y = 40 + (0.5 - 0.5 * cos(t * 2.6)) * 236, scan = 1 - ease(t, 2.1, 0.3); fade(x, scan, () => { x.fillStyle = ramp(x, 0, y - 46, 0, y, [[0, 'rgba(79,214,176,0)'], [1, 'rgba(79,214,176,.3)']]); x.fillRect(36, y - 46, 280, 46); line(x, [[36, y], [316, y]], EYE, 3); });
      const k = ease(t, 2.1, 0.45); fade(x, k, () => { const g = (1 - k) * 22; box(x, 68 - g, 50 - g, 216 + g * 2, 218 + g * 2, 8, null, EYE, 3.5); pill(x, 'Statue', 68 - g, 36 - g, EYE, '#06231b', 16); });
      [['Camera', 'camera', 1], ['Gallery', 'image', 0]].forEach(([n, ic, on], i) => { const X = 350 + i * 98; box(x, X, 14, 92, 72, 14, on ? G.gold : G.card, on ? G.gold : G.edge); icon(x, ic, X + 46, 40, 28, on ? G.bg : G.gold, 1.6); say(x, n, X + 46, 69, 15, on ? G.bg : G.text, { a: 'center', w: 600 }); });
      tile(x, 350, 98, 190, 208, 16); const r = ease(t, 2.4, 0.5); if (r < 1) fade(x, 1 - r, () => { say(x, 'Identifying', 445, 184, 17, G.soft, { a: 'center' }); for (let i = 0; i < 3; i += 1) dot(x, 431 + i * 14, 210 + sin(t * 6 - i) * 4, 3.6, G.gold); });
      fade(x, r, () => { say(x, 'Pharaoh', 368, 126, 15, G.soft); say(x, 'Tutankhamun', 368, 153, 22, G.gold, { w: 700, font: SERIF, max: 158 }); [['clock', '18th Dynasty'], ['pin', 'Luxor']].forEach(([ic, n], i) => { icon(x, ic, 377, 186 + i * 28, 19, G.gold, 1.7); say(x, n, 394, 187 + i * 28, 16, G.text); }); button(x, 'View in AR', 'cube', 364, 246, 162, 46, t > 3 ? (t * 0.8) % 1 : 1); });
    },
    /* The statue stands in the room and speaks */
    (x, t, L) => {
      box(x, 14, 10, 532, 300, 28, '#0c0a08', G.deep, 2.5); inside(x, 24, 20, 512, 280, 20, () => {
        x.drawImage(room(), 0, 0, 560, 320);
        tint(x, '#fff', 0.55 * (1 - 0.55 * ease(t, 1, 0.8)), (c) => { for (let i = 0; i < 6; i += 1) for (let j = -7; j < 8; j += 1) dot(x, 190 + j * (22 + i * 8), 222 + i * i * 2.6 + i * 2, 1 + i * 0.28, c); });
        const k = ease(t, 0.3, 1.1), beat = (t * 0.55) % 1; [0, 0.5].forEach((o) => { const u = (beat + o) % 1; x.strokeStyle = `rgba(233,192,106,${0.75 * (1 - u) * k})`; x.lineWidth = 2.5; x.beginPath(); x.ellipse(190, 270, 84 + u * 46, 14 + u * 8, 0, 0, 7); x.stroke(); }); x.fillStyle = `rgba(24,12,4,${0.5 * k})`; x.beginPath(); x.ellipse(196, 271, 92, 13, 0, 0, 7); x.fill();
        for (let i = 0; i < 16; i += 1) { const u = (t * 0.22 + i / 16) % 1; tint(x, '#ffe39a', (1 - u) * k, (c) => dot(x, 190 + sin(i * 2.4) * (78 + (i % 4) * 9), 258 - u * 190, 1.7, c)); }
        box(x, 104, 258, 172, 16, 5, ramp(x, 104, 0, 276, 0, [[0, '#4b341d'], [0.4, '#a37c4b'], [1, '#33220f']])); king(x, 190, 260, 218, k, 1 - 0.045 * (1 - cos(t * 0.9))); if (k > 0 && k < 1) { const y = 260 - 218 * k; x.fillStyle = ramp(x, 0, y - 12, 0, y + 12, [[0, 'rgba(255,230,160,0)'], [0.5, 'rgba(255,240,196,.95)'], [1, 'rgba(255,230,160,0)']]); x.fillRect(86, y - 12, 208, 24); }
      });
      corners(x, 38, 34, 484, 252, 18, 'rgba(255,255,255,.8)', 2.5);
      const n = floor(max(0, t - 1) / 1.35) % 4, u = max(0, t - 1) % 1.35, [a, b] = TALK[n], ar = n === 1; fade(x, ease(t, 1, 0.4), () => {
        box(x, 304, 48, 212, 112, 16, 'rgba(21,17,11,.93)', G.gold); poly(x, [[306, 104], [306, 126], [288, 122]], G.gold); poly(x, [[308, 105.500], [308, 124], [292, 121]], '#19140d');
        fade(x, ease(u, 0, 0.25), () => { const o = ar ? { a: 'right', rtl: true, font: AR } : {}, X = ar ? 500 : 320; say(x, a, X, 74, 17, G.text, o); say(x, b, X, 97, 17, G.text, o); }); for (let i = 0; i < 30; i += 1) { const h = 4 + 18 * abs(sin(i * 1.9 + floor(t * 9)) * sin(i * 0.5 + t * 3)); box(x, 321 + i * 6, 134 - h / 2, 3.4, h, 1.7, G.gold); }
      });
      ['EN', 'AR', 'FR', 'ES'].forEach((name, i) => { const X = 304 + i * 54, on = i === n && t > 1; box(x, X, 238, 50, 36, 11, on ? G.gold : 'rgba(21,17,11,.9)', on ? G.gold : G.edge); say(x, name, X + 25, 257, 16, on ? G.bg : G.text, { a: 'center', w: 600 }); });
    },
    /* Every sign of an inscription is found, then read */
    (x, t, L) => {
      inside(x, 20, 14, 268, 292, 18, () => { x.drawImage(wall(), 20, 14, 268, 309);
        [['\u{132F9}', 52, 66], ['\u{13351}', 52, 152], ['\u{132F4}', 52, 238], ['\u{13153}', 256, 66], ['\u{13216}', 256, 146], ['\u{13080}', 256, 232]].forEach(([s, X, Y]) => sign(x, s, X, Y, 34, 52, 0.5)); [92, 216].forEach((X) => { line(x, [[X + 1.2, 14], [X + 1.2, 306]], 'rgba(255,241,206,.5)', 1.6); line(x, [[X, 14], [X, 306]], 'rgba(84,46,14,.55)', 1.6); });
        [[1.3, 'rgba(255,241,206,.8)'], [0, '#744619']].forEach(([o, c]) => { box(x, 108 + o, 40 + o, 92, 218, 44, null, c, 5); line(x, [[110 + o, 267 + o], [198 + o, 267 + o]], c, 6); }); NAME.forEach(([s, , Y, W, H]) => sign(x, s, 154, Y, W, H));
        const s = t * 1.5, y = 30 + (0.5 - 0.5 * cos(s)) * 256; fade(x, 1 - ease(t, 3, 0.4), () => { x.fillStyle = ramp(x, 0, y - 40, 0, y, [[0, 'rgba(18,120,92,0)'], [1, 'rgba(18,120,92,.3)']]); x.fillRect(20, y - 40, 268, 40); line(x, [[20, y], [288, y]], '#0f7d60', 3); }); });
      const mark = (i) => ease(t, 0.5 + i * 0.6, 0.35); NAME.forEach(([, , Y, W, H], i) => fade(x, mark(i), () => { const g = (1 - mark(i)) * 14 + 7; box(x, 154 - W / 2 - g, Y - H / 2 - g + 1, W + g * 2, H + g * 2 - 2, 7, 'rgba(15,125,96,.12)', '#0b6d53', 3); }));
      NAME.forEach(([s, n], i) => { const Y = 14 + i * 46; box(x, 304, Y, 236, 40, 11, G.card, G.edge); fade(x, mark(i), () => { x.save(); x.font = `400 100px ${OLD}`; const m = x.measureText(s), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft || 1, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 1, z = min(30 / w, 25 / h); x.translate(332, Y + 20); x.scale(z, z); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = G.gold; x.fillText(s, -w / 2 + m.actualBoundingBoxLeft, h / 2 - m.actualBoundingBoxDescent); x.restore(); say(x, n, 364, Y + 21, 17, G.text); icon(x, 'check', 518, Y + 20, 20, EYE, 2.2); }); });
      const k = ease(t, 3.1, 0.5); fade(x, k, () => { box(x, 304, 202, 236, 104, 16, G.gold); say(x, 'Translation', 322, 224, 15, '#6a4a14', { w: 600 }); say(x, 'Lord of the forms of Ra', 322, 250, 18, G.bg, { w: 700, font: SERIF, max: 202 }); say(x, 'Throne name of Tutankhamun', 322, 280, 15, '#3f2c0c', { max: 202 }); }); if (k < 1) fade(x, 1 - k, () => box(x, 304, 202, 236, 104, 16, G.card, G.edge));
    },
    /* A question for the assistant */
    (x, t, L) => {
      box(x, 20, 14, 520, 292, 20, G.bg, G.edge); for (let i = 0; i < 4; i += 1) box(x, 40 + i * 4.5, 45 - i * 6, 36 - i * 9, 4.4, 1, G.gold); say(x, 'Lumeria Assistant', 88, 37, 19, G.gold, { w: 700, font: SERIF }); line(x, [[20, 60], [540, 60]], G.edge, 1.5);
      const q = ease(t, 0.15, 0.4); fade(x, q, () => { const Y = 74 + (1 - q) * 12; box(x, 238, Y, 284, 42, 15, G.gold); say(x, 'Where was Tutankhamun buried?', 380, Y + 22, 17, G.bg, { a: 'center', max: 262 }); });
      const w = ease(t, 0.7, 0.25) * (1 - ease(t, 1.5, 0.15)); fade(x, w, () => { tile(x, 38, 130, 72, 38, 14); for (let i = 0; i < 3; i += 1) dot(x, 59 + i * 15, 149 + sin(t * 8 - i * 0.9) * 3.5, 3.8, G.gold); });
      fade(x, ease(t, 1.55, 0.3), () => { tile(x, 38, 130, 372, 114, 15); view(x, 'valley', 46, 138, 116, 98, 10); const n = floor((t - 1.6) * 34), A = ['In the Valley of the Kings,', 'on the west bank of the', 'Nile at Luxor.']; let from = 0; A.forEach((s, i) => { say(x, s.slice(0, max(0, n - from)), 176, 162 + i * 25, 17, G.text, i ? {} : { w: 600 }); from += s.length; }); });
      box(x, 38, 256, 440, 38, 19, G.card, G.edge); say(x, 'Ask about Egypt', 60, 276, 16, G.soft); if (t % 1 < 0.55) line(x, [[54, 267], [54, 284]], G.gold, 2); dot(x, 504, 275, 19, G.gold); icon(x, 'arrow', 504, 275, 22, G.bg, 2);
    }
  ];

  /* ---------- Egyptian ID reader. The words on the card are field names, never a person's data. ---------- */
  const NUM = '١٢٣٤٥٦٧٨٩٠١٢٣٤';
  const card = (x, W = 360) => {
    const u = W / 360, H = 226 * u, c = '#24424a'; x.save(); x.translate(-W / 2, -H / 2); box(x, 0, 0, W, H, 14 * u, '#f4f1e6'); x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 14 * u); x.clip(); x.fillStyle = '#23606a'; x.fillRect(0, 0, W, 48 * u);
    [[250, 88, 86], [176, 116, 58]].forEach(([a, b, r]) => { x.fillStyle = 'rgba(176,132,62,.17)'; x.beginPath(); x.moveTo(a * u, b * u); x.lineTo((a - r) * u, 182 * u); x.lineTo((a + r) * u, 182 * u); x.fill(); }); x.restore();
    say(x, 'بطاقة تحقيق الشخصية', W - 18 * u, 25 * u, 18 * u, '#fff', { a: 'right', rtl: 1, font: AR, w: 700 }); say(x, 'نموذج', 18 * u, 25 * u, 16 * u, '#f1d9a8', { font: AR, w: 700 });
    box(x, 18 * u, 64 * u, 88 * u, 110 * u, 8 * u, '#cfdadd'); icon(x, 'person', 62 * u, 118 * u, 74 * u, '#7b929a', 1.4);
    [['الاسم الأول', 78], ['اسم العائلة', 104], ['العنوان', 136]].forEach(([s, y]) => say(x, s, W - 18 * u, y * u, 18 * u, c, { a: 'right', rtl: 1, font: AR, w: 600 }));
    say(x, NUM, W - 18 * u, 200 * u, 23 * u, c, { a: 'right', font: AR, w: 700 }); x.restore();
  };
  const flat = (x, cx, cy, W, k = 1) => { x.save(); x.translate(cx, cy); x.transform(1, mix(-0.12, 0, k), mix(0.22, 0, k), mix(0.86, 1, k), 0, 0); x.rotate(mix(0.17, 0, k)); card(x, W); x.restore(); };
  const answers = [['Name', 'الاسم الأول اسم العائلة'], ['Address', 'العنوان'], ['National ID', NUM], ['Birth date', 'يوم / شهر / سنة']];
  const ocr = [
    (x, t, L) => { tint(x, L.ink, 0.1, (c) => box(x, 24, 18, 512, 284, 16, c)); flat(x, 280, 160, 300, 0); corners(x, 44, 36, 472, 248, 26 + sin(t * 2.2) * 3, L.start, 4); fade(x, 1 - ease(t, 0.3, 0.6), () => box(x, 24, 18, 512, 284, 16, L.card)); },
    (x, t, L) => { const k = ease(t % 6, 1.4, 1.1), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; tint(x, L.ink, 0.1 * (1 - k), (c) => box(x, 24, 18, 512, 284, 16, c)); const W = mix(300, 400, k); flat(x, 280, 160, W, k); x.save(); x.translate(280, 160); x.transform(1, mix(-0.12, 0, k), mix(0.22, 0, k), mix(0.86, 1, k), 0, 0); x.rotate(mix(0.17, 0, k)); P.forEach(([a, b], i) => fade(x, ease(t % 6, 0.3 + i * 0.2, 0.3), () => { const X = (a * W) / 2, Y = (b * W * 226) / 720; dot(x, X, Y, 11, L.data); dot(x, X, Y, 5, '#fff'); })); x.restore(); },
    (x, t, L) => { flat(x, 280, 160, 440); const k = clamp(((t % 5.5) - 0.7) / 2.4), Y = mix(22, 298, k); if (k < 1) { x.save(); x.beginPath(); x.rect(60, Y, 440, 298 - Y); x.clip(); x.fillStyle = 'rgba(22,28,31,.5)'; x.beginPath(); x.roundRect(60, 22, 440, 276, 17); x.fill(); for (let i = 0; i < 1500; i += 1) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.3)'; x.fillRect(60 + ((i * 7919) % 440), 22 + ((i * 6131) % 276), 2.6, 2.6); } x.restore(); line(x, [[48, Y], [512, Y]], L.data, 4); } },
    (x, t, L) => { flat(x, 280, 96, 262); const f = 262 / 360, X0 = 280 - 131, Y0 = 96 - 82; [[214, 62, 134, 58], [262, 124, 88, 25], [140, 184, 208, 32]].forEach(([a, b, w, h], i) => { const k = ease(t, 0.4 + i * 0.7, 0.4); fade(x, k, () => box(x, X0 + a * f, Y0 + b * f, w * f, h * f, 5, null, L.ai, 3)); const [n, v] = answers[i], y = 190 + i * 41, d = ease(t, 0.8 + i * 0.7, 0.4); box(x, 100, y, 360, 34, 9, L.card, d > 0 ? L.ai : L.line); say(x, n, 116, y + 18, 16, L.soft); fade(x, d, () => say(x, v, 446, y + 18, 17, L.ink, { a: 'right', rtl: i < 2, font: AR, w: 600 })); }); },
    (x, t, L) => answers.forEach(([n, v], i) => { const y = 20 + i * 72, k = ease(t, 0.4 + i * 0.5, 0.35); box(x, 24, y, 512, 62, 14, L.card, k > 0 ? L.ai : L.line, k > 0 ? 2 : 1.5); say(x, n, 46, y + 32, 18, L.soft); say(x, v, 474, y + 32, 20, L.ink, { a: 'right', rtl: i !== 2, font: AR, w: 600 }); fade(x, k, () => { dot(x, 506, y + 31, 14, L.ai); icon(x, 'check', 506, y + 31, 18, L.card, 3); }); })
  ];

  /* ---------- SafeHaven ---------- */
  /* An elderly person seen from the side, moved by the angles of the joints. Angles are in degrees: a limb that hangs is 0 and forward is positive.
     T = lean of the back, N = head, A and E = upper arm and elbow, L and K = thigh and knee, F = how far the foot follows the leg; 1 is the near side, 2 the far side. */
  const RAD = PI / 180, way = (a) => [sin(a * RAD), cos(a * RAD)], from = (p, a, d) => { const [i, j] = way(a); return [p[0] + i * d, p[1] + j * d]; };
  const POSE = {
    stand: { T: 7, N: 8, A1: -2, E1: 16, A2: 8, E2: 14, L1: 5, K1: 6, L2: -5, K2: 3, F1: 0, F2: 0 },
    sit: { T: -4, N: 8, A1: 26, E1: 52, A2: 36, E2: 40, L1: 84, K1: 88, L2: 90, K2: 82, F1: 0, F2: 0 },
    rise: { T: 40, N: -14, A1: 26, E1: 26, A2: 36, E2: 18, L1: 62, K1: 82, L2: 68, K2: 78, F1: 0, F2: 0 },
    slip: { T: -20, N: 14, A1: 62, E1: 30, A2: -48, E2: -12, L1: 46, K1: 6, L2: 6, K2: 34, F1: 0.7, F2: 0.3 },
    drop: { T: -62, N: 24, A1: 84, E1: 24, A2: -76, E2: -8, L1: 80, K1: 16, L2: 74, K2: 62, F1: 1, F2: 0.5 },
    down: { T: -90, N: 4, A1: 78, E1: 22, A2: -92, E2: -14, L1: 89, K1: 3, L2: 128, K2: 92, F1: 1, F2: 0 }
  };
  const step = (v) => { const leg = (p) => [3 + 19 * sin(p), 7 + 38 * max(0, cos(p)) ** 1.3], [L1, K1] = leg(v), [L2, K2] = leg(v + PI); return { T: 8, N: 7, A1: 2 - 20 * sin(v), E1: 24, A2: 2 + 20 * sin(v), E2: 24, L1, K1, L2, K2, F1: 0.45, F2: 0.45 }; };
  const between = (a, b, k) => { const o = {}; for (const i in a) o[i] = mix(a[i], b[i], k); return o; };
  const joints = (p, X, floorY, s) => {
    const J = { H: [0, 0] }, up = (a, q, d) => from(q, 180 - a, d); J.S = up(p.T, J.H, 51); J.C = up(p.T + p.N, up(p.T, J.H, 63), 19);
    [1, 2].forEach((n) => { const o = n === 2 ? 4 : 0, sh = [J.S[0] + o, J.S[1] - o * 0.3], hip = [J.H[0] + o * 0.8, J.H[1] - o * 0.2], el = from(sh, p[`A${n}`], 32), wr = from(el, p[`A${n}`] + p[`E${n}`], 28), kn = from(hip, p[`L${n}`], 47), shin = p[`L${n}`] - p[`K${n}`], an = from(kn, shin, 44), f = 90 + shin * p[`F${n}`]; J[n] = { sh, el, wr, tip: from(wr, p[`A${n}`] + p[`E${n}`] + 6, 11), thumb: from(wr, p[`A${n}`] + p[`E${n}`] + 40, 7), hip, kn, an, f, toe: from(from(an, f, 16), f - 90, 6), heel: from(from(an, f, -6), f - 90, 6) }; });
    const deep = max(J.H[1] + 13, J.S[1] + 14, J.C[1] + 14, J[1].toe[1], J[1].heel[1], J[2].toe[1], J[2].heel[1], J[1].an[1] + 6, J[2].an[1] + 6, J[1].wr[1] + 5), put = (q) => [X + q[0] * s, floorY + (q[1] - deep) * s];
    const at = { H: put(J.H), S: put(J.S), C: put(J.C) }; [1, 2].forEach((n) => { at[n] = { f: J[n].f }; for (const i in J[n]) if (i !== 'f') at[n][i] = put(J[n][i]); }); return at;
  };
  const limb = (x, a, b, r, q, fill) => { const w = Math.atan2(b[1] - a[1], b[0] - a[0]); x.beginPath(); x.arc(a[0], a[1], r, w + PI / 2, w + PI * 1.5); x.arc(b[0], b[1], q, w - PI / 2, w + PI / 2); x.closePath(); x.fillStyle = fill; x.fill(); };
  const WEAR = { knit: ['#efe3cd', '#cdbb9b'], knit2: '#a8977a', shirt: '#ffffff', legs: ['#5a6f7e', '#43545f'], legs2: '#36454f', shoe: '#2a2320', skin: ['#efc19b', '#d79f77'], skin2: '#bf8961', hair: ['#ffffff', '#cfd8da'] };
  const person = (x, p, X, floorY, s = 1) => {
    const J = joints(p, X, floorY, s), W = WEAR, tone = (c, q, r) => ramp(x, q[0] - r * s, 0, q[0] + r * s, 0, [[0, c[1]], [0.75, c[0]], [1, c[0]]]);
    const arm = (a, near) => { limb(x, a.wr, a.tip, 4.6 * s, 3.6 * s, near ? W.skin[0] : W.skin2); limb(x, a.wr, a.thumb, 3 * s, 2.2 * s, near ? W.skin[0] : W.skin2); limb(x, a.el, a.wr, 7.4 * s, 5.8 * s, near ? tone(W.knit, a.el, 12) : W.knit2); limb(x, a.sh, a.el, 9.6 * s, 7.6 * s, near ? tone(W.knit, a.sh, 14) : W.knit2); if (near) { const [i, j] = [a.wr[0] - a.el[0], a.wr[1] - a.el[1]], d = Math.hypot(i, j) || 1; line(x, [[a.wr[0] - (j / d) * 5 * s, a.wr[1] + (i / d) * 5 * s], [a.wr[0] + (j / d) * 5 * s, a.wr[1] - (i / d) * 5 * s]], '#1b2b31', 4.6 * s); dot(x, a.wr[0], a.wr[1], 4.2 * s, '#14242a'); dot(x, a.wr[0], a.wr[1], 2.7 * s, '#52d1b7'); } };
    const leg = (a, near) => { x.save(); x.translate(...a.an); x.rotate((90 - a.f) * RAD); x.scale(s, s); x.beginPath(); x.moveTo(-7.5, -6); x.quadraticCurveTo(-9, 2, -7.5, 6.5); x.lineTo(17, 6.5); x.quadraticCurveTo(20, 2, 12, -0.5); x.quadraticCurveTo(7, -2, 5.5, -7); x.closePath(); x.fillStyle = near ? W.shoe : '#1c1715'; x.fill(); x.fillStyle = near ? '#e9e4da' : '#a9a59c'; x.fillRect(-7.6, 5, 25.4, 2); x.restore(); limb(x, a.kn, a.an, 9 * s, 7.2 * s, near ? tone(W.legs, a.kn, 12) : W.legs2); limb(x, a.hip, a.kn, 12.6 * s, 9.2 * s, near ? tone(W.legs, a.hip, 16) : W.legs2); };
    arm(J[2], false); leg(J[2], false); leg(J[1], true);
    x.save(); x.translate(...J.H); x.rotate(p.T * RAD); x.scale(s, s);
    limb(x, [1, -56], [3, -70], 6.4, 6, W.skin[1]);
    x.beginPath(); x.moveTo(-12.5, 9); x.bezierCurveTo(-15, -6, -11, -18, -14.5, -32); x.bezierCurveTo(-18, -47, -13, -58, -5, -62); x.lineTo(7, -61); x.bezierCurveTo(13, -56, 15.5, -46, 15.5, -34); x.bezierCurveTo(17.5, -20, 16.5, -6, 14.5, 9); x.quadraticCurveTo(1, 13, -12.5, 9); x.closePath(); x.fillStyle = ramp(x, -16, 0, 17, 0, [[0, '#b3a283'], [0.55, W.knit[1]], [1, W.knit[0]]]); x.fill();
    x.beginPath(); x.moveTo(-4, -62); x.lineTo(8, -61); x.quadraticCurveTo(12, -56, 13, -47); x.quadraticCurveTo(6, -54, -4, -62); x.closePath(); x.fillStyle = W.shirt; x.fill(); line(x, [[13.5, -46], [12.5, -20], [12, 9]], 'rgba(74,58,34,.45)', 1.3); [-36, -23, -10].forEach((y) => dot(x, 9.6, y, 1.3, '#7b6a4c')); line(x, [[-12.5, 6.5], [14.4, 6.5]], 'rgba(74,58,34,.35)', 1.6); x.restore();
    /* the head in profile */
    x.save(); x.translate(...J.C); x.rotate((p.T + p.N) * RAD); x.scale(s, s);
    x.beginPath(); x.moveTo(-9, 9); x.bezierCurveTo(-15, 2, -14, -10, -6, -14); x.bezierCurveTo(2, -17, 11, -14, 13, -7); x.bezierCurveTo(13.6, -5, 13, -3.4, 13.4, -2); x.lineTo(17.2, 3.4); x.quadraticCurveTo(17.4, 5, 14, 5.2); x.lineTo(14.2, 7.6); x.lineTo(13.2, 9); x.quadraticCurveTo(13.8, 13.6, 9.5, 15); x.quadraticCurveTo(2, 15.6, -3, 11.5); x.closePath(); x.fillStyle = ramp(x, -14, 0, 16, 0, [[0, W.skin[1]], [0.6, W.skin[0]], [1, '#f6cfab']]); x.fill();
    x.beginPath(); x.moveTo(-8.500, 10.500); x.bezierCurveTo(-17, 5, -17.500, -11, -7, -16); x.bezierCurveTo(1, -19.500, 10, -17, 12.200, -10.500); x.bezierCurveTo(7, -12.500, 3, -10, 2.600, -5.500); x.lineTo(1.400, 0.500); x.bezierCurveTo(-1, -2.500, -5, -1.500, -4.600, 2.500); x.bezierCurveTo(-4.500, 6, -5.500, 9, -8.500, 10.500); x.closePath(); x.fillStyle = ramp(x, -16, 0, 12, 0, [[0, W.hair[1]], [0.7, W.hair[0]], [1, W.hair[0]]]); x.fill();
    x.beginPath(); x.ellipse(-1.6, 2.6, 3, 4.4, 0.15, 0, 7); x.fillStyle = W.skin[1]; x.fill(); x.beginPath(); x.ellipse(-1.3, 2.6, 1.5, 2.6, 0.15, 0, 7); x.fillStyle = W.skin2; x.fill();
    dot(x, 9.8, -1.6, 1.25, '#2a1c14'); x.strokeStyle = '#26343a'; x.lineWidth = 1.2; x.beginPath(); x.arc(10, -1.4, 3.7, 0, 7); x.stroke(); line(x, [[6.3, -1.6], [-0.6, -0.4]], '#26343a', 1.2); line(x, [[7, -6.6], [9.8, -7.8], [12.2, -7]], '#fff', 1.9);
    x.beginPath(); x.moveTo(14.4, 5.4); x.quadraticCurveTo(10.6, 5, 8.2, 8.6); x.quadraticCurveTo(11.500, 9, 14.400, 7.800); x.closePath(); x.fillStyle = '#fff'; x.fill(); line(x, [[12.8, 10], [9.6, 10.200]], 'rgba(130,70,44,.8)', 1); x.restore();
    arm(J[1], true); return J;
  };
  /* The skeleton of MediaPipe over the person: its 33 points, with the far side paler */
  const skeleton = (x, J, p, s, color, k = 1) => {
    const a = (p.T + p.N) * RAD, on = (u, v) => [J.C[0] + (u * cos(a) - v * sin(a)) * s, J.C[1] + (u * sin(a) + v * cos(a)) * s], bone = (pts, c, w) => { line(x, pts, 'rgba(6,20,24,.5)', w + 2.4); line(x, pts, c, w); }, knot = (q, r) => { dot(x, q[0], q[1], r + 1.6, color); dot(x, q[0], q[1], r, '#ffffff'); };
    [2, 1].forEach((n) => fade(x, k * (n === 2 ? 0.62 : 1), () => { const j = J[n]; bone([j.sh, j.hip], color, 3); bone([j.sh, j.el, j.wr, j.tip], color, 3); bone([j.wr, j.thumb], color, 2); bone([j.hip, j.kn, j.an, j.toe], color, 3); bone([j.an, j.heel, j.toe], color, 2); if (n === 1) { bone([j.sh, J[2].sh], color, 2.4); bone([j.hip, J[2].hip], color, 2.4); bone([on(-1.5, 2.500), on(9, -2), on(16, 3)], color, 1.8); } [j.sh, j.el, j.wr, j.hip, j.kn, j.an].forEach((q) => knot(q, 3)); [j.tip, j.thumb, from(j.tip, 0, 0.01), j.heel, j.toe].forEach((q) => knot(q, 1.7)); (n === 1 ? [[16, 3], [7.4, -2], [9.6, -2], [-1.5, 2.500], [12.500, 9]] : [[11.800, -2], [12.800, -2.400]]).forEach(([u, v]) => knot(on(u, v), 1.3)); }));
  };
  const see = (hex, a) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join()},${a})`;
  /* The living room, which stands still behind the person */
  const HOME = { dark: { wall: ['#20363e', '#172a31'], floor: ['#2b444b', '#1e3339'], trim: '#3a5159', sofa: ['#3f7079', '#2f565e'], sky: ['#244852', '#5c8f8f'], wood: '#4b3a2b' }, light: { wall: ['#e3ecec', '#f3f8f7'], floor: ['#d3dfde', '#bccccb'], trim: '#ffffff', sofa: ['#94babb', '#76a0a3'], sky: ['#bfdde4', '#f1f2e4'], wood: '#9b7a5b' } };
  const den = (L, W, chair) => { const m = isDark(L) ? 'dark' : 'light', R = HOME[m]; return keep(`den${m}${W}${chair}`, W, 292, (x) => {
    x.fillStyle = ramp(x, 0, 0, 0, 236, [[0, R.wall[0]], [1, R.wall[1]]]); x.fillRect(0, 0, W, 292); x.fillStyle = ramp(x, 0, 236, 0, 292, [[0, R.floor[0]], [1, R.floor[1]]]); x.fillRect(0, 236, W, 56); x.fillStyle = R.trim; x.fillRect(0, 230, W, 6);
    const w = W * 0.4; box(x, w, 40, 92, 104, 5, R.trim); box(x, w + 7, 47, 78, 90, 2, ramp(x, 0, 47, 0, 137, [[0, R.sky[0]], [1, R.sky[1]]])); line(x, [[w + 46, 47], [w + 46, 137]], R.trim, 4); line(x, [[w + 7, 92], [w + 85, 92]], R.trim, 4);
    if (W > 400) { box(x, 26, 62, 62, 48, 4, R.trim); box(x, 32, 68, 50, 36, 2, R.sofa[1]); poly(x, [[32, 104], [50, 82], [62, 94], [70, 88], [82, 104]], R.sofa[0]); }
    if (chair) { const c = chair; [[c - 30, 264], [c + 26, 264]].forEach(([a, b]) => box(x, a, b, 6, 14, 2, R.wood)); box(x, c - 40, 156, 26, 110, 12, R.sofa[1]); box(x, c - 34, 226, 72, 40, 11, R.sofa[0]); box(x, c - 30, 219, 66, 16, 8, R.sofa[1]); }
  }, 2); };
  const lens = (x, L, X, Y, a, color) => { x.save(); x.translate(X, Y); x.rotate(a); box(x, -20, -11, 36, 22, 7, L.ink); box(x, 14, -8, 9, 16, 3, L.soft); dot(x, 19, 0, 4, color); x.restore(); };
  const small = (x, p, X, Y, s, color) => { const J = joints(p, X, Y, s); [2, 1].forEach((n) => tint(x, color, n === 1 ? 1 : 0.55, (c) => { const j = J[n]; line(x, [j.sh, j.el, j.wr], c, 2.4); line(x, [j.sh, j.hip, j.kn, j.an, j.toe], c, 2.4); })); dot(x, J.C[0], J.C[1], 13 * s, color); };
  /* A phase of a walk that fits the distance, so the feet do not slide */
  const walk = (d, s) => step((d / (60 * s)) * PI);
  const DAY = 5.75, daily = (t) => { const c = t % DAY, s = 1.12; if (c < 1.3) return { p: POSE.sit, X: 80, n: 0 }; if (c < 1.65) { const k = ease(c, 1.3, 0.35); return { p: between(POSE.sit, POSE.rise, k), X: mix(80, 92, k), n: 0 }; } if (c < 2.05) { const k = ease(c, 1.65, 0.4); return { p: between(POSE.rise, POSE.stand, k), X: mix(92, 122, k), n: 1 }; } if (c < 2.75) return { p: POSE.stand, X: 122, n: 1 }; const d = 160 * clamp((c - 2.75) / 2.8); return { p: between(POSE.stand, walk(d, s), ease(c, 2.75, 0.3)), X: 122 + d, n: 2 }; };
  const falling = (t) => { const s = 1.05; if (t < 1.25) return { p: walk(t * 34, s), X: 112 + t * 34 }; const at = [[1.25, walk(1.25 * 34, s), 154.5], [1.6, POSE.slip, 162], [1.95, POSE.drop, 184], [2.25, POSE.down, 206]]; for (let i = 1; i < 4; i += 1) if (t < at[i][0]) { const k = clamp((t - at[i - 1][0]) / (at[i][0] - at[i - 1][0])); return { p: between(at[i - 1][1], at[i][1], k), X: mix(at[i - 1][2], at[i][2], k) }; } return { p: POSE.down, X: 206 }; };
  const beat = (v) => { const u = v - floor(v), b = (c, w, h) => h * exp(-((u - c) ** 2) / (2 * w * w)); return b(0.3, 0.03, 0.1) + b(0.44, 0.012, -0.18) + b(0.48, 0.017, 0.95) + b(0.53, 0.013, -0.28) + b(0.72, 0.045, 0.18); };
  /* What the watch sends every moment: temperature, oxygen, heart rate and the state that the model gives */
  const READ = Array.from({ length: 16 }, (_, i) => { const d = i > 6 && i < 12 ? 1 : 0, k = d ? 1 - abs(i - 9) / 5 : 0; return { d, v: [(36.5 + 0.9 * k + 0.1 * (i % 2)).toFixed(1), Math.round(97 - 6 * k), Math.round(75 + 13 * k + (i % 3))] }; });
  const haven = [
    /* The two sources: a camera in the room and a watch on the wrist */
    (x, t, L) => {
      inside(x, 20, 14, 520, 292, 18, () => {
        x.drawImage(den(L, 520, 0), 20, 14, 520, 292); const cone = () => poly(x, [[486, 56], [70, 306], [470, 306]], ramp(x, 486, 56, 230, 300, [[0, see(L.start, 0.34)], [1, see(L.start, 0.03)]])); cone();
        const d = 104 * clamp(t / 3.3), J = person(x, between(walk(d, 1.08), POSE.stand, ease(t, 3.1, 0.4)), 206 + d, 294, 1.08), w = J[1].wr; const u = (t * 0.7) % 1; [u, (u + 0.5) % 1].forEach((k) => { x.strokeStyle = see(L.start, 1 - k); x.lineWidth = 2.5; x.beginPath(); x.arc(w[0], w[1], 8 + k * 24, 0, 7); x.stroke(); });
        lens(x, L, 496, 50, PI * 0.82, L.start); fade(x, ease(t, 0.9, 0.4), () => { line(x, [[190, 182], [w[0] - 10, w[1]]], L.start, 2); });
      }); box(x, 20, 14, 520, 292, 18, null, L.line);
      [['Camera', 'Movement', 'camera', 384, 92, 140], ['Smart watch', 'Vital signs', 'watch', 34, 150, 156]].forEach(([n, sub, ic, X, Y, W], i) => fade(x, ease(t, 0.3 + i * 0.6, 0.4), () => { box(x, X, Y, W, 64, 13, L.card, L.line); icon(x, ic, X + 24, Y + 32, 26, L.start, 1.7); say(x, n, X + 45, Y + 22, 16, L.ink, { w: 600 }); say(x, sub, X + 45, Y + 44, 14.5, L.soft); }));
    },
    /* The points of MediaPipe on the body, and the activity they show */
    (x, t, L) => {
      const { p, X, n } = daily(t), c = t % DAY, s = 1.12, on = min(t < DAY ? 1 : ease(c, 0, 0.25), 1 - ease(c, DAY - 0.25, 0.25));
      inside(x, 20, 14, 344, 292, 18, () => { x.drawImage(den(L, 344, 78), 20, 14, 344, 292); fade(x, on, () => { const J = person(x, p, 20 + X, 292, s); skeleton(x, J, p, s, L.ai, ease(t, 0.35, 0.5)); }); }); box(x, 20, 14, 344, 292, 18, null, L.line); corners(x, 32, 26, 320, 268, 20, L.soft, 3);
      pill(x, 'MediaPipe', 44, 38, L.ai, L.card, 15); say(x, 'Activity', 378, 28, 18, L.ink, { w: 600 }); [['Sitting', POSE.sit], ['Standing', { ...POSE.stand, A1: -20, A2: 24, L1: 12, L2: -12 }], ['Walking', step(1.5)], ['Falling', { ...POSE.slip, F1: 0 }]].forEach(([m, q], i) => { const Y = 48 + i * 65, hot = i === n; box(x, 378, Y, 162, 58, 13, hot ? L.ai : L.card, hot ? L.ai : L.line); small(x, q, 378 + (i ? 32 : 24), Y + 51, 0.235, hot ? L.card : L.soft); say(x, m, 438, Y + 30, 17, hot ? L.card : L.ink, { w: 600 }); });
    },
    /* The person falls: the skeleton shows it and the caregiver knows */
    (x, t, L) => {
      const { p, X } = falling(t), s = 1.05, bad = t > 1.95, c = bad ? L.bad : L.ai, k = ease(t, 2.3, 0.3);
      inside(x, 20, 14, 344, 292, 18, () => {
        x.drawImage(den(L, 344, 0), 20, 14, 344, 292); if (bad) tint(x, L.bad, 0.1 + 0.07 * sin(t * 5), (q) => { x.fillStyle = q; x.fillRect(20, 14, 344, 292); }); const J = person(x, p, 10 + X, 290, s); skeleton(x, J, p, s, c);
        const u = (t - 2.25) / 0.6; if (u > 0 && u < 1) fade(x, 1 - u, () => [-1, 1].forEach((d) => [0, 1, 2].forEach((i) => line(x, [[216 + d * (128 + u * 14), 280 - i * 11], [216 + d * (142 + u * 26), 278 - i * 18]], L.bad, 3))));
      }); box(x, 20, 14, 344, 292, 18, null, bad ? L.bad : L.line, bad ? 3 : 1.5); corners(x, 32, 26, 320, 268, 20, bad ? L.bad : L.soft, 3);
      fade(x, k, () => { const g = (1 - k) * 18; box(x, 74 - g, 214 - g, 268 + g * 2, 80 + g * 2, 9, null, L.bad, 3); }); if (!bad) pill(x, 'Walking', 44, 38, L.ai, L.card, 15); else pill(x, 'Falling', 44, 38, L.bad, L.card, 15);
      const go = clamp((t - 2.5) / 0.6); if (go > 0 && go < 1) dot(x, mix(342, 392, go), 100 - 26 * sin(go * PI), 6, L.bad);
      box(x, 384, 14, 156, 292, 26, isDark(L) ? L.field : L.ink, isDark(L) ? L.soft : L.ink, 2); box(x, 391, 21, 142, 278, 20, L.card); box(x, 442, 28, 40, 6, 3, L.line); say(x, 'Caregiver', 462, 54, 16, L.soft, { a: 'center' });
      const m = ease(t, 3, 0.35), shake = t > 3 && t < 3.9 ? sin(t * 60) * 2.5 : 0; fade(x, 1 - m, () => { icon(x, 'check', 462, 150, 40, L.ai, 1.8); say(x, 'All is well', 462, 190, 16, L.soft, { a: 'center' }); });
      fade(x, m, () => { const Y = 76 - (1 - m) * 26, o = (t * 0.9) % 1; tint(x, L.bad, 0.6 * (1 - o), (q) => box(x, 400 - o * 7, Y - o * 7, 124 + o * 14, 132 + o * 14, 15 + o * 6, null, q, 3)); box(x, 400 + shake, Y, 124, 132, 15, L.bad); icon(x, 'bell', 462 + shake, Y + 36, 42, L.card, 1.7); say(x, 'Fall detected', 462 + shake, Y + 78, 17, L.card, { a: 'center', w: 600 }); say(x, 'Living room', 462 + shake, Y + 104, 15, L.card, { a: 'center' }); });
      fade(x, ease(t, 3.7, 0.4), () => { box(x, 400, 222, 124, 46, 13, L.ai); say(x, 'Respond', 462, 246, 17, L.card, { a: 'center', w: 600 }); });
    },
    /* The watch and its three readings */
    (x, t, L) => {
      const D = isDark(L), hr = 76 + Math.round(1.6 * sin(t * 1.4)), pulse = 1 + 0.16 * exp(-((t * 1.27) % 1) * 6); tint(x, L.data, 0.5, (c) => [0, 0.5].forEach((o) => { const u = (t * 0.45 + o) % 1; fade(x, 1 - u, () => box(x, 62 - u * 26, 60 - u * 26, 176 + u * 52, 200 + u * 52, 52 + u * 20, null, c, 2.5)); }));
      const strap = ramp(x, 100, 0, 200, 0, [[0, D ? '#2c4049' : '#33474f'], [0.4, D ? '#48626c' : '#566c75'], [1, D ? '#22343b' : '#273940']]); poly(x, [[106, 14], [194, 14], [204, 76], [96, 76]], strap); poly(x, [[96, 244], [204, 244], [194, 306], [106, 306]], strap); [26, 40, 54].forEach((y) => { box(x, 143, y, 14, 5, 2.5, 'rgba(0,0,0,.32)'); box(x, 143, 306 - y + 9, 14, 5, 2.5, 'rgba(0,0,0,.32)'); });
      box(x, 234, 134, 12, 40, 5, '#8d9ba1'); box(x, 62, 60, 176, 200, 50, ramp(x, 62, 60, 238, 260, [[0, '#e3e9eb'], [0.5, '#9fadb3'], [1, '#6b7a81']])); box(x, 70, 68, 160, 184, 43, '#060c0f'); inside(x, 70, 68, 160, 184, 43, () => { poly(x, [[70, 68], [150, 68], [96, 252], [70, 252]], 'rgba(255,255,255,.035)'); });
      say(x, '10:24', 150, 92, 16, '#9fb2b8', { a: 'center', w: 600 }); x.save(); x.translate(108, 134); x.scale(pulse, pulse); x.translate(-13, -13); x.scale(1.1, 1.1); x.fillStyle = '#ff6b5e'; x.fill(new Path2D(window.ICONS.heart)); x.restore(); say(x, `${hr}`, 132, 135, 46, '#ffffff', { w: 600 }); say(x, 'bpm', 190, 144, 15, '#9fb2b8');
      const P = []; for (let a = 0; a <= 136; a += 1) P.push([82 + a, 204 - beat(a / 52 + t * 1.27) * 34]); line(x, P, '#ff8776', 2.8);
      [['Heart rate', `${hr}`, 'bpm', 'pulse', L.bad, (a) => beat(a / 40 + t * 1.27) * 26 - 8], ['Blood oxygen', `${97 + (sin(t * 0.7) > 0.6 ? 1 : 0)}`, '%', 'drop', L.data, (a) => wave(a / 26 + t * 0.8, 1) * 11], ['Temperature', (36.5 + 0.1 * Math.round(sin(t * 0.5))).toFixed(1), '°C', 'temp', L.start, (a) => wave(a / 34 + t * 0.5, 3) * 9]].forEach(([n, v, unit, ic, c, f], i) => fade(x, ease(t, 0.3 + i * 0.35, 0.45), () => { const Y = 14 + i * 100; box(x, 288, Y, 252, 92, 15, L.card, L.line); icon(x, ic, 314, Y + 27, 24, c, 1.8); say(x, n, 334, Y + 28, 16, L.soft); say(x, v, 304, Y + 64, 30, L.ink, { w: 600 }); const w = x.measureText(v).width; say(x, unit, 310 + w, Y + 68, 16, L.soft); const Q = []; for (let a = 0; a <= 118; a += 2) Q.push([408 + a, Y + 60 - f(a)]); line(x, Q, c, 2.6); }));
    },
    /* The model gives every reading a state, and warns at the first sign */
    (x, t, L) => {
      const n = min(15, floor(max(0, t - 0.25) / 0.3)), now = READ[n], tone = now.d ? L.start : L.ai; [['Temperature', '°C', 'temp'], ['Blood oxygen', '%', 'drop'], ['Heart rate', 'bpm', 'pulse']].forEach(([m, unit, ic], i) => { const X = 20 + i * 177; box(x, X, 14, 166, 70, 14, L.card, now.d ? L.start : L.line, now.d ? 2.5 : 1.5); icon(x, ic, X + 22, 36, 21, tone, 1.8); say(x, m, X + 39, 37, 15, L.soft); say(x, `${now.v[i]}`, X + 14, 64, 21, L.ink, { w: 600 }); const w = x.measureText(`${now.v[i]}`).width; say(x, unit, X + 19 + w, 65, 15, L.soft); });
      box(x, 20, 96, 520, 210, 16, L.card, L.line); inside(x, 20, 96, 520, 210, 16, () => [[L.bad, 'Critical'], [L.start, 'Discomfort'], [L.ai, 'Normal']].forEach(([c, m], i) => { x.fillStyle = see(c, i === (now.d ? 1 : 2) ? 0.2 : 0.09); x.fillRect(20, 96 + i * 70, 520, 70); if (i) line(x, [[20, 96 + i * 70], [540, 96 + i * 70]], L.line, 1.5); say(x, m, 38, 131 + i * 70, 17, c, { w: 600 }); }));
      const at = (i) => [158 + i * 24, READ[i].d ? 201 + (i % 2) * 7 : 271 - (i % 3) * 6], P = []; for (let i = 0; i <= n; i += 1) P.push(at(i)); line(x, P, L.soft, 2.5); P.forEach(([a, b], i) => dot(x, a, b, i === n ? 7.5 : 5.5, READ[i].d ? L.start : L.ai)); const e = at(n), u = (t * 1.1) % 1; tint(x, tone, 0.7 * (1 - u), (c) => { x.strokeStyle = c; x.lineWidth = 2.5; x.beginPath(); x.arc(e[0], e[1], 8 + u * 14, 0, 7); x.stroke(); });
      fade(x, ease(t, 2.5, 0.35), () => { const [a, b] = at(7), y = 108 + (1 - ease(t, 2.5, 0.35)) * 12; line(x, [[a, b - 10], [a, y + 40]], L.start, 2.5); box(x, a - 54, y, 252, 46, 13, L.start); icon(x, 'bell', a - 32, y + 23, 24, L.card, 1.9); say(x, 'Early warning to caregiver', a - 14, y + 24, 16, L.card, { w: 600 }); });
    },
    /* The parts of a service become one image, and the image runs as containers */
    (x, t, L) => {
      box(x, 20, 14, 222, 292, 18, L.card, L.line); icon(x, 'layers', 44, 40, 25, L.data, 1.8); say(x, 'Docker image', 64, 41, 18, L.ink, { w: 600 }); const done = ease(t, 2, 0.35);
      ['FastAPI service', 'Trained model', 'Libraries', 'Python'].forEach((n, i) => { const k = ease(t, 0.2 + (3 - i) * 0.42, 0.4), Y = 68 + i * 57 - (1 - k) * 46; fade(x, k, () => { box(x, 34, Y, 194, 50, 11, see(L.data, 0.1 + i * 0.07), L.data, 1.8); say(x, n, 131, Y + 26, 17, L.ink, { a: 'center', w: 600 }); }); }); fade(x, done, () => box(x, 27, 61, 208, 235, 15, null, L.data, 3));
      line(x, [[248, 150], [312, 150]], L.line, 3); poly(x, [[308, 142], [318, 150], [308, 158]], L.soft); say(x, 'Docker', 280, 178, 15, L.soft, { a: 'center' }); say(x, 'Hub', 280, 197, 15, L.soft, { a: 'center' }); const u = ((t - 2.2) % 1.2) / 1.2; if (t > 2.2) fade(x, sin(u * PI), () => { const X = mix(254, 306, u); box(x, X - 13, 137, 26, 26, 5, L.data); line(x, [[X - 13, 146], [X + 13, 146]], L.card, 2); line(x, [[X, 137], [X, 146]], L.card, 2); });
      box(x, 322, 14, 218, 292, 18, L.card, L.line); icon(x, 'cloud', 348, 40, 30, L.data, 1.7); say(x, 'Azure', 371, 41, 18, L.ink, { w: 600 });
      ['Activity', 'Fall detection', 'Vital signs'].forEach((n, i) => { const k = ease(t, 2.7 + i * 0.45, 0.4), Y = 66 + i * 60; box(x, 336, Y, 190, 52, 7, null, L.line, 1.5); fade(x, k, () => { const D = (1 - k) * -18; box(x, 336 + D, Y, 190, 52, 7, L.data); for (let r = 0; r < 14; r += 1) box(x, 343 + D + r * 13, Y + 6, 5, 40, 1.5, see(L.card, 0.16)); say(x, n, 348 + D, Y + 27, 17, L.card, { w: 600 }); const on = 0.55 + 0.45 * sin(t * 4 + i); dot(x, 508 + D, Y + 26, 9, see(L.card, 0.3 * on)); dot(x, 508 + D, Y + 26, 5.5, L.card); }); });
      fade(x, ease(t, 4.1, 0.4), () => { box(x, 336, 250, 190, 42, 11, see(L.ai, 0.16)); icon(x, 'check', 356, 271, 21, L.ai, 2.3); say(x, 'Services running', 373, 272, 16, L.ai, { w: 600 }); });
    }
  ];

  /* ---------- Technologies ---------- */
  const CODE = [[['from', 1], [' ultralytics '], ['import', 1], [' YOLO']], [['import', 1], [' cv2']], [], [['model = '], ['YOLO', 3], ['('], ['"best.pt"', 2], [')']], [['camera = cv2.'], ['VideoCapture', 3], ['(0)']], [], [['while', 1], [' True:']], [['    ok, frame = camera.'], ['read', 3], ['()']], [['    results = '], ['model', 3], ['(frame)']]];
  const MONO = 'Consolas, "Cascadia Code", Menlo, monospace';
  const CITY = [['Cairo', 34], ['Aswan', 42], ['Giza', 35], ['Mansoura', 31], ['Luxor', 40], ['Alexandria', 29]], RANK = [...CITY].sort((a, b) => b[1] - a[1]);
  const node = (x, L, n, ic, X, Y, W, H, k, color, size = 16) => { box(x, X, Y, W, H, 14, k > 0.02 ? see(color, 0.12 + 0.1 * k) : L.card, k > 0.02 ? color : L.line, k > 0.02 ? 2.5 : 1.5); icon(x, ic, X + 25, Y + H / 2, 25, k > 0.02 ? color : L.soft, 1.7); say(x, n, X + 46, Y + H / 2 + 1, size, L.ink, { w: 600, max: W - 54 }); };
  /* One soft wire with a light on it: k = 0 to 1 along the way */
  const thread = (x, L, a, b, k, color, down) => { const m = down ? (a[1] + b[1]) / 2 : (a[0] + b[0]) / 2, c = down ? [a[0], m, b[0], m] : [m, a[1], m, b[1]]; x.strokeStyle = k > 0 && k < 1 ? color : L.line; x.lineWidth = 2.6; x.beginPath(); x.moveTo(a[0], a[1]); x.bezierCurveTo(...c, b[0], b[1]); x.stroke(); if (k > 0 && k < 1) { const r = 1 - k, P = [0, 1].map((i) => r * r * r * a[i] + 3 * r * r * k * c[i] + 3 * r * k * k * c[i + 2] + k * k * k * b[i]); dot(x, P[0], P[1], 10, see(color, 0.25)); dot(x, P[0], P[1], 5.5, color); } };
  const technologies = [
    /* Code, and its history */
    (x, t, L) => {
      box(x, 20, 14, 330, 292, 16, L.card, L.line); [L.bad, L.start, L.ai].forEach((c, i) => dot(x, 42 + i * 17, 35, 5, c)); say(x, 'main.py', 185, 36, 15, L.soft, { a: 'center' }); line(x, [[20, 56], [350, 56]], L.line, 1.5);
      let left = floor(max(0, t - 0.2) * 46), cur = null; CODE.forEach((row, i) => { const Y = 78 + i * 25.4; say(x, `${i + 1}`, 48, Y, 13.5, L.soft, { a: 'right', font: MONO, w: 400 }); let X = 62; row.forEach(([s, c]) => { const part = s.slice(0, max(0, left)); left -= s.length; if (!part) return; say(x, part, X, Y, 15, [L.ink, L.data, L.ai, L.start][c || 0], { font: MONO, w: 400 }); X += x.measureText(part).width; cur = [X, Y]; }); });
      if (cur && t % 1 < 0.6) line(x, [[cur[0] + 2, cur[1] - 8], [cur[0] + 2, cur[1] + 8]], L.ink, 2);
      box(x, 362, 14, 178, 292, 16, L.card, L.line); x.save(); x.translate(378, 26); x.scale(0.95, 0.95); x.fillStyle = L.ink; x.fill(new Path2D(window.LOGOS.github)); x.restore(); say(x, 'Git history', 410, 38, 16, L.ink, { w: 600 }); line(x, [[362, 60], [540, 60]], L.line, 1.5);
      const k = (a) => ease(t, a, 0.4); line(x, [[392, 86], [392, mix(86, 286, clamp(t / 3.8))]], L.data, 3); fade(x, k(1.1), () => { x.strokeStyle = L.start; x.lineWidth = 3; x.beginPath(); x.moveTo(392, 120); x.bezierCurveTo(392, 142, 424, 134, 424, 156); x.lineTo(424, 204); x.bezierCurveTo(424, 226, 392, 218, 392, 240); x.stroke(); });
      [[86, 392, 'First commit', 0.3, L.data], [120, 392, 'New branch', 0.9, L.data], [162, 424, 'Model added', 1.7, L.start], [200, 424, 'Tests passed', 2.4, L.start], [240, 392, 'Merged', 3.1, L.data], [280, 392, 'Pushed', 3.8, L.ai]].forEach(([Y, X, s, a, c]) => fade(x, k(a), () => { const u = clamp((t - a) / 0.6); if (u < 1) dot(x, X, Y, 7 + u * 12, see(c, 0.4 * (1 - u))); dot(x, X, Y, 7, L.card); dot(x, X, Y, 5.4, c); say(x, s, X + 16, Y + 1, 14.5, L.ink, { max: 540 - X - 24 }); }));
    },
    /* A model learns where one class ends and the other begins */
    (x, t, L) => {
      const k = ease(t, 0.5, 3.6), edge = (a) => 160 + mix(-70 + a * 140, 62 * sin(a * 5.4 + 0.5) - 6, k); inside(x, 20, 14, 290, 292, 16, () => {
        const P = Array.from({ length: 41 }, (_, i) => [20 + i * 7.25, edge(i / 40)]); x.fillStyle = L.card; x.fillRect(20, 14, 290, 292); poly(x, [[20, 14], ...P, [310, 14]], see(L.ai, 0.13)); poly(x, [[20, 306], ...P, [310, 306]], see(L.start, 0.13));
        for (let i = 0; i < 46; i += 1) { const u = 0.04 + ((i * 0.618) % 1) * 0.92, up = i % 2, true0 = 160 + 62 * sin(u * 5.4 + 0.5) - 6, d = 20 + ((i * 37) % 95), Y = up ? true0 - d : true0 + d, X = 20 + u * 290; if (Y < 26 || Y > 294) continue; const wrong = up ? Y > edge(u) : Y < edge(u), c = up ? L.ai : L.start; dot(x, X, Y, 6.2, c); if (wrong) { x.strokeStyle = L.bad; x.lineWidth = 2.4; x.beginPath(); x.arc(X, Y, 10, 0, 7); x.stroke(); } } line(x, P, L.ink, 3.2);
      }); box(x, 20, 14, 290, 292, 16, null, L.line);
      box(x, 322, 14, 218, 182, 16, L.card, L.line); say(x, 'Loss', 340, 38, 17, L.ink, { w: 600 }); const n = clamp((t - 0.4) / 4), loss = (a, v) => 62 + 112 * (1 - exp(-a * 4.4)) * 0.92 - v * (4 + 3 * sin(a * 40)) - v * 9; [[1, L.start, 'Validation'], [0, L.ai, 'Training']].forEach(([v, c, s], i) => { const P = []; for (let a = 0; a <= n; a += 0.02) P.push([342 + a * 180, loss(a, v)]); if (P.length > 1) line(x, P, c, 3); if (P.length) dot(x, ...P[P.length - 1], 5, c); say(x, s, 524, 60 + (1 - i) * 22, 14.5, c, { a: 'right', w: 600 }); });
      box(x, 322, 208, 218, 98, 16, L.card, L.line); say(x, 'Epoch', 340, 236, 16, L.soft); say(x, `${Math.round(n * 30)} / 30`, 522, 236, 20, L.ink, { a: 'right', w: 600 }); box(x, 340, 262, 182, 12, 6, L.line); box(x, 340, 262, max(12, 182 * n), 12, 6, L.ai); if (n < 1) dot(x, 340 + 182 * n, 268, 6 + 3 * abs(sin(t * 5)), see(L.ai, 0.5));
    },
    /* Objects and the pose of a person, found in a video */
    (x, t, L) => {
      const s = 1.12, d = 150 * clamp(t / 4.6), p = between(walk(d, s), POSE.stand, ease(t, 4.3, 0.4)), k = ease(t, 0.5, 0.35), q = ease(t, 1.5, 0.5); let J; inside(x, 20, 14, 520, 292, 18, () => { x.drawImage(den(L, 520, 92), 20, 14, 520, 292); J = person(x, p, 246 + d, 293, s); skeleton(x, J, p, s, L.data, q); }); box(x, 20, 14, 520, 292, 18, null, L.line); corners(x, 32, 26, 496, 268, 20, L.soft, 3);
      const X = [J[1].toe[0], J[2].toe[0], J[1].tip[0], J[2].tip[0], J.C[0] + 20].reduce((a, b) => max(a, b)) + 8, W = [J[1].heel[0], J[2].heel[0], J[1].tip[0], J[2].tip[0], J.C[0] - 20].reduce((a, b) => min(a, b)) - 8, Y = J.C[1] - 26; fade(x, k, () => { box(x, W, Y, X - W, 297 - Y, 8, null, L.ai, 3.2); pill(x, 'Person', W, max(18, Y - 14), L.ai, L.card, 15); }); fade(x, ease(t, 0.9, 0.35), () => { box(x, 62, 164, 96, 130, 8, null, L.start, 3.2); pill(x, 'Chair', 62, 146, L.start, L.card, 15); }); fade(x, q, () => pill(x, 'Pose', 474, 40, L.data, L.card, 15));
    },
    /* An agent with a model, a memory and tools */
    (x, t, L) => {
      const T = t < 5.4 ? t : 0.2 + ((t - 0.2) % 5.2), on = (a, d = 0.75) => clamp(min((T - a) / 0.15, (a + d - T) / 0.2)), go = (a) => clamp((T - a) / 0.4), O = L.ai;
      thread(x, L, [152, 82], [196, 82], go(0.7), L.start); thread(x, L, [364, 82], [408, 82], go(4.3), O); [[82, 1.4], [214, 2], [346, 2.7], [478, 3.4]].forEach(([X, a]) => { const back = T > a + 0.4; thread(x, L, [280, 126], [X, 214], back ? 1 - clamp((T - a - 0.4) / 0.3) : go(a), O, true); });
      node(x, L, 'Message', 'chat', 20, 50, 132, 64, on(0.1, 0.8), L.start); node(x, L, 'Reply', 'check', 408, 50, 132, 64, on(4.7, 0.7), O); const b = 0.5 + 0.5 * sin(T * 6); box(x, 196, 34, 168, 96, 18, see(O, 0.14), O, 3); if (T > 1 && T < 4.4) tint(x, O, 0.35 * b, (c) => box(x, 190, 28, 180, 108, 22, null, c, 3)); box(x, 214, 62, 40, 34, 10, null, O, 2.4); line(x, [[234, 62], [234, 52]], O, 2.4); dot(x, 234, 50, 3.6, O); [226, 242].forEach((X) => dot(x, X, 77 + (T % 2.6 < 0.12 ? 1 : 0), 3.4, O)); line(x, [[227, 88], [241, 88]], O, 2.2); say(x, 'AI agent', 266, 82, 18, L.ink, { w: 600 });
      [['Gemini', 'models', 1.7], ['Memory', 'layers', 2.3], ['Sheets', 'list', 3], ['Gmail', 'mail', 3.7]].forEach(([n, ic, a], i) => node(x, L, n, ic, 20 + i * 132, 214, 124, 60, on(a, 0.6), O)); [['Model', 82], ['Context', 214], ['Tool', 346], ['Tool', 478]].forEach(([n, X]) => say(x, n, X, 292, 14.5, L.soft, { a: 'center' }));
    },
    /* A table is sorted, and the chart follows */
    (x, t, L) => {
      const k = ease(t, 1.7, 0.9); box(x, 20, 14, 240, 292, 16, L.card, L.line); say(x, 'City', 40, 38, 15, L.soft); say(x, 'Temperature', 242, 38, 15, L.soft, { a: 'right' }); line(x, [[20, 58], [260, 58]], L.line, 1.5); box(x, 272, 14, 268, 292, 16, L.card, L.line); [0, 1, 2, 3].forEach((i) => line(x, [[290, 258 - i * 62], [524, 258 - i * 62]], L.line, 1.2));
      CITY.forEach(([n, v], i) => { const to = RANK.findIndex((r) => r[0] === n), r = mix(i, to, k), Y = 60 + r * 41, hot = to === 0 && k > 0.9; if (hot) box(x, 26, Y + 2, 228, 37, 9, see(L.start, 0.18)); say(x, n, 40, Y + 21, 16.5, L.ink, { w: hot ? 600 : 500 }); say(x, `${v} °C`, 242, Y + 21, 16.5, hot ? L.start : L.ink, { a: 'right', w: 600 }); if (i) line(x, [[36, 60 + i * 41], [244, 60 + i * 41]], see(L.line, 0.7), 1); const h = (v - 14) * 6.9 * ease(t, 0.2 + i * 0.12, 0.6), X = 294 + r * 39; box(x, X, 258 - h, 29, h, 6, hot ? L.start : L.data); say(x, `${v}`, X + 14.5, 246 - h, 14.5, hot ? L.start : L.soft, { a: 'center', w: 600 }); say(x, n.slice(0, 3), X + 14.5, 278, 14, L.soft, { a: 'center' }); });
    },
    /* The finished work: a program on the desk, and a service in the cloud */
    (x, t, L) => {
      box(x, 20, 14, 318, 292, 16, L.card, L.line); [L.bad, L.start, L.ai].forEach((c, i) => dot(x, 42 + i * 17, 35, 5, c)); say(x, 'Desktop application', 190, 36, 15, L.soft, { a: 'center' }); line(x, [[20, 56], [338, 56]], L.line, 1.5);
      const v = 0.6 + 0.22 * sin(t * 0.9) + 0.05 * sin(t * 2.9); x.lineCap = 'round'; x.lineWidth = 13; x.strokeStyle = L.line; x.beginPath(); x.arc(102, 132, 48, PI * 0.8, PI * 2.2); x.stroke(); x.strokeStyle = L.ai; x.beginPath(); x.arc(102, 132, 48, PI * 0.8, PI * (0.8 + 1.4 * v)); x.stroke(); say(x, `${Math.round(v * 100)}`, 102, 134, 27, L.ink, { a: 'center', w: 600 });
      [['Status', 'Running', L.ai], ['Alarms', 'None', L.ink]].forEach(([a, b, c], i) => { box(x, 176, 72 + i * 56, 146, 48, 11, L.field, L.line); say(x, a, 189, 97 + i * 56, 15, L.soft); say(x, b, 310, 97 + i * 56, 15.5, c, { a: 'right', w: 600 }); }); box(x, 36, 196, 286, 94, 12, L.field, L.line); const P = []; for (let a = 0; a <= 262; a += 3) P.push([48 + a, 243 - 32 * wave((a / 262) * 5 + t * 1.1, 0)]); line(x, P, L.data, 3); dot(x, ...P[P.length - 1], 5, L.data);
      [['FastAPI', '200 OK', 'link'], ['Docker', 'Container', 'layers'], ['Azure', 'Online', 'cloud']].forEach(([n, s, ic], i) => { const Y = 14 + i * 102, k = ease(t, 0.5 + i * 0.6, 0.4); box(x, 352, Y, 188, 88, 15, L.card, k > 0.5 ? L.data : L.line, k > 0.5 ? 2.2 : 1.5); icon(x, ic, 382, Y + 44, 34, k > 0.5 ? L.data : L.soft, 1.6); say(x, n, 410, Y + 33, 18, L.ink, { w: 600 }); fade(x, k, () => { dot(x, 415, Y + 59, 4.4, L.ai); say(x, s, 426, Y + 60, 15, L.soft); }); if (i < 2) { line(x, [[446, Y + 89], [446, Y + 101]], L.line, 2.6); const u = (t * 0.9 + i * 0.5) % 1; if (t > 1.6) dot(x, 446, Y + 85 + u * 20, 4.6 * sin(u * PI), L.data); } });
    }
  ];

  /* ---------- Courses and competitions ---------- */
  const course = (name, when, topics) => (x, t, L) => {
    box(x, 20, 14, 214, 292, 18, L.card, L.line); const u = (t * 0.5) % 1; tint(x, L.ai, 0.5 * (1 - u), (c) => { x.strokeStyle = c; x.lineWidth = 2.5; x.beginPath(); x.arc(127, 98, 48 + u * 20, 0, 7); x.stroke(); }); dot(x, 127, 98, 48, see(L.ai, 0.15)); icon(x, 'cap', 127, 98 + sin(t * 1.8) * 2.5, 56, L.ai, 1.3); say(x, name, 127, 190, 40, L.ink, { a: 'center', w: 600 }); say(x, 'Machine Learning', 127, 228, 17, L.soft, { a: 'center' }); box(x, 57, 252, 140, 34, 10, see(L.ai, 0.15)); say(x, when, 127, 270, 15, L.ai, { a: 'center', w: 600 });
    line(x, [[266, 50], [266, 270]], L.line, 4); line(x, [[266, 50], [266, mix(50, 270, clamp((t - 0.4) / 3))]], L.ai, 4); topics.forEach(([n, pic], i) => { const Y = 14 + i * 74.6, k = ease(t, 0.35 + i * 0.95, 0.4); dot(x, 266, Y + 34, 13, L.field); dot(x, 266, Y + 34, 11, k > 0.5 ? L.ai : L.line); if (k > 0.5) icon(x, 'check', 266, Y + 34, 15, L.card, 3); box(x, 292, Y, 248, 68, 14, L.card, k > 0.5 ? L.ai : L.line, k > 0.5 ? 2 : 1.5); say(x, n, 310, Y + 35, 17, L.ink, { w: 600 }); x.save(); x.translate(489, Y + 34); fade(x, 0.35 + 0.65 * k, () => pic(x, t, L)); x.restore(); });
  };
  const MINI = {
    code: (x, t, L) => [[0, 26, L.data], [8, 34, L.ink], [8, 20, L.start], [0, 30, L.ai]].forEach(([a, w, c], i) => box(x, -18 + a, -19 + i * 11, w * min(1, 0.55 + 0.45 * abs(sin(t * 0.8 + i))), 5.5, 2.7, c)),
    bars: (x, t, L) => [0.5, 0.85, 0.65, 1].forEach((h, i) => { const H = 40 * h * (0.86 + 0.14 * sin(t * 1.6 + i)); box(x, -20 + i * 13, 20 - H, 9, H, 3, i === 3 ? L.start : L.data); }),
    split: (x, t, L) => { line(x, [[-20, 16], [28, -18 + 3 * sin(t)]], L.ink, 2.4); [[-14, -10], [-2, -16], [-6, -2], [6, -8]].forEach(([a, b]) => dot(x, a, b, 3.8, L.ai)); [[6, 12], [18, 6], [24, 16], [14, 18]].forEach(([a, b]) => dot(x, a, b, 3.8, L.start)); },
    fit: (x, t, L) => { [[-18, 14], [-8, 4], [0, 8], [8, -6], [18, -4], [26, -16]].forEach(([a, b]) => dot(x, a, b, 3.6, L.data)); line(x, [[-22, 15 + 2 * sin(t)], [30, -17 - 2 * sin(t)]], L.bad, 2.6); },
    net: (x, t, L) => [[-16, [-12, 0, 12]], [4, [-18, -6, 6, 18]], [24, [-8, 8]]].forEach(([a, r], i) => r.forEach((b, j) => dot(x, a, b, 4.6, see(L.ai, 0.4 + 0.6 * max(0, sin(t * 3 - i * 1.2 + j * 0.3)))))),
    tools: (x, t, L) => [[-10, -10, L.start], [10, -10, L.data], [-10, 10, L.ai], [10, 10, L.bad]].forEach(([a, b, c], i) => box(x, a - 7 + 4, b - 7, 14, 14, 4, see(c, 0.55 + 0.45 * sin(t * 2 + i))))
  };
  const training = [
    course('ITI', 'Aug to Sep 2025', [['Python', MINI.code], ['Data exploration', MINI.bars], ['Machine learning', MINI.split], ['Deep learning', MINI.net]]),
    course('DEPI', 'May to Dec 2024', [['Classification', MINI.split], ['Regression', MINI.fit], ['Visualisation', MINI.bars], ['scikit-learn', MINI.tools]]),
    /* The badge of the competition */
    (x, t, L) => {
      const a = 0.09 * sin(t * 1.7) * (0.45 + 0.55 * exp(-t * 0.35)); x.save(); x.beginPath(); x.rect(0, 0, 560, 320); x.clip(); x.translate(158, -60); x.rotate(a); poly(x, [[-62, 0], [-46, 0], [6, 138], [-6, 138]], L.start); poly(x, [[62, 0], [46, 0], [-6, 138], [6, 138]], see(L.start, 0.72)); box(x, -9, 130, 18, 24, 5, L.soft);
      x.save(); x.shadowColor = 'rgba(4,14,18,.3)'; x.shadowBlur = 20; x.shadowOffsetY = 8; box(x, -98, 148, 196, 212, 18, L.card); x.restore(); box(x, -98, 148, 196, 212, 18, null, L.line); inside(x, -98, 148, 196, 212, 18, () => { x.fillStyle = L.start; x.fillRect(-98, 148, 196, 62); const g = ((t * 0.32) % 1.6) * 330 - 160; poly(x, [[g, 148], [g + 34, 148], [g - 40, 360], [g - 74, 360]], 'rgba(255,255,255,.13)'); }); box(x, -18, 157, 36, 7, 3.5, see(L.card, 0.55)); say(x, 'ITC-Egypt 2025', 0, 188, 19, L.card, { a: 'center', w: 600 }); dot(x, 0, 252, 29, see(L.start, 0.16)); icon(x, 'person', 0, 251, 38, L.start, 1.6); say(x, 'Salma Abdelaleem', 0, 302, 17, L.ink, { a: 'center', w: 600 }); box(x, -52, 319, 104, 28, 8, see(L.start, 0.16)); say(x, 'Participant', 0, 334, 15, L.start, { a: 'center', w: 600 }); x.restore();
      [['Event', 'Competition', 'medal'], ['Host', 'Egyptian Military Academy', 'pin'], ['Year', '2025', 'calendar']].forEach(([n, v, ic], i) => fade(x, ease(t, 0.4 + i * 0.5, 0.45), () => { const Y = 26 + i * 92; box(x, 286, Y, 254, 80, 15, L.card, L.line); icon(x, ic, 316, Y + 40, 32, L.start, 1.6); say(x, n, 344, Y + 26, 15, L.soft); say(x, v, 344, Y + 52, 16.5, L.ink, { w: 600, max: 186 }); }));
    }
  ];

  return { ppe, scadaml: scada, 'drilling-log': log, 'gas-monitor': gas, lumeria, ocr, safehaven: haven, technologies, training };
})();
