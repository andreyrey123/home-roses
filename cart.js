// Общая корзина: каталоги стран и вторая страница. Отложенное хранится в браузере посетителя.
(() => {
  'use strict';
  const KEY = 'hr-cart', base = new URL('.', document.currentScript.src);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- хранение ---------- */
  let items = new Map();                       // ключ фото -> { label, img, n }
  const listeners = [];
  const load = () => {
    try {
      items = new Map(JSON.parse(localStorage.getItem(KEY) || '[]').filter(r => r && r[3] > 0).map(([k, label, img, n]) => [k, { label, img, n }]));
    } catch (e) { /* хранилище недоступно: корзина живёт до закрытия страницы */ }
  };
  const total = () => [...items.values()].reduce((a, v) => a + v.n, 0);
  const emit = () => listeners.forEach(f => f());
  const add = (key, label, img, n) => {
    const v = items.get(key) || { label, img, n: 0 };
    v.n += n;
    if (v.n > 0) items.set(key, v); else items.delete(key);
    try { localStorage.setItem(KEY, JSON.stringify([...items].map(([k, x]) => [k, x.label, x.img, x.n]))); } catch (e) { /* без хранилища */ }
    emit();
  };
  const message = () => {
    if (!items.size) return 'Здравствуйте! Хочу получить прайс HOME ROSES.';
    const head = 'Здравствуйте! Хочу прайс HOME ROSES: ', rows = [...items.values()].map(v => `${v.label} — ${v.n} банч.`);
    // очень длинную ссылку мессенджер не откроет, поэтому ограничиваем текст
    let text = head, used = 0;
    for (const row of rows) { if (encodeURIComponent(text + row).length > 3500) break; text += (used ? '; ' : '') + row; used++; }
    return used < rows.length ? `${text}; и ещё позиций: ${rows.length - used}.` : text;
  };

  /* ---------- окно корзины ---------- */
  const style = document.createElement('style');
  style.textContent = `
#hrcart{margin:auto;width:min(480px,calc(100% - 24px));max-height:85vh;max-height:85dvh;border:0;border-radius:22px;padding:22px 20px;background:#F4EEE6;color:#17120F;font:400 15px/1.45 "Golos Text",system-ui,sans-serif;overflow:auto;overscroll-behavior:contain;touch-action:pan-y}
#hrcart::backdrop{background:rgba(23,10,12,.66)}
#hrcart *{box-sizing:border-box;margin:0;padding:0}
#hrcart h2{font:400 24px/1.2 Unbounded,sans-serif;letter-spacing:-.03em;color:#3D0A17;margin-bottom:14px;max-width:none}
#hrcart ul{list-style:none}
#hrcart li{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid rgba(23,18,15,.13)}
#hrcart li img{flex:0 0 52px;width:52px;height:52px;object-fit:cover;border-radius:10px;background:#fff}
#hrcart li span{flex:1;min-width:0;overflow-wrap:break-word;font-size:14px;line-height:1.35}
#hrcart li small{display:block;font-size:12px;color:#6F665E}
#hrcart li b{min-width:22px;text-align:center;font-weight:500}
#hrcart li button{flex:0 0 auto;width:40px;height:40px;border-radius:50%;border:1px solid rgba(23,18,15,.2);background:#fff;color:#17120F;font:400 18px/1 "Golos Text",system-ui,sans-serif;cursor:pointer}
#hrcart .go{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:10px;border-radius:99px;border:1px solid #3D0A17;background:transparent;color:#3D0A17;font:500 15px "Golos Text",system-ui,sans-serif;text-decoration:none;cursor:pointer}
#hrcart .go.main{background:#3D0A17;color:#F2E6E4;margin-top:16px}
#hrcart .call{margin-top:14px;text-align:center;font-size:14px}
#hrcart .call a{color:inherit;font-weight:500;white-space:nowrap}
.vr{position:relative}
.hr-like{position:absolute;z-index:1;top:8px;right:8px;display:grid;place-items:center;width:42px;height:42px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#3D0A17;box-shadow:0 0 0 1px rgba(23,18,15,.1),0 6px 16px -8px rgba(23,18,15,.5);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.hr-like svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8}
.hr-like[aria-pressed=true]{background:#3D0A17;color:#fff}
.hr-like[aria-pressed=true] svg{fill:currentColor}
.hr-like:focus-visible{outline:2px solid #8E1530;outline-offset:2px}
@media (max-width:420px){#hrcart{padding:18px 14px}#hrcart li{gap:8px}#hrcart li img{flex-basis:44px;width:44px;height:44px}#hrcart li button{width:36px;height:36px}#hrcart li b{min-width:14px}#hrcart li small{font-size:11px}}
@media (max-width:699px){.hr-like{top:6px;right:6px;width:38px;height:38px}.hr-like svg{width:18px;height:18px}}`;
  document.head.append(style);

  const dialog = document.createElement('dialog');
  dialog.id = 'hrcart'; dialog.setAttribute('aria-labelledby', 'hrcartTitle');
  document.body.append(dialog);
  const link = (url, text, cls) => `<a class="go${cls}" href="${esc(url)}" target="_blank" rel="noopener">${text}</a>`;
  const paintDialog = () => {
    const text = encodeURIComponent(message()), n = total();
    dialog.innerHTML = `<h2 id="hrcartTitle">Корзина</h2>${n
      ? `<ul>${[...items].map(([k, v]) => `<li><img src="${esc(new URL(v.img, base).href)}" alt=""><span>${esc(v.label.split(' (')[0])}<small>${esc(v.label.split(' (').slice(1).join(' (').replace(/\)$/, ''))}</small></span><button type="button" data-k="${esc(k)}" data-d="-1" aria-label="Убрать банч">−</button><b>${v.n}</b><button type="button" data-k="${esc(k)}" data-d="1" aria-label="Добавить банч">+</button></li>`).join('')}</ul>`
      : '<p>Пока пусто. Нажмите на сердечко у сорта, чтобы отложить его.</p>'}
      ${link('https://t.me/home_roses_ltda?text=' + text, n ? `Отправить в Telegram: ${n} банч.` : 'Запросить прайс в Telegram', ' main')}
      ${link('https://wa.me/79810524242?text=' + text, 'Отправить в WhatsApp', '')}
      <button type="button" class="go" data-close>Закрыть</button>
      <p class="call">Телефон: <a href="tel:+79810524242">+7 981 052-42-42</a></p>`;
  };
  dialog.addEventListener('click', e => {
    if (e.target === dialog || e.target.closest('[data-close]')) return dialog.close();
    const b = e.target.closest('[data-d]');
    if (!b) return;
    const { k, d } = b.dataset, v = items.get(k);
    if (!v) return;
    const top = dialog.scrollTop;
    add(k, v.label, v.img, +d);
    dialog.scrollTop = top;
    const same = dialog.querySelector(`[data-k="${CSS.escape(k)}"][data-d="${d}"]`);
    if (same) same.focus({ preventScroll: true });
  });
  listeners.push(() => { if (dialog.open) paintDialog(); });
  const open = () => { paintDialog(); if (!dialog.open) dialog.showModal(); };

  window.HRCart = { total, add, open, dialog, has: k => items.has(k), remove: k => { const v = items.get(k); if (v) add(k, v.label, v.img, -v.n); }, onChange: f => listeners.push(f) };
  load();
  // изменения из другой вкладки и возврат кнопкой «Назад»
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) { load(); emit(); } });
  addEventListener('pageshow', e => { if (e.persisted) { load(); emit(); } });

  /* ---------- каталог страны: сердечки, кнопка в шапке и в карточке сорта ---------- */
  if (!document.body.dataset.country) return;
  const COUNTRY = { ecuador: 'Эквадор', colombia: 'Колумбия', kenya: 'Кения', netherlands: 'Голландия', italy: 'Италия', chile: 'Чили' };
  const data = document.getElementById('vdata'), D = data ? JSON.parse(data.textContent) : {};
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.3a4.6 4.6 0 0 1 8.500-2.4 4.600 4.600 0 0 1 8.500 2.400c0 6.100-8.500 11.200-8.500 11.200z"/></svg>';
  const read = li => {
    const img = li.querySelector('img'), path = img.getAttribute('src'), parts = path.split('/');
    const name = (li.querySelector('figcaption b') || img).textContent || img.alt;
    const card = li.querySelector('.vcard'), info = card && D[card.dataset.id];
    const panel = li.closest('.panel'), tab = panel && document.querySelector(`.tab[data-t="${panel.id.slice(2)}"]`);
    const kind = info ? info.k : tab ? tab.firstChild.textContent.trim() : '';
    const where = COUNTRY[parts[parts.length - 2]] || COUNTRY[location.pathname.split('/').pop().replace('.html', '')] || '';
    return { key: parts.slice(-2).join('-').split('?')[0], img: path, label: `${name.trim()} (${[kind, where].filter(Boolean).join(', ')})` };
  };
  const toggle = it => { if (items.has(it.key)) window.HRCart.remove(it.key); else add(it.key, it.label, it.img, 1); };
  const cards = [...document.querySelectorAll('.vr')].map(li => {
    const it = read(li), b = document.createElement('button');
    b.type = 'button'; b.className = 'hr-like'; b.innerHTML = HEART;
    b.addEventListener('click', () => toggle(it));
    li.append(b);
    return { li, it, b };
  });

  const head = document.querySelector('.nav .pill'), headText = head && head.textContent;
  if (head) head.addEventListener('click', e => { if (total()) { e.preventDefault(); open(); } });

  let shown = null, keep = null;
  const cta = document.querySelector('#vdlg .vd-cta');
  if (cta) {
    keep = document.createElement('button');
    keep.type = 'button'; keep.className = 'pill';
    keep.addEventListener('click', () => { if (shown) toggle(shown); });
    cta.prepend(keep);
    document.addEventListener('click', e => {
      const card = e.target.closest('.vcard'); if (!card) return;
      const found = cards.find(c => c.li.contains(card)); shown = found && found.it; paint();
    });
  }
  function paint() {
    cards.forEach(({ it, b }) => {
      const on = items.has(it.key);
      if (b.getAttribute('aria-pressed') === String(on)) return;
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', (on ? 'Убрать из корзины: ' : 'Отложить: ') + it.label);
      b.title = on ? 'Убрать из корзины' : 'Отложить';
    });
    if (head) head.textContent = total() ? 'Корзина: ' + total() : headText;
    if (keep && shown) keep.textContent = items.has(shown.key) ? '♥ Отложено — убрать' : '♡ Отложить';
  }
  listeners.push(paint);
  paint();
})();
