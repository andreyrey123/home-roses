// Колода премиум-коллекции и корзина
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const SIZE = 20;
  // встроенный режим: страница показана экраном главной
  const host = window.parent !== window && new URLSearchParams(location.search).has('embed') ? window.parent : null;
  if (host) document.documentElement.classList.add('embed');
  // переход в каталог: главная сама запускает розы из точки нажатия (без неё — обычная ссылка)
  let tapX = innerWidth / 2, tapY = innerHeight / 2;
  const goCountry = href => { try { return !!(host && host.hrOpen && host.hrOpen(href, tapX, tapY)); } catch (e) { return false; } };
  if (host) {
    addEventListener('pointerup', e => { tapX = e.clientX; tapY = e.clientY; }, true);
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a.pill');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      tapX = e.clientX; tapY = e.clientY;
      if (goCountry(a.href)) e.preventDefault();
    }, true);
  }
  const SHADES = [
    ['', 'Все цвета', null, 'conic-gradient(#c4143c,#f2bd0c,#9a6fc0,#ee86a5,#c4143c)'],
    ['red', 'Красные', ['red'], '#c4143c'], ['pink', 'Розовые', ['pink', 'softpink', 'hotpink'], '#ee86a5'], ['white', 'Белые', ['white'], '#f3eee0'],
    ['yellow', 'Жёлтые', ['yellow'], '#f2bd0c'], ['orange', 'Оранжевые', ['orange'], '#ef8a3c'], ['lilac', 'Сиреневые', ['lilac', 'purple'], '#9a6fc0'],
    ['mix', 'Двухцветные', ['mix'], 'linear-gradient(135deg,#ee86a5 50%,#f2bd0c 50%)']
  ];
  const LENGTHS = [40, 50, 60, 70];   // длина стебля, см
  const all = FLOWERS.map(([name, file, country, color, kind, cut]) => ({ name, file, country, color, kind, cut, label: `${name} (${kind}, ${country})` }));
  const shuffle = list => { const a = list.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.random() * (k + 1) | 0; [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const deck = shuffle(all.filter(f => ['Премиум-коллекция', 'Лилия', 'Амариллис', 'Лизиантус', 'Хризантема кустовая', 'Хризантема одноголовая', 'Хризантема сантини', 'Гербера'].includes(f.kind)));   // премиум-розы и цветы из Голландии
  const sized = f => size && f.kind === 'Премиум-коллекция';   // длину стебля выбирают только для роз
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- корзина: общая с каталогами (../cart.js) ---------- */
  const cart = window.HRCart;
  const keyOf = f => f.file, imgOf = f => 'flowers/img/' + f.file;
  const paintCart = () => { $('cart').textContent = cart.total() ? 'Корзина: ' + cart.total() : 'Запросить прайс'; if (host && host.hrCart) host.hrCart($('cart').textContent); };
  const dialog = cart.dialog;
  cart.onChange(paintCart);
  dialog.addEventListener('close', () => { if (i < end()) buttons(); else summary(); });
  const showOrder = () => cart.open();

  /* ---------- колода ---------- */
  let size = 0, shade = '', list = deck, i = 0, round = 0, history = [], busy = false, ring = [], epoch = 0;
  const stack = $('stack');
  { const n = deck.length, t = n % 10, h = n % 100; $('count').textContent = `Эквадор и Голландия, ${n} ${t === 1 && h !== 11 ? 'сорт' : t > 1 && t < 5 && (h < 12 || h > 14) ? 'сорта' : 'сортов'}`; }
  const end = () => Math.min(list.length, (round + 1) * SIZE);
  const small = () => Math.min(innerWidth, innerHeight) < 600;
  // кольцо у шара: половина — розы, остальные — по очереди из разных видов (иначе гербер много и они забивают всё)
  const makeRing = () => {
    const n = small() ? 14 : 18, cut = list.filter(f => f.cut), rose = f => f.kind === 'Премиум-коллекция';
    const roses = cut.filter(rose).slice(0, n / 2), kinds = {}, others = [];
    cut.filter(f => !rose(f)).forEach(f => (kinds[f.kind] = kinds[f.kind] || []).push(f));
    const groups = Object.values(kinds), need = n - roses.length;
    for (let k = 0; others.length < need && groups.some(g => g[k]); k++) groups.forEach(g => { if (g[k] && others.length < need) others.push(g[k]); });
    const mix = [];   // роза, другой цветок, роза…
    for (let k = 0; k < Math.max(roses.length, others.length); k++) mix.push(...[roses[k], others[k]].filter(Boolean));
    ring = mix.map(flower => { const image = new Image(); image.src = 'ring/' + flower.file; return { flower, image }; });
  };

  function build() {
    const found = SHADES.find(s => s[0] === shade)[2];
    list = found ? deck.filter(f => found.includes(f.color)) : deck;
    i = 0; round = 0; history = []; busy = false; epoch++;
    [...$('dots').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.c === shade));
    makeRing(); render();
  }
  const buttons = () => {
    const done = i >= end();
    $('yes').disabled = $('no').disabled = done;
    $('undo').disabled = !history.length;
  };
  function render() {
    stack.textContent = '';
    if (i >= end()) return summary();
    list.slice(i, Math.min(i + 3, end())).reverse().forEach(f => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `<div class="photo"><img src="img/${esc(f.file)}" alt="${esc(f.name)}" draggable="false"></div><div class="cap"><h2>${esc(f.name)}</h2><p>${esc(f.kind)} · ${esc(f.country)}${sized(f) ? ` · ${size} см` : ''}</p></div><span class="stamp take" aria-hidden="true">БЕРУ</span><span class="stamp skip" aria-hidden="true">МИМО</span>`;
      stack.append(card);
    });
    drag(stack.lastElementChild);
    const next = list[i + 3]; if (next) new Image().src = 'img/' + next.file;
    $('info').textContent = `${i - round * SIZE + 1} из ${end() - round * SIZE}, всего ${list.length}. Вправо — беру, влево — мимо.`;
    buttons();
  }
  function summary() {
    const liked = history.filter(h => h.yes).map(h => h.flower), more = end() < list.length;
    stack.innerHTML = `<div class="end"><h2>${liked.length ? 'Вы выбрали: ' + liked.length : 'Пока ничего не выбрано'}</h2>
      <button type="button" data-send>${cart.total() ? 'Открыть корзину' : 'Запросить прайс'}</button>
      <button type="button" data-more>${more ? 'Показать ещё' : 'Посмотреть заново'}</button>
      <div class="picked">${liked.map(f => `<figure><img src="img/${esc(f.file)}" alt="" loading="lazy"><figcaption>${esc(f.name)}</figcaption></figure>`).join('')}</div></div>`;
    $('info').textContent = more ? `Просмотрено ${end()} из ${list.length}.` : 'Вы посмотрели всё.';
    buttons();
  }
  function swipe(yes) {
    const card = stack.querySelector('.card:last-child');
    if (!card || busy) return;
    busy = true;
    const flower = list[i], added = yes && !cart.has(keyOf(flower));
    if (added) cart.add(keyOf(flower), sized(flower) ? flower.label.replace(/\)$/, `, ${size} см)`) : flower.label, imgOf(flower), 1);
    history.push({ flower, yes, added });
    card.classList.add('go');
    card.querySelector(yes ? '.take' : '.skip').style.opacity = 1;
    card.style.transform = `translate(${(yes ? 1 : -1) * (card.offsetWidth + 160)}px,-40px) rotate(${yes ? 22 : -22}deg)`;
    card.style.opacity = 0;
    const started = epoch;   // если за время анимации сменили фильтр, старый свайп не считается
    setTimeout(() => { if (started !== epoch) return; busy = false; i++; render(); }, Globe.calm ? 0 : 280);
  }
  function undo() {
    if (busy || !history.length) return;
    const h = history.pop();
    if (h.added) cart.remove(keyOf(h.flower));
    i--; round = Math.floor(i / SIZE); render();
  }
  // цветок, нажатый у шара, становится верхней карточкой
  function bring(flower) {
    const at = list.indexOf(flower);
    if (at < 0 || busy) return;
    list = list.slice();
    list.splice(at, 1);
    if (at < i) { i--; history = history.filter(h => h.flower !== flower); }
    list.splice(i, 0, flower);
    round = Math.floor(i / SIZE); render();
  }
  function drag(card) {
    let id = null, sx = 0, sy = 0, x = 0, y = 0, t = 0;
    const set = () => {
      card.style.transform = x || y ? `translate(${x}px,${y}px) rotate(${x / 20}deg)` : '';
      card.querySelector('.take').style.opacity = Math.max(0, Math.min(1, x / 80));
      card.querySelector('.skip').style.opacity = Math.max(0, Math.min(1, -x / 80));
    };
    card.addEventListener('pointerdown', e => {
      if (id !== null || e.button || busy) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; x = y = 0; t = e.timeStamp; card.classList.remove('go');
      try { card.setPointerCapture(id); } catch (err) { /* указатель уже отпущен */ }
    });
    card.addEventListener('pointermove', e => { if (e.pointerId !== id) return; x = e.clientX - sx; y = (e.clientY - sy) * .5; set(); });
    const release = e => {
      if (e.pointerId !== id) return;
      id = null;
      const level = Math.abs(x) > Math.abs(e.clientY - sy);
      const far = level && Math.abs(x) > Math.min(90, card.offsetWidth * .28), flick = level && Math.abs(x) > 35 && Math.abs(x) / Math.max(1, e.timeStamp - t) > .5;
      if (e.type === 'pointerup' && (far || flick)) return swipe(x > 0);
      card.classList.add('go'); x = y = 0; set();
    };
    card.addEventListener('pointerup', release); card.addEventListener('pointercancel', release);
  }

  /* ---------- связи ---------- */
  $('dots').innerHTML = SHADES.map(([key, title, , css]) => `<button type="button" data-c="${key}" aria-label="${title}" title="${title}" style="--c:${css}"></button>`).join('');
  $('dots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { shade = b.dataset.c; build(); } });
  // выбранная длина подписывается на карточке и уходит в заявку вместе с сортом
  const lens = $('lens');
  lens.innerHTML = '<span aria-hidden="true">Длина, см</span>' + [0, ...LENGTHS].map(v => `<button type="button" data-l="${v}" aria-pressed="${!v}" aria-label="${v ? v + ' см' : 'Любая длина'}">${v || 'любая'}</button>`).join('');
  lens.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    size = +b.dataset.l;
    [...lens.querySelectorAll('button')].forEach(x => x.setAttribute('aria-pressed', x === b));
    if (!busy) render();
  });
  stack.addEventListener('click', e => {
    if (e.target.closest('[data-send]')) showOrder();
    else if (e.target.closest('[data-more]')) { if (end() < list.length) { round++; render(); } else build(); }
  });
  $('yes').addEventListener('click', () => swipe(true));
  $('no').addEventListener('click', () => swipe(false));
  $('undo').addEventListener('click', undo);
  $('cart').addEventListener('click', showOrder);
  addEventListener('keydown', e => {
    if (dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); swipe(true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); swipe(false); }
  });
  let wasSmall = small();
  addEventListener('resize', () => { if (small() !== wasSmall) { wasSmall = small(); makeRing(); } });

  /* ---------- шар: занимает свободное от панели место ---------- */
  const side = $('side'), tabs = $('tabs'), hint = $('hint');
  Globe.create($('globe'), {
    view: (w, h) => {
      const s = side.getBoundingClientRect(), t = tabs.getBoundingClientRect(), beside = s.left > w * .25;
      const width = beside ? s.left : w;
      const top = host ? 8 : beside && h <= 520 ? 46 : 60;
      const hb = hint.getBoundingClientRect(), bottom = hb.height ? hb.top - 8 : t.top - 6;
      const room = Math.max(0, bottom - top);
      return { x: width / 2, y: top + room / 2, r: Math.min(width / 3.5, room / 2.12) };
    },
    ring: () => ring,
    pick: bring,
    country: () => (list[Math.min(i, list.length - 1)] || {}).country,
    open: c => { const href = new URL(`../${c.id}.html`, location.href).href; if (!goCountry(href)) (host || window).location.href = href; }
  });

  /* ---------- встроенный режим: прокрутка страницы уходит главной ---------- */
  if (host) {
    document.querySelectorAll('#tabs a, .brand').forEach(a => { a.target = '_top'; });
    window.hrOrder = showOrder;
    $('next').addEventListener('click', () => host.hrGo(1));
    const inner = t => dialog.open || (t.closest && t.closest('.end'));
    addEventListener('wheel', e => { if (inner(e.target) || e.ctrlKey) return; e.preventDefault(); host.hrScroll(e); }, { passive: false });
    addEventListener('keydown', e => {
      const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (d && !dialog.open) { e.preventDefault(); host.hrGo(d); }
    });
    // вертикальный свайп везде, кроме шара, листает главную
    let from = null;
    addEventListener('touchstart', e => { from = e.touches.length === 1 && e.target.id !== 'globe' && !inner(e.target) ? e.touches[0] : null; }, { passive: true });
    addEventListener('touchend', e => {
      if (!from) return;
      const dx = e.changedTouches[0].clientX - from.clientX, dy = e.changedTouches[0].clientY - from.clientY; from = null;
      if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.4) host.hrGo(dy < 0 ? 1 : -1);
    }, { passive: true });
  }

  paintCart(); build();
})();
