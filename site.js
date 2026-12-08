/* Общий скрипт сайта ООО «Хайгарден».
   1) Телефон компании: впишите номер в <meta name="company-phone" content="…"> —
      он появится в шапке и подвале. Пока поле пустое, места под телефон скрыты.
   2) Мобильное меню.
   3) Переключатели (вкладки): [data-tabs] с кнопками role="tab".
   4) Просмотр протоколов в полном размере: ссылки a[data-lightbox]. */
(function () {
  var root = document.documentElement;

  /* 1. Телефон */
  var meta = document.querySelector('meta[name="company-phone"]');
  var phone = meta ? meta.content.trim() : '';
  document.querySelectorAll('[data-phone]').forEach(function (el) {
    var wrap = el.closest('[data-phone-wrap]') || el;
    if (!phone) { wrap.hidden = true; return; }
    el.textContent = phone;
    el.setAttribute('href', 'tel:' + phone.replace(/[^\d+]/g, ''));
    wrap.hidden = false;
  });

  /* 2. Мобильное меню */
  var btn = document.querySelector('[data-menu-btn]');
  var menu = btn && document.getElementById(btn.getAttribute('aria-controls'));
  function setMenu(open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    root.classList.toggle('menu-open', open);
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
    window.matchMedia('(min-width: 1025px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* 3. Вкладки. Без JS видны все панели. */
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      box.setAttribute('data-current', tab.getAttribute('data-key') || '');
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    var start = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    if (start) select(start);
  });

  /* 4. Просмотр изображений */
  var links = [].slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (links.length && window.HTMLDialogElement) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lb';
    dlg.tabIndex = -1;
    dlg.setAttribute('aria-label', 'Просмотр протокола');
    dlg.innerHTML =
      '<figure class="lb__fig"><img class="lb__img" alt=""><figcaption class="lb__cap"></figcaption></figure>' +
      '<button type="button" class="lb__btn lb__close" aria-label="Закрыть">✕</button>' +
      '<button type="button" class="lb__btn lb__prev" aria-label="Предыдущий">‹</button>' +
      '<button type="button" class="lb__btn lb__next" aria-label="Следующий">›</button>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector('.lb__img'), cap = dlg.querySelector('.lb__cap'), cur = 0;
    function show(i) {
      cur = (i + links.length) % links.length;
      var a = links[cur];
      img.src = a.getAttribute('href');
      img.alt = (a.querySelector('img') || {}).alt || '';
      cap.textContent = a.getAttribute('data-caption') || '';
    }
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) { e.preventDefault(); show(i); dlg.showModal(); dlg.focus(); });
    });
    dlg.querySelector('.lb__close').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.lb__prev').addEventListener('click', function () { show(cur - 1); });
    dlg.querySelector('.lb__next').addEventListener('click', function () { show(cur + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'ArrowLeft') show(cur - 1);
    });
    if (links.length < 2) dlg.classList.add('lb--single');
  }
})();
