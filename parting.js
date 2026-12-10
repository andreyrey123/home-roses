// Анимация с розами на развилке «Розница / Опт»: кольца роз расходятся из точки касания, закрывают экран, затем расступаются.
// «Опт» — всё происходит на главной. «Розница» — главная запоминает, где лежала каждая роза, а retail.html разводит их к краям.
(() => {
  const HEADS = ['garden-hearts', 'rdc-pr-hot-spot', 'garden-candy-x-pression', 'rdc-pr-born-beauty', 'garden-mayra-s-bridal-pink', 'garden-mandarin-x-pression',
    'rdc-pr-nina', 'garden-mayra-s-hot', 'garden-cotton-x-pression', 'rdc-pr-iguazu', 'garden-glow-girl', 'garden-melon-x-pression'].map(n => `flowers/ring/ecuador-${n}.webp`);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, sine = t => .5 - Math.cos(Math.PI * t) / 2;

  // каждая роза один раз рисуется вместе с тенью, анимация потом только копирует готовые картинки
  const sprite = src => {
    const im = new Image(); im.src = src;
    return im.decode().then(() => {
      const S = 320, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
      g.shadowColor = 'rgba(25,0,8,.55)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.drawImage(im, 24, 20, S - 48, S - 48); c.hrSrc = src; return c;
    });
  };
  const newCanvas = () => { const c = document.createElement('canvas'); c.className = 'hr-parting'; c.setAttribute('aria-hidden', 'true'); return c; };
  // run(ms, f): f получает долю от 0 до 1 на каждом кадре
  const run = (ms, f) => new Promise(ok => {
    let t0 = 0;
    const step = t => { t0 = t0 || t; const p = clamp((t - t0) / ms); f(p); if (p < 1) requestAnimationFrame(step); else ok(); };
    requestAnimationFrame(step);
  });

  // вторая половина: розы расступаются, в винной подложке открывается окно
  function part(canvas, pics, shot) {
    const {w, h, ox, oy, d} = shot, g = canvas.getContext('2d');
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    const R = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(p => Math.hypot(p[0] - ox, p[1] - oy)));
    // сначала уходят розы у точки касания, внешние чуть позже: проём раскрывается из середины
    const heads = shot.heads.map(([x, y, s, a, i]) => {
      const dx = x - ox, dy = y - oy, r = Math.hypot(dx, dy), ang = r > 1 ? Math.atan2(dy, dx) : Math.random() * 6.3;
      return {x, y, s, a, i, r, cos: Math.cos(ang), sin: Math.sin(ang), wait: Math.min(1, r / R) * .22 + Math.random() * .08, spin: (Math.random() - .5) * 2.2};
    });
    const draw = p => {
      g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
      g.fillStyle = '#3D0A17'; g.fillRect(0, 0, w, h);
      const hole = (R * 1.5 + 160) * sine(clamp(p / .85));
      if (hole > 1) {   // мягкое окно в подложке, через него проступает страница
        const grad = g.createRadialGradient(ox, oy, Math.max(0, hole - 260), ox, oy, hole);
        grad.addColorStop(0, '#000'); grad.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = grad; g.beginPath(); g.arc(ox, oy, hole, 0, 6.2832); g.fill();
        g.globalCompositeOperation = 'source-over';
      }
      for (const f of heads) {
        const l = sine(clamp((p - f.wait) / (1 - f.wait))), go = l * (R * .95 - f.r * .45 + f.s), sc = f.s * (1 + l * .45);
        const x = f.x + f.cos * go, y = f.y + f.sin * go;
        if (x < -sc || x > w + sc || y < -sc || y > h + sc) continue;
        const a = f.a + f.spin * l, k = sc / 2, c = Math.cos(a) * d, s = Math.sin(a) * d;
        g.setTransform(c, s, -s, c, x * d, y * d); g.drawImage(pics[f.i % pics.length], -k, -k, sc, sc);
      }
    };
    draw(0);
    return {start: () => run(2200, draw).then(() => canvas.remove())};
  }

  /* ---------- первая половина (главная) ---------- */
  let pics = null, loading = null, canvas = null, leaving = null, turn = 0;
  const load = () => loading || (loading = Promise.all(HEADS.map(s => sprite(s).catch(() => null))).then(list => (pics = list.filter(Boolean))));

  // кольца роз из точки (ox, oy); covered вызывается, когда экран закрыт
  function burst(ox, oy, covered) {
    const touch = matchMedia('(pointer:coarse)').matches;
    const w = innerWidth, h = innerHeight, d = touch ? 1 : Math.min(1.5, devicePixelRatio || 1);
    const c = canvas = newCanvas(), g = c.getContext('2d'), mine = ++turn;
    c.width = Math.round(w * d); c.height = Math.round(h * d); document.body.appendChild(c);
    const size = Math.max(touch ? 200 : 150, Math.min(260, w * .19)), step = size * (touch ? .75 : .62), R = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + size * .7;
    const heads = []; let n = Math.random() * 99 | 0;
    for (let k = 0; step * k <= R; k++) {
      const r = k * step, m = k ? Math.max(6, Math.round(2 * Math.PI * r / step * .9)) : 1;
      for (let i = 0; i < m; i++) heads.push({r, a: i / m * 6.2832 + k * .55 + (Math.random() - .5) * .25, rot: Math.random() * 6.3, turn: (Math.random() - .5) * 2.4,
        s: size * (.92 + Math.random() * .36), img: n++ % 12, jr: 1 + (Math.random() - .5) * .1});
    }
    const shot = {w, h, ox, oy, d, src: pics.map(p => p.hrSrc), heads: []};
    const eo = t => 1 - Math.pow(1 - t, 3), back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
    const draw = (q, drift) => {
      shot.heads.length = 0;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      g.fillStyle = '#3D0A17'; g.beginPath(); g.arc(ox, oy, R * clamp(q * 1.7 - .1), 0, 6.2832); g.fill();   // винная подложка идёт следом за кольцами роз
      for (const f of heads) {
        const l = clamp((q - f.r / R * .5) / .5); if (l <= 0) continue;
        const rr = f.r * f.jr * (.35 + .65 * eo(l)) * (1 + drift * .22), x = ox + Math.cos(f.a) * rr, y = oy + Math.sin(f.a) * rr, sc = f.s * back(l) * (1 + drift * .26);
        if (x < -sc || x > w + sc || y < -sc || y > h + sc) continue;
        const a = f.rot + f.turn * (1 - l) - f.turn * drift * .5, k = sc / 2, cos = Math.cos(a) * d, sin = Math.sin(a) * d;
        g.setTransform(cos, sin, -sin, cos, x * d, y * d); g.drawImage(pics[f.img % pics.length], -k, -k, sc, sc);
        shot.heads.push([Math.round(x), Math.round(y), Math.round(sc), +a.toFixed(3), f.img % pics.length]);
      }
    };
    run(950, p => { if (mine === turn) draw(p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), 0); })
      .then(() => { if (mine === turn) covered(c, shot, drift => draw(1, drift)); });
  }

  // начинает анимацию от нажатого элемента; false — анимации не будет, переход делается сразу
  const start = (el, e, covered) => {
    if (still) return false;
    const r = el.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    Promise.race([load(), new Promise(ok => setTimeout(ok, 900))]).then(() => {
      if (!pics || pics.length < 6) covered(null);
      else burst(x, y, covered);
    });
    return true;
  };

  window.hrRoses = {
    preload: () => { if (!still) load(); },
    // «Опт»: закрыть экран, показать то, что под развилкой, развести розы
    reveal(el, e, show) {
      return start(el, e, (c, shot) => { show(); if (c) part(c, pics, shot).start(); });
    },
    // «Розница»: закрыть экран и открыть страницу, розы разведёт уже она
    go(el, e, href) {
      const ready = fetch(href).then(r => r.text()).catch(() => {});
      return start(el, e, (c, shot, drift) => Promise.race([ready, new Promise(ok => setTimeout(ok, 3000))]).then(() => {
        if (c) { leaving = shot; run(6000, p => { if (leaving) drift(Math.sin(p * Math.PI / 2)); }); }
        location.href = href;
      }));
    },
  };
  addEventListener('pagehide', () => { if (leaving) try { sessionStorage.setItem('hrRoses', JSON.stringify({...leaving, t: Date.now()})); } catch (e) {} });
  addEventListener('pageshow', e => { if (e.persisted) { turn++; leaving = null; if (canvas) canvas.remove(); } });

  /* ---------- приход на страницу розницы ---------- */
  let shot = null, vt = null;
  if (/\/retail(\.html)?$/.test(location.pathname)) {
    try { shot = JSON.parse(sessionStorage.getItem('hrRoses')); sessionStorage.removeItem('hrRoses'); } catch (e) {}
  }
  if (shot && (Date.now() - shot.t > 8000 || still)) shot = null;
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return;
    if (shot) vt = e.viewTransition; else e.viewTransition.skipTransition();
  });
  if (!shot) return;

  const root = document.documentElement;
  root.classList.add('hr-cover');
  const over = newCanvas();
  const uncover = () => { root.classList.remove('hr-cover'); if (vt) vt.skipTransition(); };
  const finish = () => { uncover(); over.remove(); };
  const guard = setTimeout(finish, 2500);   // если картинки не пришли, страница открывается без роз
  const dom = new Promise(ok => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ok, {once: true}) : ok());

  Promise.all([Promise.all(shot.src.map(sprite)), dom]).then(([list]) => {
    clearTimeout(guard);
    document.body.appendChild(over);
    const parting = part(over, list, shot);
    requestAnimationFrame(() => { uncover(); parting.start(); });
  }).catch(finish);
})();
