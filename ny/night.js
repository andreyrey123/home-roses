// Новогодняя развилка «Розница / Опт». Собирается из mocks/ny (build.py), показывается с 15 декабря по 14 января
(async () => {
  const Q = new URLSearchParams(location.search), R = matchMedia('(prefers-reduced-motion:reduce)').matches || Q.has('still'), FF = +Q.get('ff') || 0;
  const $ = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; (p || st).appendChild(e); return e; }, st = document.getElementById('st'), D = 'ny/', root = document.getElementById('gate'), html = document.documentElement;
  let set, M, L, el = {}, k, flakes = [], t0 = 0, last = 0, raf = 0, lit = false, gen = 0;
  const at = new Image(); at.src = D + 'flakes.webp';
  const smk = new Image(); smk.src = D + 'smoke.webp';
  // роза из дыма над трубой (smoke.js); за первые секунды поднимается из трубы и складывается в цветок
  const SB = NY.logo.smoke, LB = NY.logo.box, hs = document.getElementById('hs'), draw = new Map();
  function smoke(c, px, t) {
    if (!smk.naturalWidth) return; if (!draw.has(c)) draw.set(c, window.Smoke && Smoke(c, smk) || (() => {}));
    draw.get(c)(SB[2] * px, SB[3] * px, t + 20, R ? 1 : Math.min(1, Math.max(0, (t - .6) / 6.5)));
  }
  function smokeAll(t) { if (L.wide) smoke(el.sm, k, t); else smoke(hs, L.lp, t); }
  // снег копится: три стадии плавно проявляются одна поверх другой, примерно за минуту с небольшим, и дальше не растёт
  const PILE = [[4, 22], [22, 46], [46, 78]], hl = [...root.querySelectorAll('.lg .lgs')];
  function pile(t) {
    // картинки стадий грузим, когда сцена уже показана
    if (t > 1.5 || R) for (const e of [...el.st.flat(), ...hl]) if (e.dataset.src) { e.src = e.dataset.src; delete e.dataset.src; }
    PILE.forEach(([a, b], i) => { const o = R ? 1 : Math.min(1, Math.max(0, (t - a) / (b - a))), v = o.toFixed(3); for (const e of [...(el.st[i] || []), hl[i]]) if (e && e.naturalWidth && e.dataset.o != v) { e.dataset.o = v; e.style.opacity = v; } }); }
  const rnd = (a, b) => a + Math.random() * (b - a);

  function layout() {
    const W = innerWidth, H = innerHeight, wide = W > H * .8, low = H < 480;
    const B = wide ? H * .13 : H < 600 ? 112 : 128, head_ = low ? 8 : wide ? 52 : H < 700 ? 98 : 124, TOP = 39.7, BALL = 25.6, ROSE = 24.9;
    let need = TOP - BALL + ROSE + .6;
    // телефон: в кадре 35,4 см, слева снеговик в полный рост, бокалы правее середины
    const head = low || wide ? head_ : Math.max(84, Math.min(head_, H - B - 7 - need * W / 46));
    k = low ? (H - B - 12) / (ROSE + 7) : (H - head - B - 6) / need;
    k = wide ? Math.max(low ? k : Math.min(k, W / 64), W / 92) : Math.min(k, W / 35.4);
    const x0 = W / 2 + (wide ? 0 : 5.8 * k);
    const free = Math.max(0, H - head - B - 6 - need * k), foot = H - B - (wide ? 0 : free * .3);
    const y = z => foot - (z + .6) * k, roseY = y(ROSE), gap = 6 + Math.min(free * .7, k * 1.6);
    const ballY = roseY - gap - (wide ? (low ? 4 : 5.2) * k : 0), ty = z => ballY + (BALL - z) * k;
    root.classList.toggle('low', low); root.classList.toggle('tab', !wide && W >= 600);
    const tab = !wide && W >= 600, lh = tab ? Math.min(170, W * .2) : head - (H < 700 ? 16 : 12) + Math.min(46, free * .32), lp = lh / LB[3]; root.style.setProperty('--lh', lh + 'px'); root.classList.toggle('wide', wide); root.style.setProperty('--gx', 5.75 * k + 'px'); root.style.setProperty('--fs', Math.min(76, Math.max(26, (wide ? 2.95 : 3.2) * k)) + 'px');
    root.style.setProperty('--ly', foot + (H - foot) * (wide ? .5 : .46) + 'px');
    root.style.setProperty('--x0', x0 + 'px');
    return { W, H, k, lp, x0, y, ty, foot, wide, set: wide ? 'w' : 'm' };
  }
  const box = (e, b, fy) => { const s = e.style; s.left = L.x0 + b[0] * k + 'px'; s.top = fy(b[1]) + 'px'; s.width = b[2] * k + 'px'; s.height = b[3] * k + 'px'; };

  async function build() {
    const g = ++gen; set = L.set; M = NY[set]; const u = n => `${D}${set}-${n}.webp`, box_ = document.createDocumentFragment(), old = [...st.children], e = {};
    const img = (n, c) => { const i = document.createElement('img'); i.alt = ''; i.className = c || ''; i.src = u(n); box_.appendChild(i); return i; };
    e.base = img('base', 'base'); e.st = [1, 2, 3].map(n => M.st.map((b, i) => { const o = document.createElement('img'); o.alt = ''; o.className = 'pile'; o.dataset.src = u(`st${n}${i}`); box_.appendChild(o); return o; })); e.sm = document.createElement('canvas'); if (set == 'w') box_.appendChild(e.sm); e.fade = document.createElement('i'); box_.appendChild(e.fade); e.sb = document.createElement('canvas'); box_.appendChild(e.sb);
    e.off = img('off'); e.pat = M.bulbs.map(() => { const d = document.createElement('canvas'); d.className = 'pt'; box_.appendChild(d); return d; }); e.on = img('on', 'on');
    e.balls = M.balls.map((b, i) => { const d = document.createElement('div'); d.className = 'ball'; box_.appendChild(d); for (const n of ['off', 'on']) { const m = document.createElement('img'); m.alt = ''; m.src = u(`b${i}${n}`); m.className = n == 'on' ? 'on' : ''; d.appendChild(m); } return d; });
    e.foff = img('foff'); e.fon = img('fon', 'on');
    e.glow = M.bulbs.map((b, i) => { const d = document.createElement('i'); d.className = 'gl'; d.style.setProperty('--d', rnd(3.2, 6.5) + 's'); d.style.setProperty('--o', -rnd(0, 6) + 's'); box_.appendChild(d); return d; });
    e.sf = document.createElement('canvas'); box_.appendChild(e.sf);
    const imgs = [...box_.querySelectorAll('img:not(.pile)')], msk = new Image(); msk.src = u('mask');
    const ok = async i => { for (let n = 0; n < 4; n++) { try { await i.decode(); return; } catch (x) { await new Promise(r => setTimeout(r, 250 * (n + 1))); i.src = i.src.split('?')[0] + '?r=' + n; } } i.style.visibility = 'hidden'; };
    await Promise.all([...imgs, msk, at, smk].map(ok));
    if (g != gen) return; old.forEach(o => o.remove()); st.appendChild(box_); el = e; root.style.background = M.bg;
    e.msk = msk; bake(e);
    place(); seed(); if (lit || R) allOn(true); st.classList.add('on');
  }
  // пятна света вокруг лампочек готовим один раз, чтобы не держать маски в кадре
  function bake(e) {
    const r = 2.6, q = e.on.naturalWidth / M.br[2];
    M.bulbs.forEach((b, i) => { const c = e.pat[i], n = c.width = c.height = Math.round(2 * r * q), g = c.getContext('2d'); g.drawImage(e.on, (M.br[0] - b[0] + r) * q, (b[1] + r - M.br[1]) * q); const a = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); a.addColorStop(.25, '#000'); a.addColorStop(1, 'transparent'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = a; g.fillRect(0, 0, n, n); });
  }
  function place() {
    const b = M.bb, sb = SB; el.st.forEach(q => q.forEach((e, i) => box(e, M.st[i], L.y))); box(el.sm, sb, L.y);
    const pc = (v, t) => v / t * 100 + '%', h = hs.style; h.left = pc(sb[0] - LB[0], LB[2]); h.top = pc(LB[1] - sb[1], LB[3]); h.width = pc(sb[2], LB[2]); h.height = pc(sb[3], LB[3]);
     box(el.base, b, L.y); box(el.fade, [b[0], b[1] + .1, b[2], 4.2], L.y); el.fade.style.background = `linear-gradient(${M.bg},transparent)`; box(el.off, M.br, L.ty); box(el.on, M.br, L.ty); box(el.foff, M.fr, L.ty); box(el.fon, M.fr, L.ty);
    M.balls.forEach((q, i) => { box(el.balls[i], q.b, L.ty); el.balls[i].style.transformOrigin = `${(q.p[0] - q.b[0]) * k}px 0`; });
    M.bulbs.forEach((q, i) => { const r = 2.6, bx = [q[0] - r, q[1] + r, 2 * r, 2 * r]; box(el.pat[i], bx, L.ty); const G = 1.9; box(el.glow[i], [q[0] - G, q[1] + G, 2 * G, 2 * G], L.ty); });
    const dpr = Math.min(1.75, devicePixelRatio || 1);
    for (const c of [el.sb, el.sf]) { c.width = L.W * dpr; c.height = L.H * dpr; c.style.cssText += ';left:0;top:0;width:100%;height:100%'; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
  }
  // огоньки по одному, слева направо
  function allOn(now) { lit = true; el.glow.forEach(g => g.classList.add('on')); st.classList.add('lit'); if (now) st.classList.add('now'); setTimeout(() => el.pat.forEach(p => p.style.display = 'none'), now ? 0 : 1300); }
  function lights(t) {
    if (lit) return; const n = M.bulbs.length, step = Math.min(.17, 2.6 / n);
    for (let i = 0; i < n; i++) if (t > .7 + i * step && !el.pat[i].classList.contains('on')) { el.pat[i].classList.add('on'); el.glow[i].classList.add('on'); }
    if (t > .9 + n * step) allOn();
  }
  // снег. Виды: 0 пыль, 1 хлопья, 2 кристаллы с лучиками, 3 размытые ближние
  function mk(f, init) {
    const { W, H } = L, z = f.z, T = f.type;
    f.s = T == 0 ? rnd(1.6, 3.4) : T == 1 ? 6 + 9 * z + rnd(-1, 2) : T == 2 ? rnd(9, 15) : rnd(34, 78);
    f.v = T == 0 ? rnd(9, 15) : T == 1 ? 15 + 15 * z + rnd(-3, 3) : T == 2 ? rnd(17, 25) : rnd(30, 44);
    f.a = T == 0 ? rnd(.3, .65) : T == 1 ? .55 + .35 * z : T == 2 ? rnd(.75, .95) : rnd(.10, .22);
    f.x = rnd(-60, W + 60); f.land = T == 3 ? H + 50 : L.y(T ? 9.5 - 8 * z + rnd(-.7, .7) : rnd(4, 11)); f.y = init ? rnd(-30, f.land) : -40 - rnd(0, 30);
    f.c = Math.random() * 8 | 0; f.p = rnd(0, 6.28); f.tw = T == 2 ? rnd(.5, .95) : rnd(.7, 1.5); f.am = (T == 2 ? rnd(9, 20) : T == 1 ? rnd(4, 13) : T == 3 ? rnd(8, 18) : rnd(2, 6));
    f.spin = rnd(-.5, .5) * (T == 2 ? .9 : 1.3); f.rot = rnd(0, 6.28); f.orb = Math.random() < .3 ? rnd(.6, 1.1) : 0; f.ax = rnd(0, 3.14); f.vx = 0; f.warm = 0; return f;
  }
  function seed() {
    const S = L.W * L.H, m = Math.min(2.2, .55 + S / 7e5), n = [50, 36, 4, 4].map(q => Math.round(q * m)); flakes = [];
    n.forEach((q, type) => { for (let i = 0; i < q; i++) flakes.push(mk({ type, z: type == 0 ? 0 : type == 1 ? Math.random() : rnd(.5, 1) }, true)); });
    lampXY = M.bulbs.map(b => [L.x0 + b[0] * k, L.ty(b[1])]);
  }
  let lampXY = [];
  // порыв приходит слева волной раз в 11 секунд и затихает
  const gust = (t, x) => { const q = ((t - x / 420) % 11 + 11) % 11; return q < 5 ? Math.pow(Math.sin(q / 5 * Math.PI), 2) * (1 - q / 9) : 0; };
  function snow(t, dt) {
    const a = el.sb.getContext('2d'), b = el.sf.getContext('2d'); a.clearRect(0, 0, L.W, L.H); b.clearRect(0, 0, L.W, L.H);
    const base = 3.5 * Math.sin(t * .13) + 2 * Math.sin(t * .31 + 1), CELL = 112, R2 = Math.pow(3.4 * k, 2);
    for (const f of flakes) {
      const T = f.type, light = T == 0 ? 1.25 : T == 3 ? .8 : 1.1 - .35 * f.z, ph = t * f.tw + f.p, g = gust(t, f.x);
      // мягкие завихрения воздуха: соседние хлопья плывут похоже
      const ex = Math.sin(f.y * .011 + t * .23) * Math.cos(f.x * .006 - t * .17), ey = Math.sin(f.x * .009 + t * .19) * Math.cos(f.y * .008 + 2);
      f.vx += ((base + 9 * ex + 34 * g) * light - f.vx) * Math.min(1, dt * 1.4);
      const face = Math.cos(ph), drag = 1.16 - .32 * face * face; // плашмя падает медленнее, ребром быстрее
      f.x += f.vx * dt; f.y += (f.v * drag + 3.5 * ey - 5 * g * light) * dt; f.rot += (f.spin + g * .8 * Math.sign(f.spin)) * dt;
      if (f.y > f.land) mk(f); if (f.x < -70) f.x = L.W + 60; if (f.x > L.W + 70) f.x = -60;
      const x = f.x + f.am * (f.orb ? Math.cos(t * f.orb + f.p) : Math.sin(ph)), y = f.y + (f.orb ? f.am * .35 * Math.sin(t * f.orb + f.p) : 0);
      let al = f.a * Math.min(1, (f.land - f.y) / 24);
      if (T == 3) al *= Math.min(1, Math.max(0, (L.foot - y) / 70)) * Math.min(1, Math.max(0, (y - 50) / 70)); else if (y < 46) al *= .6;
      if (al <= .01) continue;
      let w = 0; if (T != 3) for (const q of lampXY) { const d = (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y); if (d < R2) w = Math.max(w, 1 - d / R2); }
      if (!lit) w = 0; f.warm += (w - f.warm) * Math.min(1, dt * 4);
      const glint = T == 2 ? Math.pow(Math.max(0, Math.sin(ph * 1.0 + 1.1)), 18) : 0; al = Math.min(1, al * (1 + .5 * f.warm + .6 * glint));
      const c = T == 3 ? b : a, s = f.s * (T == 2 ? 1.2 : 1.35), row = T == 0 ? 2 : T == 1 ? (f.z < .4 ? 2 : 1) : T == 2 ? 0 : 3, sq = T == 3 ? 1 : T == 2 ? .45 + .55 * Math.abs(face) : .62 + .38 * Math.abs(face);
      c.save(); c.translate(x, y); c.rotate(f.ax + .35 * Math.sin(ph * .5)); c.scale(1, sq); c.rotate(f.rot);
      if (f.warm < .97) { c.globalAlpha = al * (1 - f.warm); c.drawImage(at, f.c * CELL, row * CELL, CELL, CELL, -s / 2, -s / 2, s, s); }
      if (f.warm > .03) { c.globalAlpha = al * f.warm; c.drawImage(at, f.c * CELL, (row + 4) * CELL, CELL, CELL, -s / 2, -s / 2, s, s); }
      c.restore();
    }
    cut(a);
  }
  function cut(a) { a.globalCompositeOperation = 'destination-in'; a.drawImage(el.msk, L.x0 + M.bb[0] * k, L.y(M.bb[1]), M.bb[2] * k, M.bb[3] * k); a.globalCompositeOperation = 'source-over'; }
  function sway(t) { el.balls.forEach((b, i) => { const w = 1.55 - i * .17, d = 2.1 * Math.exp(-t / 5); b.style.transform = `rotate(${((.75 + d) * Math.sin(t * w + i * 1.3) + .22 * Math.sin(t * w * .43 + i)).toFixed(3)}deg)`; }); }
  function frame(n) {
    if (!html.classList.contains('gate-on')) { st.replaceChildren(); el = {}; return; } // развилку закрыли: сцена больше не нужна
    raf = requestAnimationFrame(frame); if (!el.sb) return; const dt = Math.min(.05, (n - last) / 1e3 || 0); last = n; t0 += dt; if (FF && t0 < FF) { while (t0 < FF) { t0 += .05; snow(t0, .05); } } lights(t0); sway(t0); snow(t0, dt); smokeAll(t0); pile(t0); window.__f = (window.__f || 0) + 1; }
  L = layout(); await build(); if (R) { snow(3, 0); smokeAll(3); pile(99); setTimeout(() => pile(99), 1500); } else raf = requestAnimationFrame(frame);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(async () => { if (!html.classList.contains('gate-on')) return; const w0 = L.W; L = layout(); if (L.set != set) await build(); else { place(); if (Math.abs(w0 - L.W) > 40) seed(); else lampXY = M.bulbs.map(b => [L.x0 + b[0] * k, L.ty(b[1])]); } if (R) { snow(3, 0); smokeAll(3); pile(3); } }, 60); });
})();
