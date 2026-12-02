/* =====================================================================
   FRADESO · «El Tejido» — script.js
   Vanilla JS. Un solo onScroll con rAF. Todo respaldado por geometría.
   ===================================================================== */

// Única fuente del número de WhatsApp (lada 52 + 10 dígitos). Si queda vacío,
// los botones y el envío de WhatsApp se ocultan con elegancia.
const WHATSAPP_NUMERO = "529676740148";

(function () {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ok');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (RM) root.classList.add('rm');

  let vw = window.innerWidth;
  let vh = window.innerHeight;

  /* ---------------- WhatsApp ---------------- */
  const waDigits = String(WHATSAPP_NUMERO || '').replace(/\D/g, '');
  const waOk = waDigits.length >= 10;
  const waUrl = (msg) => 'https://wa.me/' + waDigits + '?text=' + encodeURIComponent(msg);
  if (!waOk) {
    root.classList.add('no-wa');
  } else {
    $$('[data-wa]').forEach((a) => {
      a.href = waUrl(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------------- Cargador ---------------- */
  const loader = $('#loader');
  const ldNum = $('#ldNum');
  const ldArc = $('#ldArc');
  const ldText = $('#ldText');
  let loaderDone = false;

  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (ldNum) ldNum.textContent = '100';
    if (ldArc) ldArc.style.strokeDashoffset = '0';
    if (ldText) ldText.textContent = 'La paz es el camino, el respeto es la base';
    if (loader) loader.classList.add('is-out');
    root.classList.remove('is-loading');
    setTimeout(() => root.classList.add('is-ready'), 450);
    setTimeout(() => {
      const wa = $('#waFloat');
      if (wa) {
        wa.classList.add('is-in');
        setTimeout(() => wa.classList.add('is-open'), 4000);
        setTimeout(() => wa.classList.remove('is-open'), 8500);
      }
    }, 900);
    setTimeout(() => { if (loader && loader.parentNode) loader.parentNode.removeChild(loader); }, 2400);
  }

  if (loader) {
    root.classList.add('is-loading');
    const dur = RM ? 400 : 1300;
    const t0 = performance.now();
    (function tick(now) {
      if (loaderDone) return;
      const p = clamp((now - t0) / dur);
      if (ldNum) ldNum.textContent = String(Math.round(p * 100));
      if (ldArc) ldArc.style.strokeDashoffset = String(100 - p * 100);
      if (ldText && p >= .7) ldText.textContent = 'La paz es el camino, el respeto es la base';
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    setTimeout(finishLoader, RM ? 600 : 1450);
  } else {
    root.classList.add('is-ready');
  }

  /* ---------------- Menú móvil ---------------- */
  const burger = $('#burger');
  const menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    }
    if (menu) menu.setAttribute('aria-hidden', String(!open));
  }
  if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  if (menu) $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width:900px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ---------------- Revelados genéricos ---------------- */
  const revealEls = $$('[data-reveal]');

  function countUp(el) {
    const target = parseInt(el.dataset.count, 10);
    const out = $('.num', el);
    if (!out || isNaN(target)) return;
    if (RM) { out.textContent = target.toLocaleString('es-MX'); return; }
    const t0 = performance.now();
    const d = 1600;
    (function step(now) {
      const p = ease(clamp((now - t0) / d));
      out.textContent = Math.round(target * p).toLocaleString('es-MX');
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  function show(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    if (el.dataset.count) countUp(el);
    setTimeout(() => { el.style.transitionDelay = ''; }, 1400);
  }

  let io = null;
  revealEls.forEach((el) => { if (el.dataset.delay) el.style.transitionDelay = el.dataset.delay + 'ms'; });
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  // Respaldo por geometría: revela lo que ya está dentro de la ventana.
  function revealInView(all) {
    revealEls.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (all || (r.top < vh * 0.96 && r.bottom > 0)) show(el);
    });
  }
  setTimeout(() => revealInView(!io), 2000);
  setTimeout(() => revealInView(!io), 4000);
  setTimeout(() => revealInView(false), 7000);

  /* ---------------- Manifiesto: «lee conmigo» ---------------- */
  const mf = $('#nosotros');
  const mfText = $('#mfText');
  const mfEnd = $('#mfEnd');
  const mfWords = [];
  if (mfText) {
    (function split(node, inMark) {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
            const s = document.createElement('span');
            s.className = 'mw';
            s.textContent = tok;
            s._mark = !!inMark;
            s._o = -1;
            frag.appendChild(s);
            mfWords.push(s);
          });
          ch.parentNode.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) {
          split(ch, inMark || ch.tagName === 'MARK');
        }
      });
    })(mfText, false);
  }
  function updateManifesto() {
    if (!mf || !mfWords.length) return;
    const n = mfWords.length;
    let p;
    if (RM) p = 1;
    else {
      const r = mf.getBoundingClientRect();
      p = clamp(-r.top / Math.max(1, r.height - vh));
    }
    mf.style.setProperty('--mp', p.toFixed(3));
    const q = clamp(p / 0.82);
    for (let i = 0; i < n; i++) {
      const w = mfWords[i];
      const wp = RM ? 1 : clamp((q * (n + 5) - i) / 5);
      const o = Math.round((0.16 + 0.84 * wp) * 100) / 100;
      if (o !== w._o) {
        w._o = o;
        w.style.opacity = o;
        if (w._mark) w.classList.toggle('lit-mark', wp > 0.7);
      }
    }
    if (mfEnd) mfEnd.classList.toggle('is-on', RM || p > 0.92);
  }

  /* ---------------- Programas ---------------- */
  const prog = $('#programas');
  const pin = $('#progPin');
  const track = $('#progTrack');
  const panels = $$('.panel');
  const progNum = $('#progNum');
  const progBar = $('#progBar');
  let pinned = false;
  let maxX = 0;

  // Árbol: hojas
  (function buildLeaves() {
    const g = $('#leaves');
    if (!g) return;
    const pts = [[88, 168], [216, 150], [120, 98], [186, 94], [152, 70], [100, 150], [78, 178], [104, 178], [200, 162], [228, 160], [206, 138], [112, 114], [132, 90], [176, 110], [196, 86], [160, 62], [144, 84], [172, 80]];
    const cols = ['#139A47', '#7BC67E', '#0A6B31', '#139A47', '#7BC67E', '#F5B400'];
    const NS = 'http://www.w3.org/2000/svg';
    pts.forEach((pt, i) => {
      const e = document.createElementNS(NS, 'ellipse');
      e.setAttribute('cx', pt[0]);
      e.setAttribute('cy', pt[1]);
      e.setAttribute('rx', 12);
      e.setAttribute('ry', 7);
      e.setAttribute('transform', 'rotate(' + (-50 + ((i * 37) % 100)) + ' ' + pt[0] + ' ' + pt[1] + ')');
      e.setAttribute('fill', cols[(i * 5) % cols.length]);
      e.setAttribute('class', 'leaf' + (i % 6 === 0 ? ' fall' : ''));
      e.style.setProperty('--k', i);
      e.style.setProperty('--fd', (i / 6) % 3);
      g.appendChild(e);
    });
  })();

  // Monedas
  (function buildCoins() {
    const c = $('#coins');
    if (!c) return;
    const xs = [8, 18, 28, 40, 52, 62, 72, 82, 14, 46, 66, 34];
    const ss = [30, 24, 38, 28, 44, 26, 34, 22, 40, 30, 26, 36];
    xs.forEach((x, i) => {
      const s = document.createElement('i');
      s.className = 'coin';
      s.style.setProperty('--x', x);
      s.style.setProperty('--s', ss[i]);
      s.style.setProperty('--k', i);
      c.appendChild(s);
    });
  })();

  function measureProg() {
    if (!prog || !pin || !track) return;
    const want = vw >= 900 && !RM;
    if (want) {
      prog.classList.add('is-pin');
      maxX = Math.max(0, track.offsetWidth - vw);
      pin.style.setProperty('--pin-h', (maxX + vh) + 'px');
      pinned = true;
    } else {
      prog.classList.remove('is-pin');
      pin.style.removeProperty('--pin-h');
      track.style.removeProperty('--tx');
      pinned = false;
      panels.forEach((p) => { p.style.removeProperty('--sc'); p.style.removeProperty('--op'); });
    }
  }

  let progIdx = -1;
  function updatePrograms() {
    if (!prog || !panels.length) return;
    if (pinned) {
      const r = pin.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      track.style.setProperty('--tx', (-p * maxX).toFixed(1) + 'px');
      let best = 0, bd = 1e9;
      panels.forEach((pn, i) => {
        const b = pn.getBoundingClientRect();
        const c = b.left + b.width / 2;
        const d = Math.abs(c - vw / 2);
        if (d < bd) { bd = d; best = i; }
        pn.style.setProperty('--sc', (1 - clamp(d / (vw * 0.6)) * 0.06).toFixed(3));
        pn.style.setProperty('--op', (1 - clamp(d / (vw * 0.7)) * 0.4).toFixed(3));
        const arch = $('.arch img', pn);
        if (arch) arch.style.setProperty('--px', ((c - vw / 2) / vw * -34).toFixed(1) + 'px');
      });
      panels[best].classList.add('is-active');
      if (best !== progIdx) {
        progIdx = best;
        if (progNum) progNum.textContent = '0' + (best + 1);
      }
      if (progBar && progBar.parentNode) progBar.parentNode.style.setProperty('--pp', (0.12 + 0.88 * p).toFixed(3));
    } else {
      panels.forEach((pn, i) => {
        const b = pn.getBoundingClientRect();
        if (b.top < vh * 0.78 && b.bottom > 0) pn.classList.add('is-active');
        const arch = $('.arch img', pn);
        if (arch) arch.style.setProperty('--py', (((b.top + b.height / 2) - vh / 2) / vh * -26).toFixed(1) + 'px');
        if (vw < 900 && !RM) {
          const next = panels[i + 1];
          if (next) {
            const nb = next.getBoundingClientRect();
            const q = clamp(1 - (nb.top - b.top) / Math.max(1, b.height));
            pn.style.setProperty('--sc', (1 - 0.05 * q).toFixed(3));
            pn.style.setProperty('--op', (1 - 0.35 * q).toFixed(3));
          }
        }
      });
    }
  }

  /* ---------------- Tipografía cinética ---------------- */
  const kin = $('#kinetic');
  const kinRows = [];
  let kinVis = true;
  if (kin) {
    $$('.kin-row', kin).forEach((row) => {
      const t = $('.kin-track', row);
      const set = $('.kin-set', row);
      if (!t || !set) return;
      t.appendChild(set.cloneNode(true));
      kinRows.push({ t, set, dir: parseInt(row.dataset.dir, 10) || -1, pos: Math.random() * 400, w: set.offsetWidth });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { kinVis = en[0].isIntersecting; }, { rootMargin: '200px 0px' }).observe(kin);
    }
  }
  function measureKin() { kinRows.forEach((r) => { r.w = r.set.offsetWidth || r.w; }); }
  let lastY = window.scrollY;
  let kinV = 0;
  let kinLast = performance.now();
  function kinLoop(now) {
    const dt = Math.min(64, now - kinLast);
    kinLast = now;
    const y = window.scrollY;
    const dv = Math.abs(y - lastY) / Math.max(1, dt);
    lastY = y;
    kinV += (dv - kinV) * 0.08;
    if (kinVis && !RM) {
      const speed = 0.06 + Math.min(kinV, 6) * 0.35;
      kinRows.forEach((r) => {
        if (!r.w) return;
        r.pos = (r.pos + speed * dt) % r.w;
        const x = r.dir === -1 ? -r.pos : r.pos - r.w;
        r.t.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      });
    }
    requestAnimationFrame(kinLoop);
  }
  if (kinRows.length && !RM) requestAnimationFrame(kinLoop);

  /* ---------------- Sembramos Futuro: la imagen se abre ---------------- */
  const sb = $('#sembramos');
  const sbStage = $('#sbStage');
  const sbCopy = $('#sbCopy');
  function updateSembr() {
    if (!sb || !sbStage || RM) return;
    const r = sb.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh));
    const mobile = vw < 900;
    const e = ease(clamp(p / 0.6));
    const iy0 = mobile ? 22 : 18, ix0 = mobile ? 8 : 22, r0 = mobile ? 36 : 48;
    const iy1 = mobile ? 0 : 2, ix1 = mobile ? 0 : 3, r1 = mobile ? 0 : 28;
    sbStage.style.setProperty('--iy', (iy0 + (iy1 - iy0) * e).toFixed(2) + '%');
    sbStage.style.setProperty('--ix', (ix0 + (ix1 - ix0) * e).toFixed(2) + '%');
    sbStage.style.setProperty('--r', (r0 + (r1 - r0) * e).toFixed(1) + 'px');
    sbStage.style.setProperty('--s', (1.25 - 0.25 * e).toFixed(3));
    const c = ease(clamp((p - 0.55) / 0.37));
    sbStage.style.setProperty('--vo', c.toFixed(3));
    sbStage.style.setProperty('--co', c.toFixed(3));
    sbStage.style.setProperty('--lo', (1 - clamp(p / 0.35)).toFixed(3));
    if (sbCopy) sbCopy.classList.toggle('is-on', c > 0.05);
  }

  /* ---------------- Mapa y sedes ---------------- */
  const tabs = $$('[role="tab"]');
  const sedePanels = $$('.sede');
  const nodes = $$('.node');
  const lines = $$('.ln');
  function selectSede(id, focusTab) {
    tabs.forEach((t) => {
      const on = t.dataset.sede === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focusTab) t.focus();
    });
    sedePanels.forEach((p) => {
      const on = p.id === 'sede-' + id;
      p.hidden = !on;
      p.classList.toggle('is-on', on);
    });
    nodes.forEach((n) => n.classList.toggle('is-on', n.dataset.sede === id));
    lines.forEach((l) => l.classList.toggle('is-on', l.classList.contains('l-' + id)));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectSede(t.dataset.sede));
    t.addEventListener('keydown', (e) => {
      let k = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') k = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') k = (i - 1 + tabs.length) % tabs.length;
      if (k !== null) { e.preventDefault(); selectSede(tabs[k].dataset.sede, true); }
    });
  });
  nodes.forEach((n) => {
    n.addEventListener('click', () => selectSede(n.dataset.sede));
    n.addEventListener('focus', () => selectSede(n.dataset.sede));
    if (FINE) n.addEventListener('pointerenter', () => selectSede(n.dataset.sede));
    n.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectSede(n.dataset.sede); }
    });
  });
  if (tabs.length) selectSede('sc');

  /* ---------------- Hilo de «Cómo sumarte» ---------------- */
  const steps = $('#steps');
  function updateSteps() {
    if (!steps) return;
    const r = steps.getBoundingClientRect();
    const p = clamp((vh * 0.82 - r.top) / Math.max(1, r.height * 0.95));
    steps.style.setProperty('--tp', (1 - p).toFixed(3));
  }

  /* ---------------- Final: cintas que se cruzan ---------------- */
  const fin = $('#caminemos');
  function updateFinal() {
    if (!fin) return;
    const r = fin.getBoundingClientRect();
    const p = RM ? 1 : ease(clamp((vh - r.top) / (vh * 1.05)));
    fin.style.setProperty('--fp', p.toFixed(3));
  }

  /* ---------------- Pie ---------------- */
  const footer = $('.footer');
  const footGiant = $('#footGiant');
  function updateFooter() {
    if (!footer || !footGiant || RM) return;
    const r = footer.getBoundingClientRect();
    const p = clamp((vh - r.top) / Math.max(1, r.height));
    footGiant.style.setProperty('--fy', ((1 - p) * 70).toFixed(1) + 'px');
  }

  /* ---------------- Spy de secciones ---------------- */
  const railLinks = $$('#rail a');
  const railTargets = railLinks.map((a) => $(a.getAttribute('href')));
  function updateSpy() {
    let idx = 0;
    railTargets.forEach((t, i) => {
      if (t && t.getBoundingClientRect().top <= vh * 0.4) idx = i;
    });
    railLinks.forEach((a, i) => a.classList.toggle('is-on', i === idx));
  }

  /* ---------------- Encabezado, progreso, flotantes ---------------- */
  const header = $('#header');
  const progress = $('#progress');
  const toTop = $('#toTop');
  const ttFg = $('#ttFg');
  const waFloat = $('#waFloat');
  let prevY = window.scrollY;

  function updateChrome() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const p = clamp(y / max);
    if (progress) progress.style.setProperty('--p', p.toFixed(4));
    if (header && !root.classList.contains('menu-open')) {
      const dy = y - prevY;
      if (y < 90 || dy < -6) header.classList.remove('is-hidden');
      else if (dy > 6 && y > 220) header.classList.add('is-hidden');
    }
    if (waFloat) waFloat.style.setProperty('--wy', (y > prevY + 2 && y > 200) ? '8px' : '0px');
    prevY = y;
    if (toTop) {
      toTop.classList.toggle('is-on', y > 900);
      toTop.style.setProperty('--tt', p.toFixed(3));
    }
  }
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));

  /* ---------------- Bucle único de scroll ---------------- */
  function frame() {
    updateChrome();
    updateManifesto();
    updatePrograms();
    updateSembr();
    updateSteps();
    updateFinal();
    updateFooter();
    updateSpy();
    revealInView(false);
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; frame(); });
  }
  function onResize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    measureProg();
    measureKin();
    sizeCanvas();
    onScroll();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('load', () => { measureProg(); measureKin(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureProg(); measureKin(); onScroll(); });

  /* ---------------- Hero: partículas (hojas y semillas) ---------------- */
  const cv = $('#semillas');
  const hero = $('#inicio');
  const ctx = cv ? cv.getContext('2d') : null;
  let parts = [];
  let cw = 0, ch = 0, dpr = 1;
  let heroVis = true;
  const ptr = { x: -999, y: -999 };
  const PCOLS = [['#139A47', .5], ['#7BC67E', .2], ['#F5B400', .2], ['#D9242B', .07], ['#8F9296', .03]];

  function pickColor() {
    let r = Math.random(), acc = 0;
    for (let i = 0; i < PCOLS.length; i++) { acc += PCOLS[i][1]; if (r <= acc) return PCOLS[i][0]; }
    return PCOLS[0][0];
  }
  function mkPart(randomY) {
    return {
      bx: Math.random() * cw,
      y: randomY ? Math.random() * ch : ch + 20,
      s: 6 + Math.random() * 12,
      vy: 8 + Math.random() * 14,
      col: pickColor(),
      al: 0.35 + Math.random() * 0.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.9,
      ph: Math.random() * 6.28,
      amp: 10 + Math.random() * 26,
      px: 0, py: 0
    };
  }
  function sizeCanvas() {
    if (!cv || !ctx || !hero) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = hero.getBoundingClientRect();
    cw = r.width; ch = r.height;
    cv.width = Math.round(cw * dpr);
    cv.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = cw < 700 ? 28 : 56;
    if (parts.length !== n) { parts = []; for (let i = 0; i < n; i++) parts.push(mkPart(true)); }
    if (RM) drawParts(0, 0);
  }
  function drawLeaf(p, t) {
    const x = p.bx + Math.sin(t * 0.0007 + p.ph) * p.amp + p.px;
    const y = p.y + p.py;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.al;
    ctx.fillStyle = p.col;
    const s = p.s;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s);
    ctx.fill();
    ctx.globalAlpha = p.al * 0.5;
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.8);
    ctx.lineTo(0, s * 0.8);
    ctx.stroke();
    ctx.restore();
    return x;
  }
  function drawParts(t, dt) {
    ctx.clearRect(0, 0, cw, ch);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (dt) {
        p.y -= p.vy * dt / 1000;
        p.rot += p.vr * dt / 1000;
        const x = p.bx + Math.sin(t * 0.0007 + p.ph) * p.amp + p.px;
        const dx = x - ptr.x, dy = (p.y + p.py) - ptr.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120 && d > 0.1) {
          const f = (1 - d / 120) * 3.2;
          p.px += dx / d * f;
          p.py += dy / d * f;
        }
        p.px *= 0.94; p.py *= 0.94;
        if (p.y < -30) { const n = mkPart(false); n.y = ch + 20; parts[i] = n; continue; }
      }
      drawLeaf(p, t);
    }
  }
  let pLast = performance.now();
  function partLoop(now) {
    const dt = Math.min(50, now - pLast);
    pLast = now;
    if (heroVis && !document.hidden && ctx) drawParts(now, dt);
    requestAnimationFrame(partLoop);
  }
  if (cv && ctx) {
    sizeCanvas();
    if (!RM) requestAnimationFrame(partLoop);
  }
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver((en) => {
      heroVis = en[0].isIntersecting;
      hero.classList.toggle('is-off', !heroVis);
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => { pLast = performance.now(); });

  /* ---------------- Punteros: tilt, magnet, spotlight ---------------- */
  if (FINE && !RM) {
    // Hero: tilt 3D del emblema
    const stage = $('#artStage');
    let tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / vw - 0.5) * 18;
      ty = -(e.clientY / vh - 0.5) * 18;
      if (hero) {
        const r = hero.getBoundingClientRect();
        ptr.x = e.clientX - r.left;
        ptr.y = e.clientY - r.top;
      }
    }, { passive: true });
    (function tilt() {
      if (stage && heroVis) {
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        stage.style.setProperty('--ry', cx.toFixed(2) + 'deg');
        stage.style.setProperty('--rx', cy.toFixed(2) + 'deg');
      }
      requestAnimationFrame(tilt);
    })();

    // Tarjetas de «Cómo sumarte»
    $$('.tiltcard').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });

    // Tarjeta 3D de redes con brillo
    const c3 = $('#card3d');
    if (c3) {
      const inner = $('.c3-inner', c3);
      c3.addEventListener('pointermove', (e) => {
        const r = c3.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        inner.style.setProperty('--ry', ((x - 0.5) * 16).toFixed(2) + 'deg');
        inner.style.setProperty('--rx', (-(y - 0.5) * 12).toFixed(2) + 'deg');
        inner.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        inner.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      c3.addEventListener('pointerleave', () => {
        inner.style.setProperty('--ry', '0deg'); inner.style.setProperty('--rx', '0deg');
      });
    }

    // Botones magnéticos
    $$('.magnet').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.28;
        b.style.translate = clamp(x, -9, 9).toFixed(1) + 'px ' + clamp(y, -7, 7).toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });

    // Spotlight del formulario
    const cc = $('#conCard');
    if (cc) {
      cc.addEventListener('pointermove', (e) => {
        const r = cc.getBoundingClientRect();
        cc.style.setProperty('--sx', (e.clientX - r.left).toFixed(0) + 'px');
        cc.style.setProperty('--sy', (e.clientY - r.top).toFixed(0) + 'px');
      });
    }
  }

  // Onda al clic
  $$('.ripple').forEach((b) => {
    b.addEventListener('click', (e) => {
      const r = b.getBoundingClientRect();
      const s = document.createElement('span');
      const size = Math.max(r.width, r.height);
      s.className = 'rp';
      s.style.width = s.style.height = size + 'px';
      s.style.left = (e.clientX - r.left - size / 2) + 'px';
      s.style.top = (e.clientY - r.top - size / 2) + 'px';
      b.appendChild(s);
      setTimeout(() => s.remove(), 800);
    });
  });

  /* ---------------- Preguntas frecuentes ---------------- */
  const accItems = $$('.acc-item');
  accItems.forEach((item) => {
    const btn = $('.acc-btn', item);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  if (accItems[0]) {
    accItems[0].classList.add('is-open');
    const b0 = $('.acc-btn', accItems[0]);
    if (b0) b0.setAttribute('aria-expanded', 'true');
  }

  /* ---------------- Proyectos: ver todos / ver menos ---------------- */
  const proyList = $('#proyList');
  const proyMore = $('#proyMore');
  if (proyList && proyMore) {
    const proyLbl = $('span', proyMore);
    const proyTotal = proyList.children.length;
    proyMore.addEventListener('click', () => {
      const open = !proyList.classList.contains('is-open');
      proyList.classList.toggle('is-open', open);
      proyMore.setAttribute('aria-expanded', String(open));
      if (proyLbl) proyLbl.textContent = open ? 'Ver menos proyectos' : 'Ver los ' + proyTotal + ' proyectos';
      if (!open) {
        const sec = $('#proyectos');
        if (sec) sec.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' });
      }
    });
  }

  /* ---------------- Galería: ver todas + visor de fotos ---------------- */
  const galGrid = $('#galGrid');
  const galMore = $('#galMore');
  if (galGrid && galMore) {
    const galLbl = $('span', galMore);
    const galTotal = galGrid.children.length;
    galMore.addEventListener('click', () => {
      const open = !galGrid.classList.contains('is-open');
      galGrid.classList.toggle('is-open', open);
      galMore.setAttribute('aria-expanded', String(open));
      if (galLbl) galLbl.textContent = open ? 'Ver menos fotos' : 'Ver las ' + galTotal + ' fotos';
      if (!open) { const sec = $('#galeria'); if (sec) sec.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); }
    });
  }
  const lb = $('#lb');
  const galItems = $$('.gal-it');
  if (lb && galItems.length && typeof lb.showModal === 'function') {
    const lbFig = $('.lb-fig', lb);
    const lbCap = $('#lbCap');
    const lbCount = $('#lbCount');
    const lbImg = new Image();
    lbImg.className = 'lb-img';
    lbImg.decoding = 'async';
    lbFig.prepend(lbImg);
    lbImg.addEventListener('load', () => lbImg.classList.add('is-in'));
    let lbIdx = 0;
    let lbOpener = null;
    const lbSrc = (i) => galItems[(i + galItems.length) % galItems.length].getAttribute('href');
    const lbShow = (i) => {
      lbIdx = (i + galItems.length) % galItems.length;
      const a = galItems[lbIdx];
      const thumb = $('img', a);
      const src = a.getAttribute('href');
      if (lbImg.getAttribute('src') !== src) { lbImg.classList.remove('is-in'); lbImg.src = src; }
      else if (lbImg.complete) lbImg.classList.add('is-in');
      lbImg.alt = thumb ? thumb.alt : '';
      lbCap.textContent = a.dataset.cap || lbImg.alt;
      lbCount.textContent = (lbIdx + 1) + ' / ' + galItems.length;
      [lbIdx + 1, lbIdx - 1].forEach((j) => { const pre = new Image(); pre.src = lbSrc(j); });
    };
    galItems.forEach((a, i) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      lbOpener = a;
      lbShow(i);
      root.classList.add('lb-open');
      lb.showModal();
    }));
    lb.addEventListener('close', () => {
      root.classList.remove('lb-open');
      if (lbOpener) lbOpener.focus({ preventScroll: true });
    });
    lb.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lb]');
      if (b) {
        if (b.dataset.lb === 'close') lb.close();
        else lbShow(lbIdx + (b.dataset.lb === 'next' ? 1 : -1));
      } else if (e.target === lb || e.target === lbFig) lb.close();
    });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); lbShow(lbIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); lbShow(lbIdx - 1); }
    });
    let lbX = null;
    lb.addEventListener('touchstart', (e) => { lbX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (lbX === null) return;
      const dx = e.changedTouches[0].clientX - lbX;
      lbX = null;
      if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------------- Formulario → WhatsApp ---------------- */
  const form = $('#form');
  if (form) {
    const nombre = $('#f-nombre');
    const err = $('#e-nombre');
    const status = $('#formStatus');
    nombre.addEventListener('input', () => { err.textContent = ''; nombre.classList.remove('invalid'); nombre.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = nombre.value.trim();
      if (!n) {
        err.textContent = 'Cuéntanos tu nombre para poder saludarte.';
        nombre.classList.add('invalid');
        nombre.setAttribute('aria-invalid', 'true');
        nombre.focus();
        return;
      }
      if (!waOk) { status.textContent = 'Por ahora escríbenos por correo o llámanos: te leemos con gusto.'; return; }
      const tipo = $('#f-tipo').value;
      const msg = $('#f-msg').value.trim();
      const texto = ('Hola FRADESO, soy ' + n + '. Me gustaría: ' + tipo + '. ' + msg).trim();
      window.open(waUrl(texto), '_blank', 'noopener');
      status.textContent = 'Abriendo tu conversación de WhatsApp…';
    });
  }

  /* ---------------- Arranque ---------------- */
  measureProg();
  measureKin();
  frame();
  setTimeout(() => { measureProg(); measureKin(); frame(); }, 800);
  setTimeout(() => { measureProg(); measureKin(); frame(); }, 2600);
})();
