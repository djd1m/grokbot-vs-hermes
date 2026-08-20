/* ============================================================
   Мастер-класс: Grok Bot и Hermes Agent — интерактив
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  /* ---------- Тема ---------- */
  const root = document.documentElement;
  const themeBtn = $('#themeBtn');
  const saved = (function () { try { return localStorage.getItem('mk-theme'); } catch (e) { return null; } })();
  if (saved) root.setAttribute('data-theme', saved);
  function syncThemeIcon() {
    if (!themeBtn) return;
    const light = root.getAttribute('data-theme') === 'light';
    themeBtn.innerHTML = '<i class="fa-solid fa-' + (light ? 'moon' : 'sun') + '"></i>';
    themeBtn.setAttribute('aria-label', light ? 'Включить тёмную тему' : 'Включить светлую тему');
  }
  syncThemeIcon();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    const light = root.getAttribute('data-theme') === 'light';
    root.setAttribute('data-theme', light ? 'dark' : 'light');
    try { localStorage.setItem('mk-theme', light ? 'dark' : 'light'); } catch (e) {}
    syncThemeIcon();
  });

  /* ---------- Прогресс чтения ---------- */
  const bar = $('#progress');
  const toTop = $('#toTop');
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (bar) bar.style.width = p.toFixed(2) + '%';
    if (toTop) toTop.classList.toggle('show', h.scrollTop > 700);
    highlightNav();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Активный пункт меню ---------- */
  const navLinks = $$('.nav__links a[href^="#"]');
  const secs = navLinks.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  function highlightNav() {
    const y = window.scrollY + 110;
    let cur = null;
    secs.forEach(s => { if (s.offsetTop <= y) cur = s.id; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }

  /* ---------- Мобильное меню ---------- */
  const drawer = $('#drawer');
  const navToggle = $('#navToggle');
  function closeDrawer() { if (drawer) drawer.classList.remove('open'); document.body.style.overflow = ''; }
  if (navToggle) navToggle.addEventListener('click', function () {
    drawer.classList.add('open'); document.body.style.overflow = 'hidden';
  });
  if (drawer) {
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer || e.target.closest('#drawerClose') || e.target.tagName === 'A') closeDrawer();
    });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  /* ---------- Аккордеоны ---------- */
  $$('.acc').forEach(function (acc) {
    const btn = $('.acc__btn', acc);
    const body = $('.acc__body', acc);
    if (!btn || !body) return;
    btn.setAttribute('aria-expanded', acc.classList.contains('open') ? 'true' : 'false');
    if (acc.classList.contains('open')) body.style.maxHeight = body.scrollHeight + 'px';
    btn.addEventListener('click', function () {
      const open = acc.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      body.style.maxHeight = open ? body.scrollHeight + 'px' : '0px';
    });
  });
  window.addEventListener('resize', function () {
    $$('.acc.open .acc__body').forEach(b => { b.style.maxHeight = b.scrollHeight + 'px'; });
  });

  /* ---------- Табы ---------- */
  $$('[data-tabs]').forEach(function (group) {
    const tabs = $$('.tab', group);
    const panes = $$('.tabpane', group.parentElement);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(x => { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); });
        t.classList.add('active'); t.setAttribute('aria-selected', 'true');
        panes.forEach(p => p.classList.toggle('active', p.id === t.dataset.pane));
        $$('.acc.open .acc__body').forEach(b => { b.style.maxHeight = b.scrollHeight + 'px'; });
      });
    });
  });

  /* ---------- Копирование кода ---------- */
  $$('pre').forEach(function (pre) {
    const btn = document.createElement('button');
    btn.className = 'tr-mini';
    btn.type = 'button';
    btn.style.cssText = 'position:absolute;top:8px;right:8px;background:rgba(10,15,28,.8)';
    btn.innerHTML = '<i class="fa-regular fa-copy"></i>';
    btn.setAttribute('aria-label', 'Скопировать код');
    btn.addEventListener('click', function () {
      const txt = pre.innerText;
      const done = () => { btn.innerHTML = '<i class="fa-solid fa-check"></i>'; setTimeout(() => { btn.innerHTML = '<i class="fa-regular fa-copy"></i>'; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done).catch(() => {});
      else done();
    });
    pre.appendChild(btn);
  });

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (ents) {
      ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    $$('.rv').forEach(el => io.observe(el));
  } else {
    $$('.rv').forEach(el => el.classList.add('in'));
  }

  /* ============================================================
     ИНТЕРАКТИВНЫЙ ТРАНСКРИПТ
     ============================================================ */
  const blocks = $$('.tr-block');
  const input = $('#trSearch');
  const clearBtn = $('#trClear');
  const countEl = $('#trCount');
  const tocLinks = $$('.tr-toc a');
  const filterBtns = $$('[data-filter]');
  let curFilter = 'all';

  // Сохраняем исходный HTML абзацев для сброса подсветки
  const paras = [];
  blocks.forEach(function (b) {
    $$('.tr-p, li', b).forEach(function (p) { paras.push({ el: p, html: p.innerHTML }); });
  });

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function resetMarks() { paras.forEach(p => { p.el.innerHTML = p.html; }); }

  function apply() {
    const q = (input && input.value || '').trim();
    resetMarks();
    let visible = 0, hits = 0;

    blocks.forEach(function (b) {
      const srcOk = curFilter === 'all' || b.dataset.src === curFilter;
      let match = true;

      if (q.length >= 2) {
        const re = new RegExp(esc(q), 'gi');
        let local = 0;
        paras.filter(p => b.contains(p.el)).forEach(function (p) {
          if (re.test(p.el.textContent)) {
            // подсветка только в текстовых узлах, чтобы не ломать ссылки
            highlight(p.el, q);
            local += (p.el.textContent.match(new RegExp(esc(q), 'gi')) || []).length;
          }
        });
        const head = ($('.tr-block__head h4', b) || {}).textContent || '';
        if (head.toLowerCase().indexOf(q.toLowerCase()) > -1) local += 1;
        hits += local;
        match = local > 0;
      }

      const show = srcOk && match;
      b.classList.toggle('hidden', !show);
      if (show) visible++;
    });

    // TOC синхронизация
    tocLinks.forEach(function (a) {
      const t = document.getElementById(a.getAttribute('href').slice(1));
      a.style.display = (t && !t.classList.contains('hidden')) ? '' : 'none';
    });

    if (countEl) {
      if (q.length >= 2) countEl.textContent = 'Найдено совпадений: ' + hits + ' · блоков: ' + visible;
      else countEl.textContent = 'Показано блоков: ' + visible + ' из ' + blocks.length;
    }
    const empty = $('#trEmpty');
    if (empty) empty.style.display = visible === 0 ? 'block' : 'none';
  }

  function highlight(el, q) {
    const re = new RegExp('(' + esc(q) + ')', 'gi');
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let n;
    while ((n = walk.nextNode())) { if (n.nodeValue && re.test(n.nodeValue)) nodes.push(n); }
    nodes.forEach(function (node) {
      const frag = document.createElement('span');
      frag.innerHTML = node.nodeValue.replace(re, '<mark>$1</mark>');
      node.parentNode.replaceChild(frag, node);
    });
  }

  let tmr;
  if (input) {
    input.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(apply, 180); });
    input.addEventListener('keydown', e => { if (e.key === 'Escape') { input.value = ''; apply(); } });
  }
  if (clearBtn) clearBtn.addEventListener('click', function () { if (input) { input.value = ''; input.focus(); } apply(); });

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      curFilter = btn.dataset.filter;
      apply();
    });
  });

  // Копировать / поделиться блоком
  blocks.forEach(function (b) {
    const copy = $('[data-act="copy"]', b);
    const link = $('[data-act="link"]', b);
    if (copy) copy.addEventListener('click', function () {
      const t = ($('.tr-block__head h4', b).textContent + '\n\n' + $('.tr-block__body', b).innerText).trim();
      const ok = () => { copy.innerHTML = '<i class="fa-solid fa-check"></i>'; setTimeout(() => { copy.innerHTML = '<i class="fa-regular fa-copy"></i>'; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok).catch(() => {});
      else ok();
    });
    if (link) link.addEventListener('click', function () {
      const url = location.origin + location.pathname + '#' + b.id;
      const ok = () => { link.innerHTML = '<i class="fa-solid fa-check"></i>'; setTimeout(() => { link.innerHTML = '<i class="fa-solid fa-link"></i>'; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok).catch(() => {});
      else ok();
      history.replaceState(null, '', '#' + b.id);
    });
  });

  // Активный пункт TOC транскрипта
  if ('IntersectionObserver' in window && blocks.length) {
    const io2 = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) {
          tocLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-140px 0px -60% 0px', threshold: 0 });
    blocks.forEach(b => io2.observe(b));
  }

  // Мобильный тумблер оглавления транскрипта
  const tocToggle = $('#tocToggle');
  if (tocToggle) tocToggle.addEventListener('click', function () {
    const toc = $('.tr-toc');
    if (toc) toc.classList.toggle('mobile-open');
  });

  apply();

  /* ---------- Год ---------- */
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
