// Вторая половина перехода «главная → каталог страны».
// Главная перед уходом запоминает, где лежала каждая роза. Каталог рисует те же розы поверх себя и разводит их к краям.
(() => {
  let shot = null, vt = null;
  if (/\/(ecuador|colombia|kenya|netherlands|italy|chile)(\.html)?$/.test(location.pathname)) {
    try { shot = JSON.parse(sessionStorage.getItem('hrRoses')); sessionStorage.removeItem('hrRoses'); } catch (e) {}
  }
  if (shot && (Date.now() - shot.t > 8000 || matchMedia('(prefers-reduced-motion: reduce)').matches)) shot = null;
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return;
    if (shot) vt = e.viewTransition; else e.viewTransition.skipTransition();
  });
  if (!shot) return;

  const root = document.documentElement;
  root.classList.add('hr-cover', 'hr-arrived');
  const canvas = document.createElement('canvas'); canvas.className = 'hr-parting'; canvas.setAttribute('aria-hidden', 'true');
  const uncover = () => { root.classList.remove('hr-cover'); if (vt) vt.skipTransition(); };
  const finish = () => { uncover(); canvas.remove(); };
  const guard = setTimeout(finish, 2500);   // если картинки не пришли, страница открывается без роз

  const dom = new Promise(ok => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ok, {once: true}) : ok());
  const sprites = Promise.all(shot.src.map(src => {
    const im = new Image(); im.src = src;
    return im.decode().then(() => {
      const S = 320, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
      g.shadowColor = 'rgba(25,0,8,.55)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.drawImage(im, 24, 20, S - 48, S - 48); return c;
    });
  }));

  Promise.all([sprites, dom]).then(([pics]) => {
    clearTimeout(guard);
    const {w, h, ox, oy, d} = shot, g = canvas.getContext('2d');
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    document.body.appendChild(canvas);
    const R = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(p => Math.hypot(p[0] - ox, p[1] - oy)));
    // сначала уходят розы у точки касания, внешние чуть позже: проём раскрывается из середины
    const heads = shot.heads.map(([x, y, s, a, i]) => {
      const dx = x - ox, dy = y - oy, r = Math.hypot(dx, dy), ang = r > 1 ? Math.atan2(dy, dx) : Math.random() * 6.3;
      return {x, y, s, a, i, r, cos: Math.cos(ang), sin: Math.sin(ang), wait: Math.min(1, r / R) * .22 + Math.random() * .08, spin: (Math.random() - .5) * 2.2};
    });
    const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = t => .5 - Math.cos(Math.PI * t) / 2;
    const draw = p => {
      g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
      g.fillStyle = '#3D0A17'; g.fillRect(0, 0, w, h);
      const hole = (R * 1.5 + 160) * ease(clamp(p / .85));
      if (hole > 1) {   // мягкое окно в подложке, через него проступает каталог
        const grad = g.createRadialGradient(ox, oy, Math.max(0, hole - 260), ox, oy, hole);
        grad.addColorStop(0, '#000'); grad.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = grad; g.beginPath(); g.arc(ox, oy, hole, 0, 6.2832); g.fill();
        g.globalCompositeOperation = 'source-over';
      }
      for (const f of heads) {
        const l = ease(clamp((p - f.wait) / (1 - f.wait))), go = l * (R * .95 - f.r * .45 + f.s), sc = f.s * (1 + l * .45);
        const x = f.x + f.cos * go, y = f.y + f.sin * go;
        if (x < -sc || x > w + sc || y < -sc || y > h + sc) continue;
        const a = f.a + f.spin * l, k = sc / 2, c = Math.cos(a) * d, s = Math.sin(a) * d;
        g.setTransform(c, s, -s, c, x * d, y * d); g.drawImage(pics[f.i % pics.length], -k, -k, sc, sc);
      }
    };
    draw(0);
    requestAnimationFrame(() => {
      uncover();
      let t0 = 0;
      const step = t => {
        t0 = t0 || t; const p = clamp((t - t0) / 2200);
        draw(p); if (p < 1) requestAnimationFrame(step); else canvas.remove();
      };
      requestAnimationFrame(step);
    });
  }).catch(finish);
})();
