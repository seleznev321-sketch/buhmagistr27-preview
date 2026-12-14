// Бухмагистр 27 — скрипт сайта (09.12.2026). Без сторонних библиотек.
(function () {
  var METRIKA_ID = 0; // Уточнить: номер счётчика Яндекс Метрики (заводим на Яндекс ID компании). 0 — счётчик выключен.
  var PHONE = '+7 909 872-66-79';

  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Меню на телефоне
  var header = document.querySelector('.header');
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { header.classList.remove('open'); }); });
  }

  // Кнопка связи
  var fab = document.getElementById('fab');
  if (fab) {
    var btn = fab.querySelector('.fab__btn');
    btn.addEventListener('click', function () { btn.setAttribute('aria-expanded', fab.classList.toggle('open') ? 'true' : 'false'); });
    document.addEventListener('click', function (e) { if (!fab.contains(e.target)) { fab.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  // Cookie и Метрика — только по согласию (политика п. 5.6): «Принять» → счётчик; «Отказаться» → без счётчика, вопрос больше не показываем
  var cookie = document.getElementById('cookie');
  var live = /(^|\.)buhmagistr27\.ru$/.test(location.hostname);
  function startMetrika() {
    if (!live || !METRIKA_ID || window.ym) return;
    (function (m, e, t, r, i, k, a) { m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date(); k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a); })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(METRIKA_ID, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }
  var choice = null;
  try { choice = localStorage.getItem('b27_cookie'); } catch (e) { /* без localStorage — спрашиваем каждый раз, счётчик не включаем */ }
  // Виджеты отзывов 2ГИС и Яндекса — тоже только после «Принять» (сторонние cookie). Адрес виджета — в data-src блока .widget; пусто — остаётся заглушка со ссылкой.
  function startWidgets() {
    document.querySelectorAll('.widget[data-src]').forEach(function (w) {
      var src = w.getAttribute('data-src');
      if (!src || w.querySelector('iframe')) return;
      var f = document.createElement('iframe');
      f.src = src; f.loading = 'lazy'; f.title = w.getAttribute('data-widget') === 'yandex' ? 'Отзывы на Яндекс Картах' : 'Отзывы в 2ГИС';
      w.innerHTML = ''; w.appendChild(f);
    });
  }
  if (choice === 'yes') { startMetrika(); startWidgets(); }
  else if (choice !== 'no' && cookie) cookie.classList.add('show');
  function decide(v) {
    try { localStorage.setItem('b27_cookie', v); } catch (e) {}
    if (cookie) cookie.classList.remove('show');
    if (v === 'yes') { startMetrika(); startWidgets(); }
  }
  var ok = document.getElementById('cookieOk'), no = document.getElementById('cookieNo');
  if (ok) ok.addEventListener('click', function () { decide('yes'); });
  if (no) no.addEventListener('click', function () { decide('no'); });

  function goal(name) { if (window.ym && METRIKA_ID) window.ym(METRIKA_ID, 'reachGoal', name); }
  // Цели: звонок, WhatsApp, Telegram — клики по ссылкам
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) goal('zvonok');
    else if (h.indexOf('wa.me') > -1) goal('whatsapp');
    else if (h.indexOf('t.me') > -1) goal('telegram');
  });

  // Форма заявки
  var form = document.getElementById('leadForm');
  if (!form) return;
  var consent = document.getElementById('f-consent');
  var submit = document.getElementById('f-submit');
  var msg = document.getElementById('f-msg');
  var phone = document.getElementById('f-phone');
  var name = document.getElementById('f-name');
  document.getElementById('f-t').value = String(Date.now());
  document.getElementById('f-page').value = location.pathname;

  consent.addEventListener('change', function () { submit.disabled = !consent.checked; });

  phone.addEventListener('input', function () {
    var d = phone.value.replace(/\D/g, '');
    if (d.charAt(0) === '8') d = '7' + d.slice(1);
    if (d && d.charAt(0) !== '7') d = '7' + d;
    d = d.slice(0, 11);
    var r = d ? '+7' : '';
    if (d.length > 1) r += ' (' + d.slice(1, 4);
    if (d.length >= 4) r += ') ' + d.slice(4, 7);
    if (d.length >= 7) r += '-' + d.slice(7, 9);
    if (d.length >= 9) r += '-' + d.slice(9, 11);
    phone.value = r;
  });

  function show(type, text) { msg.className = 'form-msg ' + type; msg.textContent = text; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!name.value.trim()) { show('err', 'Укажите, пожалуйста, имя.'); name.focus(); return; }
    if (phone.value.replace(/\D/g, '').length !== 11) { show('err', 'Укажите телефон полностью: +7 и 10 цифр.'); phone.focus(); return; }
    if (!consent.checked) { show('err', 'Нужно согласие на обработку персональных данных.'); return; }
    submit.disabled = true; submit.textContent = 'Отправляем…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (res.ok) { show('ok', 'Спасибо! Заявка отправлена — мы свяжемся с вами.'); form.reset(); consent.checked = false; goal('zayavka'); }
        else show('err', res.error || ('Не удалось отправить заявку. Позвоните нам: ' + PHONE + '.'));
      })
      .catch(function () { show('err', 'Нет связи с сайтом. Позвоните нам: ' + PHONE + '.'); })
      .finally(function () { submit.textContent = 'Отправить заявку'; submit.disabled = !consent.checked; });
  });
})();
