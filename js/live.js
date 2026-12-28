/* The life inside every board. One plain wire joins one node to the next: a soft light travels along it, the card it reaches lights up, and the
   dots of the board move in slow waves and answer it. A wire sways a little when the mouse passes over it. Nothing here changes the layout: it is
   measured from the cards, drawn under them, and only for the boards on the screen.
   In a project every step is joined to the main card by a quiet, still wire. Only the wire of the step being explained has colour, light and motion. */
window.createLive = function (opt) {
  'use strict';
  const { still, onArrive } = opt;
  const { sin, abs, min, max, exp, PI, hypot, round } = Math;
  const TAU = PI * 2, GAP = 26, N = 60, TAIL = 0.42;
  const clamp = (v) => min(1, max(0, v)), mix = (a, b, k) => a + (b - a) * k, soft = (k) => { const v = clamp(k); return v * v * (3 - 2 * v); };
  const layers = [], mouse = { x: -1e4, y: -1e4 };
  let ink = {}, dark = true, clock = 0;

  /* ---------- Colours ---------- */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const glow = (c) => { const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), k = c.join(); g.addColorStop(0, `rgba(${k},.8)`); g.addColorStop(0.35, `rgba(${k},.28)`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s; };
  function setTheme() {
    const s = getComputedStyle(document.documentElement), get = (n) => rgb(s.getPropertyValue(`--${n}`).trim());
    dark = document.documentElement.dataset.theme === 'dark'; ink = {};
    ['ai', 'start', 'data', 'bad', 'ink'].forEach((n) => { const c = get(n); ink[n] = { css: `rgb(${c})`, clear: `rgba(${c},0)`, glow: glow(c) }; });
    ink.dot = `rgb(${get('dot').map((v, i) => mix(v, get('soft')[i], dark ? 0.42 : 0.3))})`; ink.lit = `rgb(${get('ai')})`; ink.rest = `rgb(${get('soft')})`;
    layers.forEach((l) => { l.once = true; });
  }

  /* ---------- Boards ---------- */
  function add(el, colours, project) {
    const cv = document.createElement('canvas'); cv.className = 'life'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv); el.classList.add('live');
    const l = { el, cv, x: cv.getContext('2d'), colours, project, wires: [], rects: [], pulses: [], rings: [], step: 0, since: 0, seen: false, born: 0, next: 0, turn: 0, once: true };
    if (!still) el.classList.add('wait');
    layers.push(l);
    new IntersectionObserver(([e]) => {
      l.seen = e.isIntersecting; if (!l.seen) { cv.width = cv.height = 0; l.pulses = []; l.next = 0; }
      if (!l.born && e.isIntersecting && (e.intersectionRatio > 0.18 || e.intersectionRect.height > innerHeight * 0.3)) { l.born = l.since = clock || performance.now() / 1000; el.classList.remove('wait'); }
    }, { threshold: [0, 0.1, 0.2, 0.4] }).observe(el);
    return l;
  }
  /* A wire from a to b, kept as points with the direction across it. stops: where a light meets a card, and which one. */
  function wire(a, b, colour, stops, flat) {
    const p = [], m = (a[0] + b[0]) / 2;
    for (let i = 0; i <= N; i += 1) {
      const s = i / N, r = 1 - s, c0 = r * r * r, c1 = 3 * r * r * s, c2 = 3 * r * s * s, c3 = s * s * s;
      p.push(flat ? [mix(a[0], b[0], s), mix(a[1], b[1], s)] : [c0 * a[0] + (c1 + c2) * m + c3 * b[0], (c0 + c1) * a[1] + (c2 + c3) * b[1]]);
    }
    let len = 0;
    const q = p.map(([x, y], i) => { const A = p[max(0, i - 1)], B = p[min(N, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], d = hypot(dx, dy) || 1; if (i) len += hypot(x - p[i - 1][0], y - p[i - 1][1]); return { x, y, nx: -dy / d, ny: dx / d }; });
    return { p: q, len, a, b, colour, stops, flat, e: 0, heat: 0, plucks: [], line: [] };
  }
  function measure(l) {
    /* Offsets, not rectangles: they tell where a card stands even while it is still sliding in. */
    const at = (e) => { let x = 0, y = 0; for (let n = e; n && n !== l.el; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } const w = e.offsetWidth, h = e.offsetHeight; return { l: x, r: x + w, t: y, b: y + h, cx: x + w / 2, cy: y + h / 2 }; };
    const hub = at(l.el.querySelector('.hub')), els = [...l.el.querySelectorAll('.end')], ends = els.map(at);
    l.w = l.el.clientWidth; l.h = l.el.clientHeight; l.rects = [hub, ...ends]; l.els = els; l.phone = ends[0].l < hub.r;
    const energy = l.wires.map((w) => w.e), x = ends[0].l + 42;
    if (l.project) l.wires = ends.map((e, i) => (l.phone ? wire([e.cx, e.t], [e.cx, hub.b], l.colours[i], [[1, -1]], true) : wire([e.l, e.cy], [hub.r, hub.cy], l.colours[i], [[1, -1]])));
    else if (l.phone) l.wires = ends.map((e, i) => wire([x, i ? ends[i - 1].b : hub.b], [x, e.t], l.colours[i], [[1, i]], true));
    else l.wires = ends.map((e, i) => wire([hub.r, hub.cy], [e.l, e.cy], l.colours[i], [[1, i]]));
    l.wires.forEach((w, i) => { w.e = energy[i] || 0; }); l.pulses = []; l.once = true;
  }

  /* ---------- A frame ---------- */
  function dots(l, x, t) {
    const paths = Array.from({ length: 7 }, () => new Path2D()), lit = Array.from({ length: 5 }, () => new Path2D()), mx = mouse.x - l.box.left, my = mouse.y - l.box.top;
    const top = max(0, -l.box.top - GAP), low = min(l.h, innerHeight - l.box.top + GAP);
    for (let gy = GAP / 2 + GAP * Math.floor(top / GAP); gy < low; gy += GAP) for (let gx = GAP / 2; gx < l.w; gx += GAP) {
      let hid = false; for (const r of l.rects) if (gx > r.l + 3 && gx < r.r - 3 && gy > r.t + 3 && gy < r.b - 3) { hid = true; break; }
      if (hid) continue;
      let v = 0.5 + 0.28 * sin(gx * 0.0085 + t * 0.75) + 0.28 * sin(gy * 0.013 - t * 0.6 + gx * 0.0045), hot = 0, X = gx, Y = gy;
      const dx = gx - mx, dy = gy - my, d = hypot(dx, dy);
      if (d < 190) { const k = (1 - d / 190) ** 2; hot = k; const push = k * 11 / (d || 1); X += dx * push; Y += dy * push; }
      for (const r of l.rings) { const q = hypot(gx - r.x, gy - r.y) - r.k * r.far; if (abs(q) < 30) hot = max(hot, (1 - abs(q) / 30) * (1 - r.k) * 0.95); }
      v = clamp(v); const rad = 0.7 + v * v * 1.15 + hot * 1.7, set = hot > 0.08 ? lit[min(4, Math.floor(hot * 5))] : paths[min(6, Math.floor(v * 7))];
      set.moveTo(X + rad, Y); set.arc(X, Y, rad, 0, TAU);
    }
    x.fillStyle = ink.dot; paths.forEach((p, i) => { x.globalAlpha = 0.22 + i * 0.11; x.fill(p); });
    x.fillStyle = ink.lit; lit.forEach((p, i) => { x.globalAlpha = 0.3 + i * 0.16; x.fill(p); });
  }
  /* Where the wire is now: it breathes slowly, and sways after the mouse has touched it. */
  function sway(w, i, t) {
    for (let k = 0; k <= N; k += 1) {
      const s = k / N, b = w.p[k], env = sin(PI * s); let off = w.flat || still ? 0 : w.e * env * 5 * sin(s * 3.2 - t * 1.05 + i * 1.7);
      for (const p of w.plucks) { const a = t - p.t; off += p.a * exp(-a * 2) * sin(a * 11) * env * exp(-(((s - p.s) / 0.45) ** 2)); }
      w.line[k] = [b.x + b.nx * off, b.y + b.ny * off];
    }
  }
  const spot = (w, s) => { const k = clamp(s) * N, i = min(N - 1, Math.floor(k)), a = w.line[i], b = w.line[i + 1]; return [mix(a[0], b[0], k - i), mix(a[1], b[1], k - i)]; };
  function trace(x, w, from, to) { x.beginPath(); x.moveTo(...spot(w, from)); for (let k = Math.ceil(from * N + 0.01); k < to * N; k += 1) x.lineTo(...w.line[k]); x.lineTo(...spot(w, to)); x.stroke(); }
  function draw(l, w, grow, colour, alpha) {
    if (grow <= 0 || alpha < 0.02) return;
    const x = l.x; x.lineCap = 'round'; x.strokeStyle = colour; x.lineWidth = 2.25; x.globalAlpha = alpha; trace(x, w, 0, grow);
  }
  function light(l, p) {
    const x = l.x, w = p.w, c = ink[w.colour]; if (!w.line.length) return;
    const from = clamp(p.s - TAIL), to = clamp(p.s), A = spot(w, from), B = spot(w, to), big = w.flat ? 30 : 46;
    if (to > from) { const g = x.createLinearGradient(...A, ...B); g.addColorStop(0, c.clear); g.addColorStop(1, c.css); x.strokeStyle = g; x.lineWidth = 3.5; x.globalAlpha = p.f; trace(x, w, from, to); }
    x.globalAlpha = p.f * (dark ? 0.8 : 0.5); x.drawImage(c.glow, B[0] - big / 2, B[1] - big / 2, big, big);
    x.globalAlpha = p.f; x.fillStyle = c.css; x.beginPath(); x.arc(B[0], B[1], 4.5, 0, TAU); x.fill();
  }
  /* Light leaves in order, one card at a time. In a project it comes down from the step before, then runs to the picture. */
  function send(l, t) {
    if (t - l.born < 1.2 || t < l.next) return;
    if (l.project) { if (t - l.since < 0.5) return; l.pulses.push({ w: l.wires[l.step], s: 0, v: l.phone ? 2 : 0.85, f: 0, first: l.fresh }); l.fresh = false; l.next = t + 1.5; return; }
    const n = l.wires.length, i = l.turn % n; l.pulses.push({ w: l.wires[i], s: 0, v: l.phone ? 1.5 : 0.8, f: 0 });
    if (!i) flash(l.el.querySelector('.hub'), 'beat');
    l.turn += 1; l.next = t + (i < n - 1 ? 1.05 : 2.3);
  }
  function flash(el, name) { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); }
  function frame(now) {
    const t = now / 1000, dt = min(0.05, t - clock); clock = t;
    layers.forEach((l) => {
      if (!l.seen || !l.born || (still && !l.once)) return;
      l.once = false; l.box = l.cv.getBoundingClientRect();
      const r = min(2, devicePixelRatio || 1), w = round(l.w * r), h = round(l.h * r), x = l.x;
      if (l.cv.width !== w || l.cv.height !== h) { l.cv.width = w; l.cv.height = h; }
      x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, l.w, l.h);
      l.rings = l.rings.filter((q) => { q.k += dt / q.time; return q.k < 1; });
      dots(l, x, still ? 2 : t);
      if (!still) send(l, t);
      l.pulses = l.pulses.filter((p) => {
        p.s += p.v * dt * (0.55 + 0.9 * sin(PI * clamp(p.s))); p.f = min(1, p.s * 9, (1.04 - p.s) * 12);
        const stop = p.w.stops[p.hit || 0];
        if (stop && p.s >= stop[0] - 0.02) {
          p.hit = 1; p.w.heat = 1;
          if (stop[1] >= 0) { flash(l.els[stop[1]], 'hit'); const e = l.rects[stop[1] + 1]; l.rings.push({ x: e.l, y: e.cy, k: 0, far: 230, time: 1.5 }); } else if (p.first) { onArrive(l.el); l.rings.push({ x: p.w.b[0], y: p.w.b[1], k: 0, far: 260, time: 1.5 }); }
        }
        return p.s < 1;
      });
      l.wires.forEach((q, i) => {
        const goal = !l.project || i === l.step ? 1 : 0, born = still ? 1 : soft((t - l.born - 0.15 - i * 0.12) / 1); q.e = still ? goal : q.e + (goal - q.e) * min(1, dt * 7);
        q.heat = max(0, q.heat - dt * 0.6); q.plucks = q.plucks.filter((p) => t - p.t < 2.6); sway(q, i, still ? 2 : t);
        const strong = mix(dark ? 0.5 : 0.55, 1, l.project ? 0.6 + 0.4 * q.heat : q.heat);
        if (!l.project) draw(l, q, born, ink[q.colour].css, q.e * strong);
        else { draw(l, q, born, ink.rest, (1 - q.e * 0.8) * (dark ? 0.36 : 0.4)); draw(l, q, goal && !still ? min(born, soft((t - l.since) / 0.55)) : 1, ink[q.colour].css, q.e * strong); }
      });
      l.pulses.forEach((p) => light(l, p));
      x.globalAlpha = 1;
    });
  }

  /* ---------- A wire sways when the mouse or a finger crosses it ---------- */
  function move(e) {
    const ax = mouse.x, ay = mouse.y; mouse.x = e.clientX; mouse.y = e.clientY;
    if (still || ax < -9e3) return;
    const far = hypot(mouse.x - ax, mouse.y - ay), steps = min(24, Math.ceil(far / 9));
    layers.forEach((l) => {
      if (!l.seen || !l.box || l.phone) return;
      l.wires.forEach((w) => {
        if (w.e < 0.5) return;
        const side = (k) => { const X = mix(ax, mouse.x, k) - l.box.left, Y = mix(ay, mouse.y, k) - l.box.top; let best = 1e9, at = 0; for (let i = 2; i < N - 1; i += 2) { const d = hypot(w.p[i].x - X, w.p[i].y - Y); if (d < best) { best = d; at = i; } } const b = w.p[at]; return [best, at / N, (X - b.x) * b.nx + (Y - b.y) * b.ny]; };
        for (let q = 1, A = side(0); q <= steps; q += 1) {
          const B = side(q / steps);
          if (B[0] < 20 && A[2] * B[2] < 0) { w.plucks.push({ s: B[1], a: (B[2] > 0 ? 1 : -1) * min(18, 7 + far * 0.3), t: clock }); if (w.plucks.length > 3) w.plucks.shift(); break; }
          A = B;
        }
      });
    });
  }
  addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });

  return {
    add, setTheme, frame,
    measure: () => layers.forEach(measure),
    step(el, k) {
      const l = layers.find((q) => q.el === el); if (!l) return;
      l.step = k; l.since = clock; l.fresh = true; l.pulses = []; l.next = 0; l.once = true;
    },
    ripple(el, card) { const l = layers.find((q) => q.el === el), r = card.getBoundingClientRect(); if (l && l.box) l.rings.push({ x: r.left - l.box.left, y: r.top + r.height / 2 - l.box.top, k: 0, far: 420, time: 1.6 }); }
  };
};
