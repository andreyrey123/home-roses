// Кнопка это сам бокал: светлая вырезка из того же рендера проявляется над выбранным бокалом, второй гаснет
(() => {
  const html = document.documentElement, gate = document.getElementById('gate'), st = document.getElementById('st');
  if (!html.classList.contains('gate-on') || !html.classList.contains('gate-ny')) return;
  const D = 'ny/glass-', go = [...gate.querySelectorAll('.g-go')], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lay = document.createElement('div'); lay.className = 'gls'; lay.setAttribute('aria-hidden', 'true');
  const add = (t, c, i) => { const e = document.createElement(t); e.className = `${c} g${i}`; if (t === 'img') e.alt = ''; lay.appendChild(e); return e; };
  const lit = [0, 1].map(i => (add('i', 'pool', i), add('img', 'lit', i))), dim = [0, 1].map(i => add('img', 'dim', i));
  st.after(lay);

  // набор картинок тот же, что у сцены
  const load = () => {
    const wide = gate.classList.contains('wide'), k = parseFloat(gate.style.getPropertyValue('--k')) || 8;
    const s = wide ? (k * Math.min(3, devicePixelRatio || 1) > 30 ? 'h' : 'w') : 'm';
    if (lay.dataset.s !== s) { lay.dataset.s = s; lit.forEach((e, i) => { e.src = `${D}${s}-${i}.webp?v=6`; }); }
    dim.forEach((e, i) => { if (!e.src) e.src = `${D}dim-${i}.webp?v=6`; });
    return Promise.all([...lit, ...dim].map(e => e.decode().catch(() => {})));
  };
  addEventListener('resize', () => setTimeout(() => lay.dataset.s && load(), 120));

  // приглашение: свет дважды проходит по бокалам и больше не возвращается
  let timers = [], over = false;
  const stop = () => { over = true; timers.forEach(clearTimeout); delete gate.dataset.inv; };
  const invite = () => {
    if (still || over) return;
    for (const [t, v] of [[1600, 0], [3000, 1], [4600, ''], [9500, 0], [10900, 1], [12500, '']])
      timers.push(setTimeout(() => { if (v === '') delete gate.dataset.inv; else gate.dataset.inv = v; }, t));
  };
  const ready = async () => { await load(); lay.classList.add('on'); invite(); };
  if (st.classList.contains('on')) ready();
  else { const m = new MutationObserver(() => { if (st.classList.contains('on')) { m.disconnect(); ready(); } }); m.observe(st, {attributes: true, attributeFilter: ['class']}); }

  // выбор: наведение, касание, клавиатура
  let chosen = false;
  const pick = i => { if (chosen) return; if (i == null) delete gate.dataset.pick; else { stop(); gate.dataset.pick = i; } };
  go.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(i); });
    b.addEventListener('pointerdown', () => { gate.classList.add('press'); pick(i); });
    for (const n of ['pointerleave', 'pointercancel']) b.addEventListener(n, () => { gate.classList.remove('press'); pick(null); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) pick(i); });
    b.addEventListener('blur', () => pick(null));
    b.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; pick(i); chosen = true; }); // свет остаётся, пока экран закрывают розы
  });
  addEventListener('pageshow', e => { if (e.persisted) { chosen = false; pick(null); } });
})();
