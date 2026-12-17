// 商品列表的搜尋＋篩選小程式（在客人的瀏覽器裡執行，不需要後端）
// 原理：所有商品卡片都已經在頁面上，這裡只是依條件「顯示 / 隱藏」與「重新排序」
// 條件會寫進網址，例如 ?category=毛線&status=現貨，複製網址就能分享給客人

// 可以複選的條件（網址裡用逗號分開，例如 category=毛線,工具）
const MULTI = ['category', 'sub', 'color', 'level', 'tag'];
// 只能單選的條件
const SINGLE = ['q', 'price', 'status', 'sort'];
// 已選條件小標籤上顯示的前綴
const PREFIX = { category: '', sub: '', color: '顏色：', level: '難易度：', tag: '#' };

export function initFilter() {
  const form = document.querySelector('[data-filters]');
  const grid = document.querySelector('[data-grid]');
  if (!form || !grid) return;

  const cards = [...grid.querySelectorAll('[data-card]')];
  const $ = (sel) => document.querySelector(sel);
  const field = (name) => form.elements[name];
  const checked = (name) => [...form.querySelectorAll(`[name="${name}"]:checked`)].map((i) => i.value);

  // ── 1. 從網址讀回條件 ──
  const params = new URLSearchParams(location.search);
  for (const name of MULTI) {
    const values = (params.get(name) || '').split(',').filter(Boolean);
    form.querySelectorAll(`[name="${name}"]`).forEach((box) => (box.checked = values.includes(box.value)));
  }
  for (const name of SINGLE) {
    if (!params.has(name)) continue;
    const el = field(name);
    if (el instanceof RadioNodeList) [...el].forEach((r) => (r.checked = r.value === params.get(name)));
    else el.value = params.get(name);
  }

  // ── 2. 依目前條件更新畫面 ──
  function apply() {
    // 子分類：只顯示「已選分類」底下的（沒選分類就全部顯示）
    const cats = checked('category');
    form.querySelectorAll('[data-parents]').forEach((label) => {
      const show = !cats.length || label.dataset.parents.split('|').some((c) => cats.includes(c));
      label.hidden = !show;
      if (!show) label.querySelector('input').checked = false;
    });

    const pick = Object.fromEntries(MULTI.map((n) => [n, checked(n)]));
    // 搜尋字：不分大小寫、去掉前後空白，空白隔開的多個字要全部符合
    const words = field('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const price = form.querySelector('[name="price"]:checked')?.value || '';
    const [min, max] = price ? price.split('-').map((n, i) => (n === '' ? (i ? Infinity : 0) : Number(n))) : [0, Infinity];
    const status = form.querySelector('[name="status"]:checked')?.value || '';
    const sort = field('sort').value;

    // 同一組條件內「符合任一個」就算；不同組條件要「全部符合」
    const anyOf = (selected, values) => !selected.length || selected.some((v) => values.includes(v));

    let shown = 0;
    for (const card of cards) {
      const d = card.dataset;
      const p = Number(d.price);
      const ok =
        anyOf(pick.category, [d.category]) &&
        anyOf(pick.sub, [d.sub]) &&
        anyOf(pick.color, d.color.split('|')) &&
        anyOf(pick.level, [d.level]) &&
        anyOf(pick.tag, d.tag.split('|')) &&
        p >= min && p <= max &&
        (status === '全部' || (status === '現貨' ? d.status === '現貨' : d.status !== '已售完')) &&
        words.every((w) => d.search.includes(w));
      card.hidden = !ok;
      if (ok) shown++;
    }

    // 排序
    const sorted = [...cards].sort((a, b) => {
      if (sort === 'price-asc') return a.dataset.price - b.dataset.price;
      if (sort === 'price-desc') return b.dataset.price - a.dataset.price;
      return b.dataset.created.localeCompare(a.dataset.created); // 最新上架
    });
    sorted.forEach((c) => grid.appendChild(c));

    // 數量、找不到時的提示
    $('[data-count]').textContent = `共 ${shown} 件商品`;
    $('[data-count-btn]').textContent = shown;
    $('[data-empty]').hidden = shown > 0;
    grid.hidden = shown === 0;

    renderActive({ pick, words, price, status });
    writeUrl();
  }

  // ── 3. 已選條件的小標籤（點 × 移除） ──
  function renderActive({ pick, price, status }) {
    const box = $('[data-active]');
    box.innerHTML = '';
    const add = (text, remove) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.innerHTML = `<span></span><b aria-hidden="true">×</b>`;
      btn.firstChild.textContent = text;
      btn.setAttribute('aria-label', `移除條件：${text}`);
      btn.addEventListener('click', () => { remove(); apply(); });
      box.appendChild(btn);
    };
    const q = field('q').value.trim();
    if (q) add(`搜尋：${q}`, () => (field('q').value = ''));
    for (const name of MULTI) {
      for (const v of pick[name]) {
        add(PREFIX[name] + v, () => (form.querySelector(`[name="${name}"][value="${CSS.escape(v)}"]`).checked = false));
      }
    }
    const resetRadio = (name) => (form.querySelector(`[name="${name}"][value=""]`).checked = true);
    if (price) add(form.querySelector(`[name="price"][value="${price}"]`).dataset.label, () => resetRadio('price'));
    if (status) add(form.querySelector(`[name="status"][value="${status}"]`).dataset.label, () => resetRadio('status'));

    const n = box.children.length;
    if (n > 1) {
      const all = document.createElement('button');
      all.type = 'button'; all.className = 'clear-all'; all.textContent = '全部清除';
      all.addEventListener('click', reset);
      box.appendChild(all);
    }
    // 手機「篩選」按鈕上的數字（不算搜尋字）
    const badge = $('[data-badge]');
    const count = n - (q ? 1 : 0);
    badge.hidden = count === 0;
    badge.textContent = count;
  }

  // ── 4. 把條件寫回網址（不會重新整理頁面） ──
  function writeUrl() {
    const parts = [];
    const enc = (v) => encodeURIComponent(v);
    const q = field('q').value.trim();
    if (q) parts.push('q=' + enc(q));
    for (const name of MULTI) {
      const v = checked(name);
      if (v.length) parts.push(name + '=' + v.map(enc).join(','));
    }
    for (const name of ['price', 'status']) {
      const v = form.querySelector(`[name="${name}"]:checked`)?.value;
      if (v) parts.push(name + '=' + enc(v));
    }
    if (field('sort').value) parts.push('sort=' + field('sort').value);
    history.replaceState(null, '', location.pathname + (parts.length ? '?' + parts.join('&') : ''));
  }

  function reset() {
    form.reset();
    field('q').value = '';
    field('sort').value = '';
    apply();
  }

  // ── 5. 手機版篩選抽屜的開關 ──
  const panel = $('[data-panel]');
  const overlay = $('[data-overlay]');
  const open = () => { panel.classList.add('open'); overlay.hidden = false; document.body.style.overflow = 'hidden'; };
  const close = () => { panel.classList.remove('open'); overlay.hidden = true; document.body.style.overflow = ''; };
  $('[data-open]').addEventListener('click', open);
  overlay.addEventListener('click', close);
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && close());

  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  document.querySelectorAll('[data-reset]').forEach((b) => b.addEventListener('click', reset));
  apply();
}
