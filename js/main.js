(function () {
  'use strict';
  const C = window.CONTENT;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${window.ICONS[name]}"/></svg>`;
  const mark = (name) => (window.LOGOS[name] ? `<svg class="logo" viewBox="0 0 24 24" aria-hidden="true"><path d="${window.LOGOS[name]}"/></svg>` : icon(name));

  /* ---------- About and contact: a few cards wired to one main card ---------- */
  $('name').textContent = C.name; $('role').textContent = C.role; $('lead').innerHTML = C.lead.map((l) => `<span>${l}</span>`).join(' ');
  /* One dot for every month at work, and the grade as a ring */
  const months = (since) => { const [y, m] = since.split('-').map(Number), d = new Date(), n = Math.max(1, (d.getFullYear() - y) * 12 + d.getMonth() + 2 - m); return `<span class="months" aria-hidden="true">${Array.from({ length: Math.min(n, 60) }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>`; };
  const ring = (g) => `<span class="gpa" role="img" aria-label="GPA ${g}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><circle class="got" cx="40" cy="40" r="35" pathLength="100" style="--g:${(g / 4) * 100}"/></svg><b>${g}</b><small>GPA</small></span>`;
  $('about-ends').innerHTML = C.about.map(([label, title, text, ic, more = {}]) => `<li class="end">${more.logo ? `<i class="tile brandmark"><img src="${more.logo}" alt="${title} logo" width="264" height="203"></i>` : `<i class="tile">${icon(ic)}</i>`}<div><small>${label}</small><b>${title}</b><p>${text}</p>${more.since ? `<div class="since">${months(more.since)}<span>${more.when}</span></div>` : ''}</div>${more.gpa ? ring(more.gpa) : ''}</li>`).join('');
  $('contact-title').textContent = C.contactTitle; $('contact-line').textContent = C.contactLine;
  $('contact-ends').innerHTML = C.contact.map(([label, text, ic, href]) => `<li><a class="end" href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><i class="tile">${mark(ic)}</i><div>${text ? `<small>${label}</small>` : ''}<b>${text ? text.replace('@', '<wbr>@') : label}</b></div>${icon('arrow')}</a></li>`).join('');

  /* ---------- The projects: the same board, with the picture of the step in view on the main card ---------- */
  $('projects-title').textContent = C.projectsTitle; $('projects-line').textContent = C.projectsLine;
  const stepsOf = (p) => (p.trigger ? [[p.trigger[0], p.trigger[3], p.trigger[1], p.trigger[2], p.trigger[4], 'start'], ...p.steps] : p.steps), names = (l) => (Array.isArray(l) ? l.map((t) => `<span>${t}</span>`).join(', ') : l);
  const board = (p, i) => {
    const steps = stepsOf(p), T = p.trigger ? 'h3' : 'h2';
    return `
    <article class="fan project" id="${p.id}" aria-labelledby="${p.id}-title">
      <div class="hub">
        <${T} id="${p.id}-title">${p.title}</${T}>${p.kind ? `<p class="role">${p.kind}</p>` : ''}<p class="lead">${p.line}</p>
        <figure><canvas aria-hidden="true"></canvas>
          <figcaption>
            <div class="out"><b></b><button class="hold" type="button"></button></div>
            <div class="says">${steps.map((s) => `<p>${s[1]}${p.trigger ? '' : `<span class="uses">${(Array.isArray(s[2]) ? s[2] : [s[4], s[2]].filter((t) => !s[1].includes(t))).map((t) => `<i>${t}</i>`).join('')}</span>`}</p>`).join('')}</div>
          </figcaption>
        </figure>
        ${p.text ? `<div class="foot"><button class="btn" type="button" data-details="${i}">All details</button><p>${names(p.stack)}</p></div>` : ''}
      </div>
      <ol class="ends">${steps.map(([title, , short, ic, , kind, word], k) => `<li class="${kind || 'soft'}"><button class="end" type="button" data-step="${k}"><i class="tile">${icon(ic)}</i><span>${word === '' ? '' : `<small>${word || (k ? `Step ${k}${kind === 'ai' ? ', AI' : ''}` : 'Trigger')}</small>`}<b>${title}</b><em>${names(short)}</em></span></button></li>`).join('')}</ol>
    </article>`;
  };
  $('boards').innerHTML = C.projects.map(board).join(''); $('more').innerHTML = [C.technologies, C.training].map(board).join('');

  let live = null;
  const STAY = 5600; /* how long a step stays while its board moves on by itself */
  const boards = [...C.projects, C.technologies, C.training].map((p) => {
    const el = $(p.id), canvas = el.querySelector('canvas');
    return { p, el, canvas, pen: canvas.getContext('2d'), out: el.querySelector('.out b'), cap: el.querySelector('figcaption'), hold: el.querySelector('.hold'), says: [...el.querySelectorAll('.says p')], steps: [...el.querySelectorAll('.ends li')], outs: stepsOf(p).map((s) => (p.trigger ? s[4] : `<span class="wide">${s[4]}</span><span class="tight">${s[0]}</span>`)), step: 0, time: 0, auto: !still, seen: false, full: false };
  });
  function show(b, k) {
    b.step = k; b.time = 0; b.out.innerHTML = b.outs[k];
    b.says.forEach((t, i) => t.classList.toggle('now', i === k));
    b.steps.forEach((li, i) => { li.classList.toggle('now', i === k); li.firstElementChild.setAttribute('aria-current', i === k ? 'step' : 'false'); });
    if (live) { live.step(b.el, k); b.canvas.classList.remove('swap'); void b.canvas.offsetWidth; b.canvas.classList.add('swap'); }
  }
  function auto(b, on) { b.auto = on; b.hold.innerHTML = icon(on ? 'pause' : 'play'); b.hold.setAttribute('aria-label', on ? 'Pause' : 'Play the steps'); b.cap.setAttribute('aria-live', on ? 'off' : 'polite'); b.el.classList.toggle('auto', on); }
  boards.forEach((b) => {
    show(b, 0); auto(b, b.auto);
    b.el.addEventListener('click', (e) => {
      const step = e.target.closest('[data-step]');
      if (step) { auto(b, false); show(b, +step.dataset.step); live.ripple(b.el, step); }
      if (e.target.closest('.hold')) { if (!b.auto && b.step === b.outs.length - 1) show(b, 0); auto(b, !b.auto); }
      if (e.target.closest('[data-details]')) details(b.p);
    });
  });
  const watch = new IntersectionObserver((list) => list.forEach((e) => { const b = boards.find((x) => x.el === e.target); b.seen = e.isIntersecting; b.full = e.intersectionRatio > 0.55; }), { threshold: [0, 0.56] });
  boards.forEach((b) => watch.observe(b.el));

  /* The picture of a step is painted on a sheet of 560 x 320 that is scaled to its place. */
  let look = null, last = 0;
  const colours = () => { const s = getComputedStyle(root), o = {}; ['ink', 'soft', 'line', 'card', 'field', 'ai', 'start', 'data', 'bad'].forEach((n) => { o[n] = s.getPropertyValue(`--${n}`).trim(); }); look = o; };
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(100, now - last); last = now;
    if (!sheet.open) live.frame(now);
    if (!sheet.open) boards.forEach((b) => {
      if (!b.seen) return;
      if (b.full || !b.auto) b.time += dt;
      if (b.auto) { if (b.time > STAY) show(b, (b.step + 1) % b.outs.length); b.steps[b.step].style.setProperty('--k', b.time / STAY); }
      const c = b.canvas, r = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r), x = b.pen;
      if (!w) return;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
      const k = Math.min(w / 560, h / 320); x.setTransform(k, 0, 0, k, (w - 560 * k) / 2, (h - 320 * k) / 2);
      x.save(); window.OUTPUTS[b.p.id][b.step](x, still ? 60 : b.time / 1000, look); x.restore();
    });
  }

  /* Everything about one project, in a window over the page */
  const sheet = $('details');
  $('details-close').innerHTML = icon('close');
  function details(p) {
    $('details-title').textContent = p.title; $('details-kind').textContent = p.kind;
    $('details-body').innerHTML = `
      <section><h3>Overview</h3>${p.text.map((t) => `<p>${t}</p>`).join('')}${p.link ? `<a class="btn store" href="${p.link[1]}" target="_blank" rel="noopener">${p.link[0]}${icon('arrow')}</a>` : ''}${p.mine ? `<h3>My part</h3><p>${p.mine}</p>` : ''}<h3>Technologies</h3><ul class="stack">${p.stack.map((t) => `<li>${t}</li>`).join('')}</ul></section>
      ${p.details.length ? `<section><h3>${p.detailsTitle || 'Key features'}</h3><dl>${p.details.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>` : ''}`;
    sheet.showModal(); sheet.scrollTop = 0;
  }
  $('details-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });

  /* ---------- The living wires, in live.js ---------- */
  live = window.createLive({ still, onArrive: (el) => { const f = el.querySelector('figure'); f.classList.remove('lit'); void f.offsetWidth; f.classList.add('lit'); } });
  const FOUR = ['ai', 'start', 'data', 'bad'];
  [['about', FOUR], ['contact', ['ai', 'start', 'data', 'ink']]].forEach(([id, four]) => { live.add($(id), four); [...$(id).querySelectorAll('.ends > li')].forEach((li, i) => li.classList.add(four[i])); });
  boards.forEach((b) => live.add(b.el, b.steps.map((li) => ({ start: 'start', ai: 'ai', soft: 'data' }[li.classList[0]])), true));
  /* A soft light follows the mouse on the cards. */
  addEventListener('pointermove', (e) => { const c = e.target.closest && e.target.closest('.end, .hub'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }, { passive: true });

  /* ---------- Moving through the page ---------- */
  const go = (id, soft) => { const el = $(id); if (el && el.matches('.fan, .work')) el.scrollIntoView({ behavior: soft && !still ? 'smooth' : 'auto' }); };
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const id = a.getAttribute('href').slice(1); go(id, true); history.replaceState(null, '', id === 'about' ? location.pathname : `#${id}`); });
  window.addEventListener('hashchange', () => go(location.hash.slice(1), false));
  const links = [...document.querySelectorAll('.top nav a')], parts = links.map((a) => $(a.getAttribute('href').slice(1)));
  const here = () => { let n = 0; parts.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) n = i; }); links.forEach((a, i) => { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
  window.addEventListener('scroll', here, { passive: true });

  /* ---------- Theme ---------- */
  const paint = () => { $('theme').innerHTML = icon(root.dataset.theme === 'dark' ? 'sun' : 'moon'); colours(); live.setTheme(); };
  $('theme').addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {} paint(); });

  paint(); live.measure(); here();
  new ResizeObserver(live.measure).observe(document.querySelector('main'));
  document.fonts.ready.then(live.measure); document.fonts.load('40px "Noto Sans Egyptian Hieroglyphs"', '\u{132F9}').catch(() => {});
  if (location.hash.length > 1) { const id = location.hash.slice(1); go(id, false); document.fonts.ready.then(() => go(id, false)); }
  requestAnimationFrame(frame);
})();
